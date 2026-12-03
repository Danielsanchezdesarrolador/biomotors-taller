-- Laboratory delta. Existing self-registration and invitation workers keep their own queues.
BEGIN;
CREATE SCHEMA bt_email_private;
REVOKE ALL ON SCHEMA bt_email_private FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE bt_email_private.control(
 workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),
 documents_enabled boolean NOT NULL DEFAULT false,
 receipts_enabled boolean NOT NULL DEFAULT false
);
-- Reuse the approved outbox row contract and unique intent/original keys in a separate queue.
CREATE TABLE bt_email_private.outbox (LIKE bt_selfreg_private.outbox INCLUDING ALL);
ALTER TABLE bt_email_private.outbox DROP CONSTRAINT outbox_kind_check;
ALTER TABLE bt_email_private.outbox ADD CHECK(kind IN('quote','report','handover','registration'));
CREATE UNIQUE INDEX bt_email_provider_id ON bt_email_private.outbox(provider_id) WHERE provider_id IS NOT NULL;
CREATE TABLE bt_email_private.mail_events (LIKE bt_selfreg_private.mail_events INCLUDING ALL);
ALTER TABLE bt_email_private.mail_events ADD FOREIGN KEY(job_id) REFERENCES bt_email_private.outbox(id);
-- Represents a trusted reread of archive and current recipient consent, or a confirmed intake
-- receipt with explicit consent and independent verified mailbox evidence. Synthetic binding only.
CREATE TABLE bt_email_private.source (
 workshop_id uuid NOT NULL REFERENCES public.workshops(id),
 revision_id uuid NOT NULL, document_id uuid NOT NULL, kind text NOT NULL,
 recipient text NOT NULL, source_hash text NOT NULL CHECK(source_hash ~ '^[0-9a-f]{64}$'),
 verified boolean NOT NULL DEFAULT false, current_source boolean NOT NULL DEFAULT false,
 PRIMARY KEY(workshop_id,revision_id,document_id,kind)
);
-- Isolated projection of the common commercial email ledger. Integration must share the
-- authoritative production ledger and migrate legacy email callers in the same reviewed release.
CREATE TABLE bt_email_private.debit(
 job_id uuid PRIMARY KEY REFERENCES bt_email_private.outbox(id),
 workshop_id uuid NOT NULL REFERENCES public.workshops(id),
 debited_at timestamptz NOT NULL, released boolean NOT NULL DEFAULT false
);
CREATE INDEX ON bt_email_private.debit(workshop_id,debited_at) WHERE NOT released;

CREATE FUNCTION bt_email_private.enqueue(w uuid, intent uuid, actor uuid, session uuid,
 rev uuid, doc uuid, family text, envelope jsonb)
RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE existing bt_email_private.outbox; hash text; answer uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 hash:=bt_selfreg_private.digest(envelope);
 SELECT * INTO existing FROM bt_email_private.outbox
 WHERE workshop_id=w AND (intent_id=intent OR (revision_id=rev AND document_id=doc AND kind=family))
 ORDER BY id LIMIT 1 FOR UPDATE;
 IF FOUND THEN
  IF existing.intent_id<>intent OR existing.actor_id<>actor OR existing.session_id<>session
   OR existing.revision_id<>rev OR existing.document_id<>doc OR existing.kind<>family
   OR existing.payload_hash IS DISTINCT FROM hash THEN RAISE EXCEPTION 'EMAIL_CONFLICT'; END IF;
  RETURN existing.id;
 END IF;
 IF coalesce(envelope->>'wireHash','') !~ '^[0-9a-f]{64}$'
 OR coalesce(envelope->>'sourceHash','') !~ '^[0-9a-f]{64}$'
 OR jsonb_typeof(envelope) IS DISTINCT FROM 'object'
 OR NOT EXISTS (SELECT 1 FROM bt_email_private.source x WHERE
 (x.workshop_id,x.revision_id,x.document_id,x.kind)=(w,rev,doc,family)
 AND x.verified AND x.current_source AND x.recipient=envelope->>'recipient' AND x.source_hash=envelope->>'sourceHash')
 THEN RAISE EXCEPTION 'EMAIL_SOURCE_DENIED'; END IF;
 INSERT INTO bt_email_private.outbox(workshop_id,intent_id,actor_id,session_id,revision_id,document_id,kind,payload,payload_hash)
 VALUES(w,intent,actor,session,rev,doc,family,envelope,hash) RETURNING id INTO answer;
 RETURN answer;
END$$;

-- Claim by ID, so a revoked job cannot block other work. Callers can supply independent IDs
-- from a bounded due list. A dead worker before the fence may safely be reclaimed.
CREATE FUNCTION bt_email_private.claim(job uuid)
RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE candidate uuid; lease uuid;
BEGIN
 SELECT id INTO candidate FROM bt_email_private.outbox WHERE id=job AND
 (state='queued' OR (state='leased' AND lease_until<=clock_timestamp())) FOR UPDATE SKIP LOCKED;
 IF candidate IS NULL THEN RETURN NULL; END IF;
 lease:=gen_random_uuid();
 UPDATE bt_email_private.outbox SET state='leased',lease_id=lease,lease_until=clock_timestamp()+interval '30 seconds' WHERE id=candidate;
 RETURN lease;
END$$;

-- Commit this transaction immediately before provider invocation. UNKNOWN is durable before I/O.
CREATE FUNCTION bt_email_private.fence(job uuid, lease uuid, wire_hash text)
RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE r bt_email_private.outbox; plan_now text; decision_time timestamptz; recent integer;
BEGIN
 SELECT * INTO r FROM bt_email_private.outbox WHERE id=job;
 IF r.id IS NULL THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||r.workshop_id::text,0));
 SELECT * INTO r FROM bt_email_private.outbox WHERE id=job FOR UPDATE;
 IF r.state<>'leased' OR r.lease_id IS DISTINCT FROM lease THEN RETURN false; END IF;
 PERFORM 1 FROM bt_email_private.control WHERE workshop_id=r.workshop_id FOR SHARE;
 PERFORM 1 FROM public.workshops WHERE id=r.workshop_id FOR SHARE;
 PERFORM 1 FROM bt_platform_private.subscriptions WHERE workshop_id=r.workshop_id FOR SHARE;
 PERFORM 1 FROM bt_email_private.source WHERE
 (workshop_id,revision_id,document_id,kind)=(r.workshop_id,r.revision_id,r.document_id,r.kind) FOR SHARE;
 IF r.kind<>'registration' THEN
  PERFORM 1 FROM auth.users WHERE id=r.actor_id FOR SHARE;
  PERFORM 1 FROM auth.sessions WHERE id=r.session_id AND user_id=r.actor_id FOR SHARE;
  PERFORM 1 FROM public.workshop_memberships WHERE workshop_id=r.workshop_id AND user_id=r.actor_id FOR SHARE;
 END IF;
 decision_time:=clock_timestamp();
 plan_now:=bt_commercial_private.plan(r.workshop_id);
 IF r.lease_until<=decision_time OR r.payload->>'wireHash' IS DISTINCT FROM wire_hash
 OR NOT EXISTS (SELECT 1 FROM bt_email_private.control WHERE workshop_id=r.workshop_id
 AND CASE WHEN r.kind='registration' THEN receipts_enabled ELSE documents_enabled END)
 OR NOT EXISTS (SELECT 1 FROM public.workshops WHERE id=r.workshop_id AND status='active')
 OR plan_now NOT IN ('plus','full')
 OR NOT EXISTS (SELECT 1 FROM bt_platform_private.subscriptions WHERE workshop_id=r.workshop_id
  AND state='active' AND plan=plan_now AND (is_lifetime OR expires_at IS NULL OR expires_at>decision_time))
 OR NOT EXISTS (SELECT 1 FROM bt_email_private.source x WHERE
 (x.workshop_id,x.revision_id,x.document_id,x.kind)=(r.workshop_id,r.revision_id,r.document_id,r.kind)
 AND x.verified AND x.current_source AND x.recipient=r.payload->>'recipient' AND x.source_hash=r.payload->>'sourceHash')
 OR (r.kind<>'registration' AND NOT EXISTS (
 SELECT 1 FROM auth.users u JOIN auth.sessions s ON s.user_id=u.id
 JOIN public.workshop_memberships m ON m.user_id=u.id
 WHERE u.id=r.actor_id AND s.id=r.session_id AND m.workshop_id=r.workshop_id AND m.status='active'
 AND m.role IN('owner','admin') AND u.email_confirmed_at IS NOT NULL
 AND (u.banned_until IS NULL OR u.banned_until<=decision_time)
 AND (s.not_after IS NULL OR s.not_after>decision_time)))
 THEN
  UPDATE bt_email_private.outbox SET state='failed',lease_id=NULL,lease_until=NULL WHERE id=job;
  RETURN false;
 END IF;
 -- Existing commercial window and limits. UNKNOWN consumes capacity until its window closes.
 SELECT count(*) INTO recent FROM bt_email_private.debit d
 WHERE d.workshop_id=r.workshop_id AND NOT d.released AND
 CASE WHEN plan_now='plus' THEN d.debited_at>=bt_commercial_private.week_start(decision_time)
 ELSE d.debited_at>decision_time-interval '1 hour' END;
 SELECT recent+count(*) INTO recent FROM bt_commercial_private.consumption c
 WHERE c.workshop_id=r.workshop_id AND c.capability='email' AND
 ((c.state='reserved' AND c.expires_at>decision_time) OR
 (c.state='confirmed' AND CASE WHEN plan_now='plus' THEN c.confirmed_at>=bt_commercial_private.week_start(decision_time)
 ELSE c.confirmed_at>decision_time-interval '1 hour' END));
 IF recent >= (CASE WHEN plan_now='plus' THEN 10 ELSE 500 END) THEN
  UPDATE bt_email_private.outbox SET state='queued',lease_id=NULL,lease_until=NULL WHERE id=job;
  RETURN false;
 END IF;
 INSERT INTO bt_email_private.debit VALUES(job,r.workshop_id,decision_time,false);
 UPDATE bt_email_private.outbox SET state='unknown',lease_id=NULL,lease_until=NULL WHERE id=job;
 RETURN true;
END$$;

CREATE FUNCTION bt_email_private.due(batch_size integer DEFAULT 25)
RETURNS SETOF uuid LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path='' AS $$
 SELECT id FROM bt_email_private.outbox WHERE state='queued' OR (state='leased' AND lease_until<=clock_timestamp())
 ORDER BY created_at,id LIMIT greatest(1,least(coalesce(batch_size,25),100))
$$;
CREATE FUNCTION bt_email_private.settle(job uuid, event uuid, wire_hash text, outcome text, provider text)
RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE w uuid; expected_hash text;
BEGIN
 SELECT workshop_id INTO w FROM bt_email_private.debit WHERE job_id=job;
 IF w IS NULL THEN RAISE EXCEPTION 'EMAIL_NO_DISPATCH'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT payload_hash INTO expected_hash FROM bt_email_private.outbox WHERE id=job AND payload->>'wireHash'=wire_hash;
 IF expected_hash IS NULL THEN RAISE EXCEPTION 'EMAIL_EVIDENCE_MISMATCH'; END IF;
 PERFORM bt_email_private.reconcile_mail(job,event,expected_hash,outcome,provider);
 IF outcome='failed' THEN UPDATE bt_email_private.debit SET released=true WHERE job_id=job; END IF;
END$$;

ALTER TABLE bt_email_private.control ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.mail_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.source ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.debit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA bt_email_private FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA bt_email_private FROM PUBLIC,anon,authenticated,service_role;
GRANT USAGE ON SCHEMA bt_email_private TO service_role;
GRANT EXECUTE ON FUNCTION bt_email_private.enqueue(uuid,uuid,uuid,uuid,uuid,uuid,text,jsonb),
 bt_email_private.due(integer),bt_email_private.claim(uuid),bt_email_private.fence(uuid,uuid,text),
 bt_email_private.settle(uuid,uuid,text,text,text) TO service_role;
COMMIT;
