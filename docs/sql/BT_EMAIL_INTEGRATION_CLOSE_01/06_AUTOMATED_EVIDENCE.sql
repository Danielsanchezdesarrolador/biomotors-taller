BEGIN;
CREATE TABLE bt_email_private.recipient_challenge (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 workshop_id uuid NOT NULL REFERENCES public.workshops(id),
 revision_id uuid NOT NULL, document_id uuid NOT NULL, subject_id uuid NOT NULL,
 kind text NOT NULL CHECK(kind IN ('quote','report','handover','registration')),
 recipient text NOT NULL CHECK(length(recipient)<=254 AND recipient~'^[^[:space:]<>@]+@[^[:space:]<>@]+\.[^[:space:]<>@]+$'),
 source_hash text NOT NULL CHECK(source_hash~'^[a-f0-9]{64}$'),
 notice_version text NOT NULL CHECK(length(notice_version) BETWEEN 1 AND 128),
 actor_id uuid, session_id uuid,
 state text NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','dispatched','verified','authorized','complete','cancelled')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 expires_at timestamptz NOT NULL DEFAULT clock_timestamp()+interval '30 minutes',
 token_hash text UNIQUE CHECK(token_hash~'^[a-f0-9]{64}$'),
 dispatched_at timestamptz, provider_accepted_at timestamptz,
 mailbox_id uuid UNIQUE, mailbox_at timestamptz,
 consent_id uuid UNIQUE, consent_at timestamptz, consent_terms text,
 work_after timestamptz NOT NULL DEFAULT clock_timestamp(),
 CHECK((actor_id IS NULL AND session_id IS NULL)=(kind='registration')),
 CHECK((mailbox_id IS NULL)=(mailbox_at IS NULL)),
 CHECK((consent_id IS NULL)=(consent_at IS NULL)),
 CHECK((consent_id IS NULL)=(consent_terms IS NULL)),
 CHECK(consent_at IS NULL OR (mailbox_at IS NOT NULL AND consent_at>=mailbox_at))
);
CREATE INDEX bt_email_challenge_scope ON bt_email_private.recipient_challenge(workshop_id,revision_id,document_id,kind,created_at DESC);
CREATE INDEX bt_email_challenge_due ON bt_email_private.recipient_challenge(work_after,id)
 WHERE state IN ('queued','authorized');
ALTER TABLE bt_email_private.recipient_challenge ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.recipient_challenge FORCE ROW LEVEL SECURITY;
REVOKE ALL ON bt_email_private.recipient_challenge FROM PUBLIC,anon,authenticated,service_role;

-- Trigger participates in the existing intake transaction. Public response and admission are unchanged.
CREATE FUNCTION bt_email_private.queue_intake_confirmation() RETURNS trigger
 LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE intake bt_selfreg_private.inbox%ROWTYPE; address text; notice text; fingerprint text;
BEGIN
 SELECT * INTO intake FROM bt_selfreg_private.inbox i WHERE i.workshop_id=NEW.workshop_id AND i.id=NEW.submission_id;
 address:=intake.payload->>'email'; notice:=intake.payload->>'noticeVersion';
 IF intake.id IS NULL OR notice IS DISTINCT FROM NEW.version OR intake.payload->'consent' IS DISTINCT FROM 'true'::jsonb
 OR address IS NULL OR length(address)>254 OR address !~ '^[^[:space:]<>@]+@[^[:space:]<>@]+\.[^[:space:]<>@]+$'
 OR notice IS NULL OR length(notice) NOT BETWEEN 1 AND 128
 OR NOT EXISTS(SELECT 1 FROM bt_email_private.control c WHERE c.workshop_id=NEW.workshop_id AND c.receipts_enabled)
 THEN RETURN NEW; END IF;
 fingerprint:=encode(sha256(convert_to(format('["registration:v1","%s","%s",%s]',
  NEW.workshop_id,intake.id,to_json(address)::text),'UTF8')),'hex');
 INSERT INTO bt_email_private.recipient_challenge(workshop_id,revision_id,document_id,subject_id,kind,recipient,source_hash,notice_version,expires_at)
 VALUES(NEW.workshop_id,intake.id,intake.id,intake.id,'registration',address,fingerprint,notice,clock_timestamp()+interval '24 hours');
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION bt_email_private.queue_intake_confirmation() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER bt_email_after_authorized_intake AFTER INSERT ON bt_selfreg_private.privacy_acceptances
 FOR EACH ROW EXECUTE FUNCTION bt_email_private.queue_intake_confirmation();

CREATE FUNCTION bt_email_private.challenge_current(c bt_email_private.recipient_challenge) RETURNS boolean
 LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT EXISTS(SELECT 1 FROM bt_email_private.control ec JOIN public.workshops w ON w.id=ec.workshop_id
 JOIN bt_platform_private.subscriptions sub ON sub.workshop_id=w.id
 WHERE w.id=c.workshop_id AND w.status='active' AND sub.plan IN ('plus','full') AND sub.state='active'
 AND (sub.is_lifetime OR sub.expires_at IS NULL OR sub.expires_at>statement_timestamp())
 AND CASE WHEN c.kind='registration' THEN ec.receipts_enabled ELSE ec.documents_enabled END)
 AND CASE WHEN c.kind='registration' THEN EXISTS (
   SELECT 1 FROM bt_selfreg_private.inbox i WHERE i.workshop_id=c.workshop_id AND i.id=c.document_id
   AND i.status='pending' AND i.payload->>'email'=c.recipient
   AND i.payload->>'noticeVersion'=c.notice_version AND i.payload->'consent'='true'::jsonb
   AND EXISTS(SELECT 1 FROM bt_selfreg_private.privacy_acceptances a WHERE a.workshop_id=i.workshop_id
     AND a.submission_id=i.id AND a.version=c.notice_version)
 ) ELSE EXISTS (
   SELECT 1 FROM public.quote_revisions qr JOIN public.quotes q ON q.workshop_id=qr.workshop_id AND q.id=qr.quote_id
   JOIN public.customers cust ON cust.workshop_id=q.workshop_id AND cust.id=q.customer_id
   JOIN public.workshop_memberships m ON m.workshop_id=q.workshop_id AND m.user_id=c.actor_id
   JOIN auth.users u ON u.id=m.user_id JOIN auth.sessions s ON s.user_id=u.id AND s.id=c.session_id
   WHERE qr.workshop_id=c.workshop_id AND qr.id=c.revision_id AND q.status<>'voided'
   AND cust.id=c.subject_id AND cust.email=c.recipient AND cust.archived_at IS NULL
   AND qr.payload->'customer'->>'id'=cust.id::text AND qr.payload->'customer'->>'email'=c.recipient
   AND m.status='active' AND m.role IN ('owner','admin') AND u.email_confirmed_at IS NOT NULL
   AND (u.banned_until IS NULL OR u.banned_until<=statement_timestamp())
   AND (s.not_after IS NULL OR s.not_after>statement_timestamp())
 ) END
$$;

CREATE FUNCTION public.bt_email_request_challenge(p_workshop uuid,p_revision uuid,p_document uuid,p_kind text,
 p_subject uuid,p_source_hash text,p_actor uuid,p_session uuid) RETURNS text
 LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE candidate bt_email_private.recipient_challenge%ROWTYPE; active_id uuid;
BEGIN
 IF p_kind IS NULL OR p_kind NOT IN ('quote','report','handover') OR p_actor IS NULL OR p_session IS NULL
 OR coalesce(p_source_hash,'') !~ '^[a-f0-9]{64}$' THEN RETURN 'denied'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||p_workshop::text,0));
 SELECT cust.email INTO candidate.recipient FROM public.customers cust
 WHERE cust.workshop_id=p_workshop AND cust.id=p_subject AND cust.archived_at IS NULL;
 IF candidate.recipient IS NULL OR length(candidate.recipient)>254
 OR candidate.recipient !~ '^[^[:space:]<>@]+@[^[:space:]<>@]+\.[^[:space:]<>@]+$' THEN RETURN 'denied'; END IF;
 candidate.workshop_id:=p_workshop; candidate.revision_id:=p_revision; candidate.document_id:=p_document;
 candidate.kind:=p_kind; candidate.subject_id:=p_subject; candidate.source_hash:=p_source_hash;
 candidate.actor_id:=p_actor; candidate.session_id:=p_session;
 IF NOT bt_email_private.challenge_current(candidate) THEN RETURN 'denied'; END IF;
 SELECT c.id INTO active_id FROM bt_email_private.recipient_challenge c
 WHERE (c.workshop_id,c.revision_id,c.document_id,c.kind)=(p_workshop,p_revision,p_document,p_kind)
 AND c.recipient=candidate.recipient AND c.source_hash=p_source_hash AND c.expires_at>clock_timestamp()
 AND c.state NOT IN ('cancelled','complete') ORDER BY c.created_at DESC LIMIT 1;
 IF active_id IS NOT NULL THEN RETURN 'pending'; END IF;
 IF 20<=(SELECT count(*) FROM bt_email_private.recipient_challenge c WHERE c.workshop_id=p_workshop
  AND c.kind<>'registration' AND c.created_at>clock_timestamp()-interval '1 hour') THEN RETURN 'limited'; END IF;
 INSERT INTO bt_email_private.recipient_challenge(workshop_id,revision_id,document_id,subject_id,kind,recipient,
  source_hash,notice_version,actor_id,session_id)
 VALUES(p_workshop,p_revision,p_document,p_subject,p_kind,candidate.recipient,p_source_hash,
  'BT-EMAIL-COMMUNICATION-1',p_actor,p_session);
 RETURN 'pending';
END $$;

CREATE FUNCTION public.bt_email_challenge_status(p_workshop uuid,p_revision uuid,p_kind text) RETURNS text
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE prior text;
BEGIN
 prior:=public.bt_email_status(p_workshop,p_revision,p_kind);
 IF prior<>'not_requested' THEN RETURN prior; END IF;
 IF EXISTS(SELECT 1 FROM bt_email_private.recipient_challenge c WHERE c.workshop_id=p_workshop
  AND c.revision_id=p_revision AND c.kind=p_kind AND c.state='authorized'
  AND EXISTS (SELECT 1 FROM bt_email_private.recipient_proof p WHERE p.id=c.consent_id
   AND p.expires_at>statement_timestamp() AND p.revoked_at IS NULL)) THEN RETURN 'mailbox_authorized'; END IF;
 IF EXISTS(SELECT 1 FROM bt_email_private.recipient_challenge c WHERE c.workshop_id=p_workshop
  AND c.revision_id=p_revision AND c.kind=p_kind AND c.state IN ('queued','dispatched','verified')
  AND c.expires_at>statement_timestamp()) THEN RETURN 'mailbox_pending'; END IF;
 RETURN prior;
END $$;

CREATE FUNCTION public.bt_email_challenge_work(p_allowed_address text) RETURNS jsonb
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(row ORDER BY row->>'id'),'[]') FROM (
  SELECT jsonb_build_object('id',c.id,'action',CASE c.state WHEN 'queued' THEN 'challenge' ELSE 'receipt' END)
  FROM bt_email_private.recipient_challenge c WHERE c.work_after<=statement_timestamp() AND (p_allowed_address IS NULL OR c.recipient=p_allowed_address)
   AND ((c.state='queued' AND c.expires_at>statement_timestamp()) OR (c.kind='registration' AND c.state='authorized'
   AND EXISTS(SELECT 1 FROM bt_email_private.recipient_proof p WHERE p.id=c.consent_id
     AND p.expires_at>statement_timestamp() AND p.revoked_at IS NULL)))
   AND bt_email_private.challenge_current(c)
  ORDER BY c.work_after,c.id LIMIT 4
 ) q(row)
$$;

CREATE FUNCTION public.bt_email_challenge_dispatch(p_id uuid,p_hash text,p_allowed_address text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c bt_email_private.recipient_challenge%ROWTYPE; at_time timestamptz;
BEGIN
 SELECT * INTO c FROM bt_email_private.recipient_challenge WHERE id=p_id;
 IF c.id IS NULL OR coalesce(p_hash,'') !~ '^[a-f0-9]{64}$' OR (p_allowed_address IS NOT NULL AND c.recipient IS DISTINCT FROM p_allowed_address) THEN RETURN NULL; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||c.workshop_id::text,0));
 SELECT * INTO c FROM bt_email_private.recipient_challenge WHERE id=p_id FOR UPDATE;
 at_time:=clock_timestamp();
 IF c.state<>'queued' OR c.expires_at<=at_time OR NOT bt_email_private.challenge_current(c) THEN RETURN NULL; END IF;
 -- Separate anti-abuse budget for verification links, independent of document quota.
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_email_address:'||lower(c.recipient),0));
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_email_challenge_global',0));
 IF 300<=(SELECT count(*) FROM bt_email_private.recipient_challenge x WHERE x.dispatched_at>at_time-interval '1 hour')
 OR 3<=(SELECT count(*) FROM bt_email_private.recipient_challenge x WHERE lower(x.recipient)=lower(c.recipient)
   AND x.dispatched_at>at_time-interval '1 hour')
 OR 30<=(SELECT count(*) FROM bt_email_private.recipient_challenge x WHERE x.workshop_id=c.workshop_id
   AND x.dispatched_at>at_time-interval '1 hour') THEN
  UPDATE bt_email_private.recipient_challenge SET state='cancelled' WHERE id=p_id;
  RETURN NULL;
 END IF;
 UPDATE bt_email_private.recipient_challenge SET state='dispatched',token_hash=p_hash,dispatched_at=at_time WHERE id=p_id;
 RETURN jsonb_build_object('recipient',c.recipient);
END $$;

CREATE FUNCTION public.bt_email_challenge_ack(p_id uuid) RETURNS void
 LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 UPDATE bt_email_private.recipient_challenge SET provider_accepted_at=coalesce(provider_accepted_at,clock_timestamp())
 WHERE id=p_id AND token_hash IS NOT NULL
$$;

CREATE FUNCTION public.bt_email_accept_challenge(p_hash text,p_action text,p_terms text) RETURNS text
 LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c bt_email_private.recipient_challenge%ROWTYPE; now_at timestamptz; consent uuid;
BEGIN
 IF coalesce(p_hash,'') !~ '^[a-f0-9]{64}$' OR coalesce(p_action,'') NOT IN ('verify','authorize')
 OR p_terms IS DISTINCT FROM 'BT-EMAIL-COMMUNICATION-1' THEN RETURN 'unavailable'; END IF;
 SELECT * INTO c FROM bt_email_private.recipient_challenge WHERE token_hash=p_hash;
 IF c.id IS NULL THEN RETURN 'unavailable'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||c.workshop_id::text,0));
 SELECT * INTO c FROM bt_email_private.recipient_challenge WHERE token_hash=p_hash FOR UPDATE;
 now_at:=clock_timestamp();
 IF c.expires_at<=now_at OR NOT bt_email_private.challenge_current(c) THEN RETURN 'unavailable'; END IF;
 IF c.state IN ('authorized','complete') THEN RETURN 'authorized'; END IF;
 IF p_action='verify' AND c.state IN ('dispatched','verified') THEN
  UPDATE bt_email_private.recipient_challenge SET state='verified',
   mailbox_id=coalesce(mailbox_id,gen_random_uuid()),mailbox_at=coalesce(mailbox_at,now_at) WHERE id=c.id;
  RETURN CASE c.kind WHEN 'registration' THEN 'verified_receipt' ELSE 'verified_'||c.kind END;
 END IF;
 IF p_action<>'authorize' OR c.state<>'verified' OR c.mailbox_id IS NULL THEN RETURN 'unavailable'; END IF;
 consent:=gen_random_uuid();
 PERFORM bt_email_private.attach_verified_evidence(consent,c.kind,jsonb_build_object(
 'workshopId',c.workshop_id,'revisionId',c.revision_id,'documentId',c.document_id,'subjectId',c.subject_id,
 'purpose',CASE c.kind WHEN 'registration' THEN 'registration' ELSE 'document' END,
 'recipient',c.recipient,'sourceHash',c.source_hash,'noticeVersion',c.notice_version,
 'mailboxEvidenceId',c.mailbox_id,'authorizationEvidenceId',consent,
 'verifiedAt',c.mailbox_at,'authorizedAt',now_at,'expiresAt',now_at+interval '24 hours'));
 UPDATE bt_email_private.recipient_challenge SET state='authorized',consent_id=consent,consent_at=now_at,consent_terms=p_terms WHERE id=c.id;
 RETURN 'authorized';
END $$;

CREATE FUNCTION public.bt_email_claim_receipt(p_id uuid,p_allowed_address text) RETURNS jsonb
 LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c bt_email_private.recipient_challenge%ROWTYPE; proof bt_email_private.recipient_proof%ROWTYPE;
BEGIN
 SELECT * INTO c FROM bt_email_private.recipient_challenge WHERE id=p_id FOR UPDATE SKIP LOCKED;
 IF c.id IS NULL OR c.kind<>'registration' OR c.state<>'authorized' OR c.work_after>clock_timestamp()
 OR (p_allowed_address IS NOT NULL AND c.recipient IS DISTINCT FROM p_allowed_address) OR NOT bt_email_private.challenge_current(c) THEN RETURN NULL; END IF;
 SELECT * INTO proof FROM bt_email_private.recipient_proof WHERE id=c.consent_id;
 IF proof.id IS NULL OR proof.expires_at<=clock_timestamp() OR proof.revoked_at IS NOT NULL THEN RETURN NULL; END IF;
 UPDATE bt_email_private.recipient_challenge SET work_after=clock_timestamp()+interval '90 seconds' WHERE id=p_id;
 RETURN jsonb_build_object('workshopId',c.workshop_id,'revisionId',c.revision_id,'intentId',c.id,'kind','registration');
END $$;

CREATE FUNCTION public.bt_email_complete_receipt(p_id uuid) RETURNS boolean
 LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 UPDATE bt_email_private.recipient_challenge c SET state='complete' WHERE c.id=p_id AND c.kind='registration'
 AND c.state='authorized' AND EXISTS(SELECT 1 FROM bt_email_private.outbox o WHERE o.workshop_id=c.workshop_id
 AND o.revision_id=c.revision_id AND o.document_id=c.document_id AND o.kind='registration'
 AND o.state IN ('unknown','sent','failed'));
 RETURN FOUND;
END $$;

REVOKE ALL ON FUNCTION bt_email_private.challenge_current(bt_email_private.recipient_challenge),
 public.bt_email_request_challenge(uuid,uuid,uuid,text,uuid,text,uuid,uuid),
 public.bt_email_challenge_status(uuid,uuid,text),public.bt_email_challenge_work(text),
 public.bt_email_challenge_dispatch(uuid,text,text),public.bt_email_challenge_ack(uuid),
 public.bt_email_accept_challenge(text,text,text),public.bt_email_claim_receipt(uuid,text),
 public.bt_email_complete_receipt(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_email_request_challenge(uuid,uuid,uuid,text,uuid,text,uuid,uuid),
 public.bt_email_challenge_work(text),public.bt_email_challenge_dispatch(uuid,text,text),public.bt_email_challenge_ack(uuid),
 public.bt_email_accept_challenge(text,text,text),public.bt_email_claim_receipt(uuid,text),
 public.bt_email_complete_receipt(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.bt_email_challenge_status(uuid,uuid,text) TO authenticated;
COMMIT;
