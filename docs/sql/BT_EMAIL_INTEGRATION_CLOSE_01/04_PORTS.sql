BEGIN;
ALTER TABLE bt_email_private.control FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.outbox FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.source FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.debit FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.mail_events FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.recipient_proof FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_email_private.resend_events FORCE ROW LEVEL SECURITY;

-- Only the trusted application service can read the proof projection. Evidence issuance
-- is a separate privileged workflow and is deliberately outside the public ingress.
CREATE FUNCTION public.bt_email_proof(p_workshop uuid,p_revision uuid,p_document uuid,p_kind text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('proofId',p.id,'workshopId',p.workshop_id,'subjectId',p.subject_id,
  'recipient',p.recipient,'sourceHash',p.source_hash,'noticeVersion',p.notice_version)
 FROM bt_email_private.recipient_proof p JOIN bt_email_private.source s
 USING (workshop_id,revision_id,document_id,kind)
 JOIN bt_email_private.control c USING (workshop_id)
 WHERE (p.workshop_id,p.revision_id,p.document_id,p.kind)=(p_workshop,p_revision,p_document,p_kind)
 AND CASE WHEN p.kind='registration' THEN c.receipts_enabled ELSE c.documents_enabled END
 AND s.verified AND s.current_source AND p.source_hash=s.source_hash AND p.recipient=s.recipient
 AND p.revoked_at IS NULL AND greatest(p.authorized_at,p.verified_at)<=statement_timestamp()
 AND p.expires_at>statement_timestamp()
 ORDER BY p.authorized_at DESC,p.id LIMIT 1
$$;

CREATE FUNCTION public.bt_email_intake(p_workshop uuid,p_receipt uuid) RETURNS jsonb
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('id',i.id,'workshopId',i.workshop_id,'workshopName',w.name,
  'recipient',i.payload->>'email','noticeVersion',i.payload->>'noticeVersion')
 FROM bt_selfreg_private.inbox i JOIN public.workshops w ON w.id=i.workshop_id
 WHERE i.workshop_id=p_workshop AND i.id=p_receipt AND i.status='pending' AND w.status='active'
 AND i.payload->'consent'='true'::jsonb
$$;

CREATE FUNCTION public.bt_email_enqueue(p_workshop uuid,p_intent uuid,p_actor uuid,p_session uuid,
 p_revision uuid,p_document uuid,p_kind text,p_envelope jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE w uuid; prior bt_email_private.outbox%ROWTYPE; proof jsonb;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||p_workshop::text,0));
 IF p_kind<>'registration' THEN
  SELECT m.workshop_id INTO w FROM public.workshop_memberships m JOIN auth.users u ON u.id=m.user_id
  JOIN auth.sessions s ON s.user_id=u.id JOIN public.workshops ws ON ws.id=m.workshop_id
  WHERE m.workshop_id=p_workshop AND m.role IN ('owner','admin') AND m.status='active'
  AND ws.status='active' AND u.id=p_actor AND s.id=p_session AND u.email_confirmed_at IS NOT NULL
  AND (u.banned_until IS NULL OR u.banned_until<=clock_timestamp())
  AND (s.not_after IS NULL OR s.not_after>clock_timestamp());
  IF w IS NULL THEN RAISE EXCEPTION 'EMAIL_AUTHORITY_DENIED' USING ERRCODE='42501'; END IF;
 END IF;
 proof:=public.bt_email_proof(p_workshop,p_revision,p_document,p_kind);
 IF proof IS NULL OR NOT p_envelope @> (proof-'workshopId') THEN
  RAISE EXCEPTION 'EMAIL_PROOF_DENIED' USING ERRCODE='42501';
 END IF;
 SELECT * INTO prior FROM bt_email_private.outbox
 WHERE (workshop_id,revision_id,document_id,kind)=(p_workshop,p_revision,p_document,p_kind);
 IF FOUND THEN
  IF prior.state IN ('unknown','sent','failed') THEN RETURN prior.id; END IF;
  IF prior.actor_id=p_actor AND prior.session_id=p_session AND prior.payload=p_envelope
   THEN RETURN prior.id; END IF;
  RAISE EXCEPTION 'EMAIL_CONFLICT' USING ERRCODE='23505';
 END IF;
 RETURN bt_email_private.enqueue(p_workshop,p_intent,p_actor,p_session,p_revision,p_document,p_kind,p_envelope);
END $$;

CREATE FUNCTION public.bt_email_claim(p_job uuid) RETURNS uuid
 LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$ SELECT bt_email_private.claim(p_job) $$;
CREATE FUNCTION public.bt_email_fence(p_job uuid,p_lease uuid,p_wire text) RETURNS boolean
 LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$ SELECT bt_email_private.fence(p_job,p_lease,p_wire) $$;
CREATE FUNCTION public.bt_email_ack(p_job uuid,p_wire text,p_provider text) RETURNS boolean
 LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$ SELECT bt_email_private.bind_resend_ack(p_job,p_wire,p_provider) $$;

CREATE FUNCTION public.bt_email_provider_binding(p_provider text) RETURNS jsonb
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_build_object('providerId',o.provider_id,'jobId',o.id,'workshopId',o.workshop_id,
  'wireHash',o.payload->>'wireHash','recipient',o.payload->>'recipient','fenced',true)
 FROM bt_email_private.outbox o JOIN bt_email_private.debit d ON d.job_id=o.id AND NOT d.released
 WHERE o.state='sent' AND o.provider_id=p_provider
$$;
CREATE FUNCTION public.bt_email_provider_event(p_event text,p_provider text,p_recipient text,
 p_outcome text,p_occurred timestamptz,p_body_sha text) RETURNS text
 LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 SELECT bt_email_private.record_resend_event(p_event,p_provider,p_recipient,p_outcome,p_occurred,p_body_sha)
$$;

CREATE FUNCTION public.bt_email_status(p_workshop uuid,p_revision uuid,p_kind text) RETURNS text
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); session text:=auth.jwt()->>'session_id'; job bt_email_private.outbox%ROWTYPE; event text;
BEGIN
 IF p_kind NOT IN ('quote','report','handover') OR NOT EXISTS(
  SELECT 1 FROM auth.users u JOIN auth.sessions s ON s.user_id=u.id
  JOIN public.workshop_memberships m ON m.user_id=u.id JOIN public.workshops w ON w.id=m.workshop_id
  WHERE u.id=actor AND s.id::text=session AND u.email_confirmed_at IS NOT NULL
  AND (s.not_after IS NULL OR s.not_after>statement_timestamp())
  AND (u.banned_until IS NULL OR u.banned_until<=statement_timestamp())
  AND w.id=p_workshop AND w.status='active' AND m.status='active' AND m.role IN ('owner','admin')
 ) THEN RAISE EXCEPTION 'EMAIL_AUTHORITY_DENIED' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.quote_revisions WHERE workshop_id=p_workshop AND id=p_revision)
  THEN RAISE EXCEPTION 'EMAIL_SCOPE_DENIED' USING ERRCODE='42501'; END IF;
 SELECT * INTO job FROM bt_email_private.outbox WHERE workshop_id=p_workshop AND revision_id=p_revision AND kind=p_kind
 ORDER BY created_at DESC,id LIMIT 1;
 IF job.id IS NULL THEN RETURN 'not_requested'; END IF;
 SELECT outcome INTO event FROM bt_email_private.resend_events WHERE job_id=job.id
 ORDER BY CASE outcome WHEN 'complained' THEN 7 WHEN 'suppressed' THEN 6 WHEN 'bounced' THEN 5
 WHEN 'delivered' THEN 4 WHEN 'failed_review' THEN 3 WHEN 'delayed' THEN 2 ELSE 1 END DESC,
 occurred_at DESC,event_id LIMIT 1;
 RETURN coalesce(event,CASE job.state WHEN 'sent' THEN 'accepted' WHEN 'leased' THEN 'queued' ELSE job.state END);
END $$;

REVOKE ALL ON FUNCTION public.bt_email_intake(uuid,uuid),public.bt_email_proof(uuid,uuid,uuid,text),
 public.bt_email_enqueue(uuid,uuid,uuid,uuid,uuid,uuid,text,jsonb),public.bt_email_claim(uuid),
 public.bt_email_fence(uuid,uuid,text),public.bt_email_ack(uuid,text,text),public.bt_email_provider_binding(text),
 public.bt_email_provider_event(text,text,text,text,timestamptz,text),public.bt_email_status(uuid,uuid,text)
 FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_email_intake(uuid,uuid),public.bt_email_proof(uuid,uuid,uuid,text),
 public.bt_email_enqueue(uuid,uuid,uuid,uuid,uuid,uuid,text,jsonb),public.bt_email_claim(uuid),
 public.bt_email_fence(uuid,uuid,text),public.bt_email_ack(uuid,text,text),public.bt_email_provider_binding(text),
 public.bt_email_provider_event(text,text,text,text,timestamptz,text) TO service_role;
GRANT EXECUTE ON FUNCTION public.bt_email_status(uuid,uuid,text) TO authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA bt_email_private FROM service_role;
REVOKE USAGE ON SCHEMA bt_email_private FROM service_role;
COMMIT;
