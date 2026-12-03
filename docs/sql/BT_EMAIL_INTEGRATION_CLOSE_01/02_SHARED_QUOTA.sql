BEGIN;
-- Laboratory delta. Install together with the pinned legacy RPC adaptation.
ALTER TABLE bt_email_private.outbox ADD COLUMN next_attempt_at timestamptz NOT NULL DEFAULT '-infinity';
CREATE INDEX bt_email_due_v2 ON bt_email_private.outbox(next_attempt_at,created_at,id) WHERE state='queued';
CREATE INDEX bt_email_commercial_scope ON bt_commercial_private.consumption(workshop_id,resource_id)
 WHERE capability='email' AND state IN ('reserved','confirmed');

-- Every producer holds the official workshop advisory lock while checking and debiting.
CREATE FUNCTION bt_email_private.quota(w uuid, p text, at_time timestamptz)
RETURNS boolean LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path='' AS $$
 SELECT p IN ('plus','full') AND count(*) < CASE WHEN p='plus' THEN 10 ELSE 500 END
 FROM bt_commercial_private.consumption
 WHERE workshop_id=w AND capability='email' AND (
   (state='reserved' AND expires_at>at_time) OR
   (state IN ('reserved','confirmed') AND coalesce(confirmed_at,reserved_at)>=
      CASE WHEN p='plus' THEN bt_commercial_private.week_start(at_time) ELSE at_time-interval '1 hour' END)
 )
$$;

-- Legacy reservations without a terminal receipt remain fenced, including past expiry.
-- Legacy sender accepts any successful reserve reply as permission to invoke its provider.
CREATE FUNCTION bt_email_private.quote_claimed(w uuid, revision uuid)
RETURNS boolean LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS (
 SELECT 1 FROM bt_commercial_private.consumption c
 LEFT JOIN bt_email_private.debit d ON d.job_id=c.request_id
 LEFT JOIN bt_email_private.outbox o ON o.id=d.job_id
 WHERE c.workshop_id=w AND c.capability='email' AND c.resource_id=revision
 AND c.state IN ('reserved','confirmed') AND (d.job_id IS NULL OR o.kind='quote'))
$$;
REVOKE ALL ON FUNCTION bt_email_private.quota(uuid,text,timestamptz),bt_email_private.quote_claimed(uuid,uuid)
 FROM PUBLIC,anon,authenticated,service_role;

-- PREP-01 used a separate debit ledger. Require explicit reconciliation of any such
-- pre-existing data before this delta could be considered for an upgrade.
DO $$BEGIN
 IF EXISTS(SELECT 1 FROM bt_email_private.debit d LEFT JOIN bt_commercial_private.consumption c
 ON c.request_id=d.job_id AND c.workshop_id=d.workshop_id AND c.capability='email'
 WHERE c.request_id IS NULL) THEN RAISE EXCEPTION 'EMAIL_DEBIT_RECONCILIATION_REQUIRED'; END IF;
END$$;

-- Known original and its historically installed Multipunto V2 adaptation (DTK-ERR-070).
DO $reserve$
DECLARE f regprocedure := 'public.bt_commercial_reserve(uuid,text,uuid,uuid,text)'::regprocedure;
 body text; definition text;
 marker text := ' SELECT * INTO prior FROM bt_commercial_private.consumption WHERE request_id=p_request_id;';
BEGIN
 SELECT prosrc INTO body FROM pg_proc WHERE oid=f;
 IF md5(body) NOT IN ('2b3386a0be11961a72d6c648af921c10','0c9f46017a33109a1e799204369dc17a')
 OR length(body)-length(replace(body,marker,''))<>length(marker) THEN
  RAISE EXCEPTION 'EMAIL_RESERVE_BASE_DRIFT';
 END IF;
 definition:=pg_get_functiondef(f);
 EXECUTE replace(definition,marker,
  ' IF p_capability=''email'' THEN RAISE EXCEPTION ''EMAIL_VERIFIED_ENDPOINT_REQUIRED'' USING ERRCODE=''42501''; END IF;' || marker);
END $reserve$;
DO $patch$
DECLARE f regprocedure := 'public.bt_commercial_finish(uuid,uuid,boolean,bytea)'::regprocedure;
 body text; definition text;
 marker text := ' PERFORM bt_commercial_private.assert_capability(r.workshop_id,r.capability);';
BEGIN
 SELECT prosrc INTO body FROM pg_proc WHERE oid=f;
 IF md5(body) NOT IN ('46c51b64e9a32457d20a949ba5ffe5f1','3560903688e9768a315e5c08dbb8be02','a8218eb3501e8a3bab05dac407f8e12b')
 OR length(body)-length(replace(body,marker,''))<>length(marker) THEN
  RAISE EXCEPTION 'EMAIL_FINISH_BASE_DRIFT';
 END IF;
 definition := pg_get_functiondef(f);
 EXECUTE replace(definition, marker,
  ' IF EXISTS(SELECT 1 FROM bt_email_private.debit WHERE job_id=p_request_id) THEN
     RAISE EXCEPTION ''EMAIL_NEW_SETTLEMENT_REQUIRED'' USING ERRCODE=''42501'';
    END IF;' || marker);
END $patch$;
CREATE OR REPLACE FUNCTION bt_email_private.fence(job uuid, lease uuid, wire_hash text)
RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE r bt_email_private.outbox; plan_now text; decision_time timestamptz; recent integer;
BEGIN
 SELECT * INTO r FROM bt_email_private.outbox WHERE id=job;
 IF r.id IS NULL THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||r.workshop_id::text,0));
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_commercial_request:'||job::text,0));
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

 IF r.kind='quote' AND bt_email_private.quote_claimed(r.workshop_id,r.revision_id) THEN
  UPDATE bt_email_private.outbox SET state='failed',lease_id=NULL,lease_until=NULL WHERE id=job;
  RETURN false;
 END IF;
 IF (r.kind<>'registration' AND NOT bt_email_private.quota(r.workshop_id,plan_now,decision_time))
 OR (r.kind='registration' AND 500 <= (SELECT count(*) FROM bt_email_private.debit d
   JOIN bt_email_private.outbox o ON o.id=d.job_id WHERE o.kind='registration'
   AND d.workshop_id=r.workshop_id AND d.debited_at>decision_time-interval '1 hour')) THEN
  UPDATE bt_email_private.outbox SET state='queued',lease_id=NULL,lease_until=NULL,
    next_attempt_at=decision_time+interval '30 seconds' WHERE id=job;
  RETURN false;
 END IF;
 IF r.kind<>'registration' THEN
 INSERT INTO bt_commercial_private.consumption(request_id,workshop_id,actor_id,capability,resource_id,state,
   reserved_at,confirmed_at,plan_at_reservation,session_id,snapshot_hash)
 VALUES(job,r.workshop_id,r.actor_id,'email',r.revision_id,'confirmed',decision_time,decision_time,
   plan_now,r.session_id::text,r.payload->>'wireHash');
 END IF;
 INSERT INTO bt_email_private.debit VALUES(job,r.workshop_id,decision_time,false);
 UPDATE bt_email_private.outbox SET state='unknown',lease_id=NULL,lease_until=NULL WHERE id=job;
 RETURN true;
END$$;
CREATE OR REPLACE FUNCTION bt_email_private.settle(job uuid, event uuid, wire_hash text, outcome text, provider text)
RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE w uuid; expected_hash text;
BEGIN
 SELECT workshop_id INTO w FROM bt_email_private.debit WHERE job_id=job;
 IF w IS NULL THEN RAISE EXCEPTION 'EMAIL_NO_DISPATCH'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT payload_hash INTO expected_hash FROM bt_email_private.outbox WHERE id=job AND payload->>'wireHash'=wire_hash;
 IF expected_hash IS NULL THEN RAISE EXCEPTION 'EMAIL_EVIDENCE_MISMATCH'; END IF;
 PERFORM bt_email_private.reconcile_mail(job,event,expected_hash,outcome,provider);
 IF outcome='failed' THEN
  UPDATE bt_email_private.debit SET released=true WHERE job_id=job;
  UPDATE bt_commercial_private.consumption SET state='failed',confirmed_at=NULL WHERE request_id=job AND capability='email';
 END IF;
END$$;
CREATE OR REPLACE FUNCTION bt_email_private.due(batch_size integer DEFAULT 25)
RETURNS SETOF uuid LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path='' AS $$
 SELECT id FROM bt_email_private.outbox WHERE (state='queued' AND next_attempt_at<=clock_timestamp()) OR (state='leased' AND lease_until<=clock_timestamp())
 ORDER BY created_at,id LIMIT greatest(1,least(coalesce(batch_size,25),100))
$$;
CREATE OR REPLACE FUNCTION bt_email_private.claim(job uuid)
RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE candidate uuid; lease uuid;
BEGIN
 SELECT id INTO candidate FROM bt_email_private.outbox WHERE id=job AND
 ((state='queued' AND next_attempt_at<=clock_timestamp()) OR (state='leased' AND lease_until<=clock_timestamp())) FOR UPDATE SKIP LOCKED;
 IF candidate IS NULL THEN RETURN NULL; END IF;
 lease:=gen_random_uuid();
 UPDATE bt_email_private.outbox SET state='leased',lease_id=lease,lease_until=clock_timestamp()+interval '30 seconds' WHERE id=candidate;
 RETURN lease;
END$$;
COMMIT;
