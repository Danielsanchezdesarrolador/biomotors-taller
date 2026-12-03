-- Closed candidate. Install after 01_CANDIDATE.sql. No seeded channel, credentials or egress.
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE bt_pilot_terms_private.dispatch_channels (
 workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),
 channel text NOT NULL CHECK(channel ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{5,95}$'),
 authorization_ref text NOT NULL CHECK(authorization_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{5,159}$'),
 enabled boolean NOT NULL DEFAULT false
);
CREATE TABLE bt_pilot_terms_private.remittances (
 receipt_id uuid PRIMARY KEY REFERENCES bt_pilot_terms_private.acceptances(id),
 state text NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','uncertain','accepted','delivered','review')),
 channel text,
 attempt_id uuid UNIQUE,
 attempted_at timestamptz,
 wire_hash text CHECK(wire_hash ~ '^[a-f0-9]{64}$'),
 provider_id text CHECK(provider_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$'),
 UNIQUE(channel,provider_id),
 CHECK((state='queued' AND attempt_id IS NULL AND channel IS NULL AND wire_hash IS NULL AND provider_id IS NULL)
    OR (state<>'queued' AND attempt_id IS NOT NULL AND channel IS NOT NULL AND wire_hash IS NOT NULL))
);
CREATE TABLE bt_pilot_terms_private.remittance_events (
 channel text NOT NULL,
 event_id text NOT NULL CHECK(event_id ~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$'),
 receipt_id uuid NOT NULL REFERENCES bt_pilot_terms_private.remittances(receipt_id),
 outcome text NOT NULL CHECK(outcome IN ('accepted','delivered','delayed','bounced','complained','suppressed','failed_review')),
 evidence_sha text NOT NULL CHECK(evidence_sha ~ '^[a-f0-9]{64}$'),
 recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(channel,event_id)
);
ALTER TABLE bt_pilot_terms_private.dispatch_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.remittances ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.remittance_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.deliveries ALTER COLUMN recorded_by DROP NOT NULL;
ALTER TABLE bt_pilot_terms_private.deliveries ADD CONSTRAINT pilot_terms_delivery_actor
 CHECK(recorded_by IS NOT NULL OR evidence_ref ~ '^contract-event:[a-f0-9]{64}$');
REVOKE ALL ON TABLE bt_pilot_terms_private.dispatch_channels, bt_pilot_terms_private.remittances,
 bt_pilot_terms_private.remittance_events FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.bt_pilot_terms_record_delivery(uuid,uuid,text,text),
 bt_pilot_terms_private.record_delivery(uuid,uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION bt_pilot_terms_private.enqueue_remittance() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 INSERT INTO bt_pilot_terms_private.remittances(receipt_id) VALUES(NEW.id);
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION bt_pilot_terms_private.enqueue_remittance() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER bt_pilot_terms_enqueue AFTER INSERT ON bt_pilot_terms_private.acceptances
 FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.enqueue_remittance();
-- Upgrade from the preceding candidate. Only unremitted acts enter the queue.
INSERT INTO bt_pilot_terms_private.remittances(receipt_id)
 SELECT a.id FROM bt_pilot_terms_private.acceptances a
 WHERE NOT EXISTS(SELECT FROM bt_pilot_terms_private.deliveries d WHERE d.acceptance_id=a.id)
 ON CONFLICT DO NOTHING;

CREATE FUNCTION bt_pilot_terms_private.claim_remittance(w uuid, approved_channel text, allowed_recipient text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE a bt_pilot_terms_private.acceptances; wire text; attempt uuid;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role'
 THEN RAISE EXCEPTION 'TERMS_WORKER_DENIED' USING ERRCODE='42501'; END IF;
 -- Serialize the independent technical budget. A competing worker gets an empty batch.
 IF NOT pg_try_advisory_xact_lock(hashtextextended('bt_terms_dispatch:'||w::text,0)) THEN RETURN NULL; END IF;
 -- SHARE fences a concurrent channel pause until reservation has committed.
 PERFORM 1 FROM bt_pilot_terms_private.dispatch_channels c
 WHERE c.workshop_id=w AND c.channel=approved_channel AND c.enabled FOR SHARE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF 20 <= (SELECT count(*) FROM bt_pilot_terms_private.remittances rr
  JOIN bt_pilot_terms_private.acceptances aa ON aa.id=rr.receipt_id
  WHERE aa.workshop_id=w AND rr.attempted_at>clock_timestamp()-interval '1 hour') THEN RETURN NULL; END IF;
 SELECT p.* INTO a FROM bt_pilot_terms_private.remittances q
 JOIN bt_pilot_terms_private.acceptances p ON p.id=q.receipt_id
 JOIN auth.users u ON u.id=p.actor AND u.email=p.recipient_email AND u.email_confirmed_at IS NOT NULL
 JOIN public.workshop_memberships m ON m.user_id=p.actor AND m.workshop_id=p.workshop_id AND m.status='active' AND m.role='owner'
 JOIN public.workshops t ON t.id=p.workshop_id AND t.status='active'
 WHERE p.workshop_id=w AND q.state='queued'
 AND (allowed_recipient IS NULL OR p.recipient_email=allowed_recipient)
 AND (u.banned_until IS NULL OR u.banned_until<=clock_timestamp())
 ORDER BY p.accepted_at,p.id FOR UPDATE OF q SKIP LOCKED LIMIT 1;
 IF NOT FOUND THEN RETURN NULL; END IF;
 -- This exact descriptor is fixed before any provider call. The attachment is the
 -- stored UTF-8 confirmation, not a re-render of a newer contract.
 wire:=jsonb_build_object('purpose','contract_confirmation','workshopId',w,'receiptId',a.id,
  'confirmationSha',a.confirmation_sha,'recipient',a.recipient_email,'channel',approved_channel,
  'idempotencyKey','bt-contract-'||a.id::text)::text;
 UPDATE bt_pilot_terms_private.remittances SET state='uncertain',channel=approved_channel,
   attempt_id=gen_random_uuid(),attempted_at=clock_timestamp(),wire_hash=bt_pilot_terms_private.sha(wire)
 WHERE receipt_id=a.id RETURNING attempt_id INTO attempt;
 RETURN jsonb_build_object('attemptId',attempt,'wire',wire,'wireHash',bt_pilot_terms_private.sha(wire),
  'contents',a.confirmation);
END $$;

CREATE FUNCTION bt_pilot_terms_private.bind_remittance(w uuid, r uuid, attempt uuid, scope text, wire text, provider text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE q bt_pilot_terms_private.remittances;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role'
 THEN RAISE EXCEPTION 'TERMS_WORKER_DENIED' USING ERRCODE='42501'; END IF;
 IF provider IS NULL OR provider !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$'
 THEN RAISE EXCEPTION 'TERMS_PROVIDER_INVALID'; END IF;
 SELECT s.* INTO q FROM bt_pilot_terms_private.remittances s JOIN bt_pilot_terms_private.acceptances a ON a.id=s.receipt_id
 WHERE a.workshop_id=w AND s.receipt_id=r FOR UPDATE OF s;
 IF NOT FOUND OR (q.attempt_id,q.channel,q.wire_hash) IS DISTINCT FROM (attempt,scope,wire)
   OR q.state='queued' OR (q.provider_id IS NOT NULL AND q.provider_id<>provider)
 THEN RAISE EXCEPTION 'TERMS_ATTEMPT_MISMATCH'; END IF;
 IF q.provider_id IS NULL THEN
  UPDATE bt_pilot_terms_private.remittances SET provider_id=provider,state='accepted' WHERE receipt_id=r;
 END IF;
END $$;

CREATE FUNCTION bt_pilot_terms_private.apply_remittance_event(w uuid, r uuid, scope text, wire text, provider text,
 event_id text, outcome text, evidence_sha text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE q bt_pilot_terms_private.remittances; e bt_pilot_terms_private.remittance_events; digest text;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role'
 THEN RAISE EXCEPTION 'TERMS_WORKER_DENIED' USING ERRCODE='42501'; END IF;
 -- Same order as terms/privacy mutation, before any row locks.
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT s.* INTO q FROM bt_pilot_terms_private.remittances s JOIN bt_pilot_terms_private.acceptances a ON a.id=s.receipt_id
 WHERE a.workshop_id=w AND s.receipt_id=r FOR UPDATE OF s;
 IF NOT FOUND OR provider IS NULL OR q.provider_id IS NULL
   OR (q.channel,q.wire_hash,q.provider_id) IS DISTINCT FROM (scope,wire,provider)
 THEN RAISE EXCEPTION 'TERMS_ATTEMPT_MISMATCH'; END IF;
 INSERT INTO bt_pilot_terms_private.remittance_events(channel,event_id,receipt_id,outcome,evidence_sha)
 VALUES(scope,event_id,r,outcome,evidence_sha) ON CONFLICT DO NOTHING;
 IF NOT FOUND THEN
  SELECT * INTO e FROM bt_pilot_terms_private.remittance_events t WHERE (t.channel,t.event_id)=(scope,apply_remittance_event.event_id);
  IF (e.receipt_id,e.outcome,e.evidence_sha) IS DISTINCT FROM (r,outcome,evidence_sha)
  THEN RAISE EXCEPTION 'TERMS_EVENT_CONFLICT'; END IF;
  RETURN false;
 END IF;
 IF outcome='delivered' THEN
  SELECT confirmation_sha INTO STRICT digest FROM bt_pilot_terms_private.acceptances WHERE id=r;
  INSERT INTO bt_pilot_terms_private.deliveries(acceptance_id,confirmation_sha,evidence_ref,recorded_by)
  VALUES(r,digest,'contract-event:'||bt_pilot_terms_private.sha(jsonb_build_array(scope,event_id,evidence_sha)::text),NULL)
  ON CONFLICT(acceptance_id) DO NOTHING;
  UPDATE bt_pilot_terms_private.remittances SET state='delivered' WHERE receipt_id=r;
  PERFORM bt_pilot_terms_private.sync_notice(w);
 ELSIF outcome IN ('bounced','complained','suppressed','failed_review') AND q.state<>'delivered' THEN
  UPDATE bt_pilot_terms_private.remittances SET state='review' WHERE receipt_id=r;
 END IF;
 RETURN true;
END $$;

CREATE FUNCTION bt_pilot_terms_private.remittance_binding(scope text, provider text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role'
 THEN RAISE EXCEPTION 'TERMS_WORKER_DENIED' USING ERRCODE='42501'; END IF;
 SELECT jsonb_build_object('providerId',q.provider_id,'jobId',a.id,'workshopId',a.workshop_id,
  'wireHash',q.wire_hash,'recipient',a.recipient_email,'fenced',true) INTO result
 FROM bt_pilot_terms_private.remittances q JOIN bt_pilot_terms_private.acceptances a ON a.id=q.receipt_id
 WHERE q.channel=scope AND q.provider_id=provider;
 RETURN result;
END $$;

CREATE FUNCTION bt_pilot_terms_private.uncertain_remittances(w uuid, scope text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role'
 THEN RAISE EXCEPTION 'TERMS_WORKER_DENIED' USING ERRCODE='42501'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(x)),'[]'::jsonb) INTO result FROM (
  SELECT a.id AS "receiptId",q.attempt_id AS "attemptId",q.wire_hash AS "wireHash",
    'bt-contract-'||a.id::text AS "idempotencyKey"
  FROM bt_pilot_terms_private.remittances q JOIN bt_pilot_terms_private.acceptances a ON a.id=q.receipt_id
  WHERE q.state='uncertain' AND a.workshop_id=w AND q.channel=scope
  ORDER BY a.accepted_at,a.id LIMIT 25
 ) x;
 RETURN result;
END $$;

-- Isolated service-only PostgREST ports. Access is granted to a backend role only.
GRANT USAGE ON SCHEMA bt_pilot_terms_private TO service_role;
CREATE FUNCTION public.bt_pilot_terms_claim_remittance(w uuid, approved_channel text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.claim_remittance(w,approved_channel) $$;
CREATE FUNCTION public.bt_pilot_terms_claim_remittance_scoped(w uuid, approved_channel text, allowed_recipient text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.claim_remittance(w,approved_channel,allowed_recipient) $$;
CREATE FUNCTION public.bt_pilot_terms_bind_remittance(w uuid,r uuid,attempt uuid,scope text,wire text,provider text) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.bind_remittance(w,r,attempt,scope,wire,provider) $$;
CREATE FUNCTION public.bt_pilot_terms_apply_remittance_event(w uuid,r uuid,scope text,wire text,provider text,event_id text,outcome text,evidence_sha text) RETURNS boolean
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.apply_remittance_event(w,r,scope,wire,provider,event_id,outcome,evidence_sha) $$;
CREATE FUNCTION public.bt_pilot_terms_remittance_binding(scope text,provider text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.remittance_binding(scope,provider) $$;
CREATE FUNCTION public.bt_pilot_terms_uncertain_remittances(w uuid,scope text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.uncertain_remittances(w,scope) $$;
DO $acl$
DECLARE p regprocedure;
BEGIN
 FOREACH p IN ARRAY ARRAY[
 'bt_pilot_terms_private.claim_remittance(uuid,text,text)','bt_pilot_terms_private.bind_remittance(uuid,uuid,uuid,text,text,text)',
 'bt_pilot_terms_private.apply_remittance_event(uuid,uuid,text,text,text,text,text,text)',
 'bt_pilot_terms_private.remittance_binding(text,text)','bt_pilot_terms_private.uncertain_remittances(uuid,text)',
 'public.bt_pilot_terms_remittance_binding(text,text)','public.bt_pilot_terms_uncertain_remittances(uuid,text)',
 'public.bt_pilot_terms_claim_remittance(uuid,text)','public.bt_pilot_terms_claim_remittance_scoped(uuid,text,text)','public.bt_pilot_terms_bind_remittance(uuid,uuid,uuid,text,text,text)',
 'public.bt_pilot_terms_apply_remittance_event(uuid,uuid,text,text,text,text,text,text)']::regprocedure[] LOOP
  EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC,anon,authenticated,service_role',p);
  EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role',p);
 END LOOP;
END $acl$;
COMMIT;
