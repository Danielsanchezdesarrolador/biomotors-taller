-- PREP-02: additive candidate over the private PREP-01 schema. LAB ONLY.
-- Not an installer for hosted Supabase. Zero Downtime and legal gates remain pending.
BEGIN;
SET LOCAL lock_timeout='2s';
DO $$BEGIN
 IF to_regprocedure('bt_platform_private.actor()') IS NULL OR to_regprocedure('bt_platform_private.manager(uuid)') IS NULL
 OR to_regprocedure('bt_commercial_private.assert_capability(uuid,text)') IS NULL THEN RAISE EXCEPTION 'SELFREG_BASE_MISSING';END IF;
END$$;
DO $pins$DECLARE sig text;expected text;BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_platform_private.actor()')) IS DISTINCT FROM 'a7b92c405d896289eee388e508cd06ac' THEN RAISE EXCEPTION 'SELFREG_DEPENDENCY_DRIFT';END IF;
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_platform_private.manager(uuid)')) IS DISTINCT FROM '0c191ea5bac5a35132ba1561c272c738' THEN RAISE EXCEPTION 'SELFREG_DEPENDENCY_DRIFT';END IF;
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_commercial_private.plan(uuid)')) IS DISTINCT FROM 'a83bdb84a7146bd3e00e667c56d9b71f' THEN RAISE EXCEPTION 'SELFREG_DEPENDENCY_DRIFT';END IF;
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_commercial_private.authorize(uuid,boolean)')) IS DISTINCT FROM '5d2114c93c3555231de35091735479a9' THEN RAISE EXCEPTION 'SELFREG_DEPENDENCY_DRIFT';END IF;
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_commercial_private.assert_capability(uuid,text)')) IS DISTINCT FROM '5351d7dbcc374cb28adcf902767ef6f8' THEN RAISE EXCEPTION 'SELFREG_DEPENDENCY_DRIFT';END IF;
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_commercial_private.customer_guard()')) IS DISTINCT FROM '5910d892bcd1366a49706ffe9c9eaed0' THEN RAISE EXCEPTION 'SELFREG_DEPENDENCY_DRIFT';END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.customers'::regclass AND tgfoid='bt_commercial_private.customer_guard()'::regprocedure AND NOT tgisinternal AND tgenabled='O') THEN RAISE EXCEPTION 'SELFREG_CUSTOMER_GUARD_MISSING';END IF;
END$pins$;
CREATE TABLE bt_selfreg_private.control(
 workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id) ON DELETE RESTRICT,
 admission_enabled boolean NOT NULL DEFAULT false,review_enabled boolean NOT NULL DEFAULT false,
 legal_approved boolean NOT NULL DEFAULT false,outbox_enabled boolean NOT NULL DEFAULT false,
 notice_version text NOT NULL DEFAULT 'SELFREG-SYNTHETIC-1',generation bigint NOT NULL DEFAULT 1 CHECK(generation>0)
);
CREATE TABLE bt_selfreg_private.budgets(
 bucket text NOT NULL CHECK(bucket ~ '^[a-f0-9]{64}$'),purpose text NOT NULL CHECK(purpose IN('client','link')),
 window_start timestamptz NOT NULL,attempts integer NOT NULL CHECK(attempts BETWEEN 1 AND 10),
 PRIMARY KEY(bucket,purpose,window_start)
);
CREATE TABLE bt_selfreg_private.commands(
 workshop_id uuid NOT NULL,command_id uuid NOT NULL,submission_id uuid NOT NULL,
 actor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,input_hash text NOT NULL,response jsonb NOT NULL,
 PRIMARY KEY(workshop_id,command_id),
 FOREIGN KEY(workshop_id,submission_id) REFERENCES bt_selfreg_private.inbox(workshop_id,id) ON DELETE RESTRICT
);
ALTER TABLE bt_selfreg_private.inbox ADD COLUMN corrected jsonb,
 ADD COLUMN review_deadline timestamptz NOT NULL DEFAULT (clock_timestamp()+interval '30 days');
CREATE TABLE bt_selfreg_private.outbox(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),workshop_id uuid NOT NULL REFERENCES public.workshops(id) ON DELETE RESTRICT,
 intent_id uuid NOT NULL,kind text NOT NULL CHECK(kind IN('quote','report','handover')),
 actor_id uuid NOT NULL,session_id uuid NOT NULL,revision_id uuid NOT NULL,document_id uuid NOT NULL,
 payload jsonb NOT NULL,payload_hash text NOT NULL CHECK(payload_hash ~ '^[a-f0-9]{64}$'),
 state text NOT NULL DEFAULT 'queued' CHECK(state IN('queued','leased','unknown','sent','failed')),
 lease_id uuid,lease_until timestamptz,provider_id text,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 UNIQUE(workshop_id,intent_id),UNIQUE(workshop_id,revision_id,document_id,kind),
 CHECK(octet_length(payload::text)<=8192),
 CHECK((state='leased')=(lease_id IS NOT NULL AND lease_until IS NOT NULL)),
 CHECK((state='sent')=(provider_id IS NOT NULL))
);
CREATE INDEX bt_selfreg_outbox_due ON bt_selfreg_private.outbox(created_at,id) WHERE state='queued';
CREATE TABLE bt_selfreg_private.mail_events(
 event_id uuid PRIMARY KEY,job_id uuid NOT NULL REFERENCES bt_selfreg_private.outbox(id) ON DELETE RESTRICT,
 evidence_hash text NOT NULL CHECK(evidence_hash ~ '^[a-f0-9]{64}$'),outcome text NOT NULL CHECK(outcome IN('sent','failed')),
 provider_id text,at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE bt_selfreg_private.control ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.mail_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA bt_selfreg_private FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION bt_selfreg_private.digest(body jsonb) RETURNS text LANGUAGE sql IMMUTABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(body::text,'UTF8')),'hex')
$$;
CREATE FUNCTION bt_selfreg_private.normalize(body jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SECURITY INVOKER SET search_path='' AS $$
DECLARE p jsonb; k text;raw text;num integer;sum integer:=0;mult integer:=2;dv text;i integer;y integer;km integer;
BEGIN
 IF jsonb_typeof(body) IS DISTINCT FROM 'object' OR octet_length(body::text)>8192 THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 FOR k IN SELECT jsonb_object_keys(body) LOOP
  IF k NOT IN('name','rut','phone','email','plate','make','model','year','mileage','consent','noticeVersion') THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 END LOOP;
 FOREACH k IN ARRAY ARRAY['name','rut','phone','email','plate','make','model','year','mileage','noticeVersion'] LOOP
  IF jsonb_typeof(body->k) IS DISTINCT FROM 'string' OR (body->>k) ~ '[[:cntrl:]]' THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 END LOOP;
 IF body->'consent' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'SELFREG_CONSENT';END IF;
 p:=jsonb_build_object('name',btrim(body->>'name'),'email',lower(btrim(body->>'email')),
 'phone',regexp_replace(body->>'phone','[()[:space:]-]','','g'),'plate',upper(regexp_replace(body->>'plate','[^A-Za-z0-9]','','g')),
 'make',btrim(body->>'make'),'model',btrim(body->>'model'),'noticeVersion',body->>'noticeVersion','consent',true);
 raw:=p->>'phone';IF raw ~ '^9[0-9]{8}$' THEN raw:='+56'||raw;ELSIF raw ~ '^569[0-9]{8}$' THEN raw:='+'||raw;END IF;p:=p||jsonb_build_object('phone',raw);
 IF char_length(p->>'name') NOT BETWEEN 2 AND 120 OR char_length(p->>'email') NOT BETWEEN 5 AND 254
 OR (p->>'email') !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 OR (p->>'phone') !~ '^\+569[0-9]{8}$' OR char_length(body->>'phone')>24 OR char_length(body->>'plate')>14
 OR (p->>'plate') !~ '^[A-Z0-9]{5,8}$' OR char_length(p->>'make') NOT BETWEEN 2 AND 80 OR char_length(p->>'model') NOT BETWEEN 1 AND 80
 THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 IF (body->>'year') !~ '^[0-9]{4}$' THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;y:=(body->>'year')::integer;
 IF y NOT BETWEEN 1900 AND 2100 THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 raw:=btrim(body->>'mileage');
 IF raw<>'' THEN
  IF char_length(raw)>12 OR raw !~ '^([0-9]+|[1-9][0-9]{0,2}(\.[0-9]{3})+)$' THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
  IF replace(raw,'.','')::numeric>3000000 THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;km:=replace(raw,'.','')::integer;
 END IF;
 raw:=upper(replace(replace(body->>'rut','.',''),'-',''));
 IF char_length(body->>'rut')>16 OR (body->>'rut') !~ '^[0-9.]+-?[0-9kK]$' OR raw !~ '^[1-9][0-9]{6,7}[0-9K]$' THEN RAISE EXCEPTION 'SELFREG_INVALID_RUT';END IF;
 FOR i IN REVERSE char_length(raw)-1..1 LOOP sum:=sum+substr(raw,i,1)::integer*mult;mult:=CASE WHEN mult=7 THEN 2 ELSE mult+1 END;END LOOP;
 num:=11-sum%11;dv:=CASE num WHEN 11 THEN '0' WHEN 10 THEN 'K' ELSE num::text END;
 IF right(raw,1)<>dv THEN RAISE EXCEPTION 'SELFREG_INVALID_RUT';END IF;
 RETURN p||jsonb_build_object('rut',left(raw,char_length(raw)-1)||'-'||dv,'year',y,'mileage',km);
END$$;

-- Fresh authority checks supplement, never replace, the existing actor/manager helpers.
-- No role/plan/workshop accepted from user_metadata or synthetic demo headers.
CREATE FUNCTION bt_selfreg_private.authority(w uuid,u uuid,sid uuid) RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM 1 FROM auth.users WHERE id=u FOR SHARE;
 PERFORM 1 FROM auth.sessions WHERE id=sid AND user_id=u FOR SHARE;
 PERFORM 1 FROM public.workshops WHERE id=w FOR SHARE;
 PERFORM 1 FROM public.workshop_memberships WHERE workshop_id=w AND user_id=u FOR SHARE;
 PERFORM 1 FROM bt_platform_private.subscriptions WHERE workshop_id=w FOR SHARE;
 IF NOT EXISTS(SELECT 1 FROM auth.users a JOIN auth.sessions s ON s.user_id=a.id JOIN public.workshop_memberships m ON m.user_id=a.id
 JOIN public.workshops t ON t.id=m.workshop_id WHERE a.id=u AND s.id=sid AND m.workshop_id=w AND m.role IN('owner','admin') AND m.status='active'
 AND t.status='active' AND a.email_confirmed_at IS NOT NULL AND (a.banned_until IS NULL OR a.banned_until<=clock_timestamp()) AND (s.not_after IS NULL OR s.not_after>clock_timestamp()))
 THEN RAISE EXCEPTION 'SELFREG_AUTH_DENIED' USING ERRCODE='42501';END IF;
 PERFORM bt_commercial_private.assert_capability(w,'self_registration');
 IF NOT EXISTS(SELECT 1 FROM bt_platform_private.subscriptions WHERE workshop_id=w AND state='active' AND plan IN('plus','full')
 AND (is_lifetime OR expires_at IS NULL OR expires_at>clock_timestamp())) THEN RAISE EXCEPTION 'SELFREG_PLAN_DENIED' USING ERRCODE='42501';END IF;
END$$;
CREATE FUNCTION bt_selfreg_private.gate(w uuid,reviewing boolean) RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM 1 FROM bt_selfreg_private.control WHERE workshop_id=w FOR SHARE;
 IF NOT EXISTS(SELECT 1 FROM bt_selfreg_private.control WHERE workshop_id=w AND legal_approved
 AND CASE WHEN reviewing THEN review_enabled ELSE admission_enabled END) THEN RAISE EXCEPTION 'SELFREG_DISABLED' USING ERRCODE='42501';END IF;
END$$;
CREATE FUNCTION bt_selfreg_private.rate_slot(b text,p text) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE at_time timestamptz;got integer;
BEGIN
 IF b !~ '^[a-f0-9]{64}$' OR p NOT IN('client','link') OR b IS NULL OR p IS NULL THEN RETURN false;END IF;
 at_time:=to_timestamp(floor(extract(epoch FROM clock_timestamp())/3600)*3600);
 INSERT INTO bt_selfreg_private.budgets AS x(bucket,purpose,window_start,attempts) VALUES(b,p,at_time,1)
 ON CONFLICT(bucket,purpose,window_start) DO UPDATE SET attempts=x.attempts+1 WHERE x.attempts<10 RETURNING attempts INTO got;
 RETURN got IS NOT NULL;
END$$;
CREATE FUNCTION bt_selfreg_private.budget(client_bucket text,link_bucket text) RETURNS boolean LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 -- Separate committed RPC BEFORE parsing/Auth/ingress: downstream errors cannot roll back this debit.
 IF NOT bt_selfreg_private.rate_slot(client_bucket,'client') THEN RETURN false;END IF;
 RETURN bt_selfreg_private.rate_slot(link_bucket,'link');
END$$;
CREATE FUNCTION bt_selfreg_private.submit(token_hash text,rid uuid,body jsonb,v integer DEFAULT 1) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE l bt_selfreg_private.links;r bt_selfreg_private.inbox;p jsonb;digest text;receipt uuid;
BEGIN
 IF v IS DISTINCT FROM 1 OR rid IS NULL OR token_hash IS NULL OR token_hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 SELECT * INTO l FROM bt_selfreg_private.links WHERE token_sha256=token_hash;
 IF l.id IS NULL THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||l.workshop_id::text,0));
 SELECT * INTO l FROM bt_selfreg_private.links WHERE id=l.id AND workshop_id=l.workshop_id FOR UPDATE;
 PERFORM bt_selfreg_private.gate(l.workshop_id,false);
 PERFORM bt_commercial_private.assert_capability(l.workshop_id,'self_registration');
 PERFORM 1 FROM public.workshops WHERE id=l.workshop_id FOR SHARE;
 PERFORM 1 FROM bt_platform_private.subscriptions WHERE workshop_id=l.workshop_id FOR SHARE;
 IF NOT EXISTS(SELECT 1 FROM public.workshops WHERE id=l.workshop_id AND status='active') OR NOT EXISTS(SELECT 1 FROM bt_platform_private.subscriptions WHERE workshop_id=l.workshop_id AND plan IN('plus','full') AND state='active' AND (is_lifetime OR expires_at IS NULL OR expires_at>clock_timestamp()))
 OR l.revoked_at IS NOT NULL OR l.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 p:=bt_selfreg_private.normalize(body);digest:=bt_selfreg_private.digest(p);
 IF NOT EXISTS(SELECT 1 FROM bt_selfreg_private.control WHERE workshop_id=l.workshop_id AND notice_version=p->>'noticeVersion') THEN RAISE EXCEPTION 'SELFREG_NOTICE';END IF;
 SELECT * INTO r FROM bt_selfreg_private.inbox WHERE workshop_id=l.workshop_id AND link_id=l.id AND request_id=rid;
 IF FOUND THEN IF r.payload_sha256<>digest OR r.payload<>p THEN RAISE EXCEPTION 'SELFREG_CONFLICT';END IF;RETURN jsonb_build_object('receipt',r.id,'status','received');END IF;
 IF l.uses>=l.max_uses THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 INSERT INTO bt_selfreg_private.inbox(workshop_id,link_id,request_id,payload,payload_sha256) VALUES(l.workshop_id,l.id,rid,p,digest) RETURNING id INTO receipt;
 UPDATE bt_selfreg_private.links SET uses=uses+1 WHERE workshop_id=l.workshop_id AND id=l.id;
 IF l.expires_at<=clock_timestamp() OR NOT EXISTS(SELECT 1 FROM bt_platform_private.subscriptions WHERE workshop_id=l.workshop_id AND state='active' AND plan IN('plus','full') AND (is_lifetime OR expires_at IS NULL OR expires_at>clock_timestamp())) THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 RETURN jsonb_build_object('receipt',receipt,'status','received');
END$$;
CREATE FUNCTION bt_selfreg_private.issue(w uuid,token_hash text,hours integer,max_uses integer) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.manager(w);sid uuid:=(auth.jwt()->>'session_id')::uuid;result uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 PERFORM bt_selfreg_private.gate(w,false);PERFORM bt_selfreg_private.authority(w,u,sid);
 IF token_hash IS NULL OR token_hash !~ '^[a-f0-9]{64}$' OR hours IS NULL OR hours NOT BETWEEN 1 AND 168 OR max_uses IS NULL OR max_uses NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'SELFREG_INVALID';END IF;
 INSERT INTO bt_selfreg_private.links(workshop_id,token_sha256,expires_at,max_uses) VALUES(w,token_hash,clock_timestamp()+make_interval(hours=>hours),max_uses) RETURNING id INTO result;
 PERFORM bt_selfreg_private.authority(w,u,sid);RETURN result;
END$$;
CREATE FUNCTION bt_selfreg_private.revoke(w uuid,lid uuid) RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.manager(w);sid uuid:=(auth.jwt()->>'session_id')::uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));PERFORM bt_selfreg_private.authority(w,u,sid);
 UPDATE bt_selfreg_private.links SET revoked_at=clock_timestamp() WHERE workshop_id=w AND id=lid;
 IF NOT FOUND THEN RAISE EXCEPTION 'SELFREG_DENIED' USING ERRCODE='42501';END IF;
 PERFORM bt_selfreg_private.authority(w,u,sid);
END$$;
CREATE FUNCTION bt_selfreg_private.review(w uuid,sid_request uuid,cmd uuid,expected bigint,body jsonb,cid uuid,vid uuid,confirm_contact boolean,confirm_vehicle boolean) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.manager(w);sid uuid:=(auth.jwt()->>'session_id')::uuid;
 r bt_selfreg_private.inbox;c public.customers;v public.vehicles;p jsonb;h text;prior bt_selfreg_private.commands;answer jsonb;identity text;
BEGIN
 IF cmd IS NULL OR sid_request IS NULL OR confirm_contact IS DISTINCT FROM true OR confirm_vehicle IS DISTINCT FROM true THEN RAISE EXCEPTION 'SELFREG_CONFIRM_REQUIRED';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT * INTO r FROM bt_selfreg_private.inbox WHERE workshop_id=w AND id=sid_request FOR UPDATE;
 IF r.id IS NULL THEN RAISE EXCEPTION 'SELFREG_DENIED' USING ERRCODE='42501';END IF;
 PERFORM bt_selfreg_private.gate(w,true);PERFORM bt_selfreg_private.authority(w,u,sid);
 p:=bt_selfreg_private.normalize(body);
 IF NOT EXISTS(SELECT 1 FROM bt_selfreg_private.control WHERE workshop_id=w AND notice_version=p->>'noticeVersion') THEN RAISE EXCEPTION 'SELFREG_NOTICE';END IF;
 h:=bt_selfreg_private.digest(jsonb_build_object('submission',sid_request,'expected',expected,'body',p,'customer',cid,'vehicle',vid));
 SELECT * INTO prior FROM bt_selfreg_private.commands WHERE workshop_id=w AND command_id=cmd;
 IF FOUND THEN IF prior.input_hash<>h OR prior.actor_id<>u THEN RAISE EXCEPTION 'SELFREG_CONFLICT';END IF;RETURN prior.response;END IF;
 IF r.status<>'pending' OR r.revision IS DISTINCT FROM expected THEN RAISE EXCEPTION 'SELFREG_CONFLICT';END IF;
 IF r.review_deadline<=clock_timestamp() THEN RAISE EXCEPTION 'SELFREG_REVIEW_EXPIRED';END IF;
 IF cid IS NOT NULL THEN
  SELECT * INTO c FROM public.customers WHERE workshop_id=w AND id=cid FOR SHARE;
  IF c.id IS NULL OR c.archived_at IS NOT NULL THEN RAISE EXCEPTION 'SELFREG_DENIED' USING ERRCODE='42501';END IF;
 ELSE
  IF EXISTS(SELECT 1 FROM public.customers existing_customer WHERE existing_customer.workshop_id=w AND (existing_customer.email=p->>'email' OR existing_customer.mobile_e164=p->>'phone')) OR EXISTS(SELECT 1 FROM bt_selfreg_private.customer_identity WHERE workshop_id=w AND rut_key=p->>'rut') THEN RAISE EXCEPTION 'SELFREG_DUPLICATE_REVIEW';END IF;
 END IF;
 SELECT rut_key INTO identity FROM bt_selfreg_private.customer_identity WHERE workshop_id=w AND customer_id=cid;
 IF identity IS NOT NULL AND identity<>p->>'rut' OR EXISTS(SELECT 1 FROM bt_selfreg_private.customer_identity WHERE workshop_id=w AND rut_key=p->>'rut' AND customer_id IS DISTINCT FROM cid) THEN RAISE EXCEPTION 'SELFREG_IDENTITY_CONFLICT';END IF;
 IF vid IS NOT NULL THEN
  SELECT * INTO v FROM public.vehicles WHERE workshop_id=w AND id=vid FOR SHARE;
  IF v.id IS NULL OR v.archived_at IS NOT NULL OR v.customer_id IS DISTINCT FROM cid OR v.plate_key IS DISTINCT FROM p->>'plate' THEN RAISE EXCEPTION 'SELFREG_VEHICLE_CLIENT_MISMATCH';END IF;
 ELSE
  IF EXISTS(SELECT 1 FROM public.vehicles WHERE workshop_id=w AND plate_key=p->>'plate') THEN RAISE EXCEPTION 'SELFREG_DUPLICATE_REVIEW';END IF;
 END IF;
 -- CP03 payload/columns unchanged. Existing commercial insert trigger still runs.
 IF c.id IS NULL THEN
  INSERT INTO public.customers(workshop_id,full_name,email,mobile_e164,created_by) VALUES(w,p->>'name',p->>'email',p->>'phone',u) RETURNING * INTO c;
 END IF;
 IF v.id IS NULL THEN
  INSERT INTO public.vehicles(workshop_id,customer_id,plate,make,model,model_year,odometer_km,created_by)
  VALUES(w,c.id,p->>'plate',p->>'make',p->>'model',(p->>'year')::integer,(p->>'mileage')::integer,u) RETURNING * INTO v;
 END IF;
 INSERT INTO bt_selfreg_private.customer_identity(workshop_id,customer_id,rut_key,reviewed_by) VALUES(w,c.id,p->>'rut',u) ON CONFLICT(workshop_id,customer_id) DO NOTHING;
 UPDATE bt_selfreg_private.inbox SET status='accepted',revision=revision+1,customer_id=c.id,vehicle_id=v.id,corrected=p WHERE workshop_id=w AND id=r.id;
 INSERT INTO bt_selfreg_private.events(workshop_id,submission_id,actor_id,kind,command_id) VALUES(w,r.id,u,'accepted',cmd);
 answer:=jsonb_build_object('customerId',c.id,'vehicleId',v.id,'actorId',u,'status','accepted');
 INSERT INTO bt_selfreg_private.commands VALUES(w,cmd,r.id,u,h,answer);
 -- Final fence after any CP03 trigger/row wait: RAISE rolls back every preceding write.
 PERFORM bt_selfreg_private.authority(w,u,sid);
 IF r.review_deadline<=clock_timestamp() THEN RAISE EXCEPTION 'SELFREG_REVIEW_EXPIRED';END IF;
 IF NOT EXISTS(SELECT 1 FROM public.vehicles WHERE workshop_id=w AND id=v.id AND customer_id=c.id AND archived_at IS NULL) THEN RAISE EXCEPTION 'SELFREG_VEHICLE_CLIENT_MISMATCH';END IF;
 RETURN answer;
END$$;

-- Reviewed public wrappers follow CP03/CP05 SECURITY INVOKER -> private checked implementation.
CREATE FUNCTION public.bt_selfreg_review(w uuid,sid_request uuid,cmd uuid,expected bigint,body jsonb,cid uuid DEFAULT NULL,vid uuid DEFAULT NULL,confirm_contact boolean DEFAULT false,confirm_vehicle boolean DEFAULT false) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.review(w,sid_request,cmd,expected,body,cid,vid,confirm_contact,confirm_vehicle)$$;
CREATE FUNCTION public.bt_selfreg_issue(w uuid,token_hash text,hours integer,max_uses integer) RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.issue(w,token_hash,hours,max_uses)$$;
CREATE FUNCTION public.bt_selfreg_revoke(w uuid,lid uuid) RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.revoke(w,lid)$$;
CREATE FUNCTION public.bt_selfreg_budget(client_bucket text,link_bucket text) RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.budget(client_bucket,link_bucket)$$;
CREATE FUNCTION public.bt_selfreg_submit(token_hash text,rid uuid,body jsonb,v integer DEFAULT 1) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.submit(token_hash,rid,body,v)$$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA bt_selfreg_private FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.bt_selfreg_review(uuid,uuid,uuid,bigint,jsonb,uuid,uuid,boolean,boolean),public.bt_selfreg_issue(uuid,text,integer,integer),public.bt_selfreg_revoke(uuid,uuid),public.bt_selfreg_budget(text,text),public.bt_selfreg_submit(text,uuid,jsonb,integer) FROM PUBLIC,anon,authenticated,service_role;
GRANT USAGE ON SCHEMA bt_selfreg_private TO authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_selfreg_review(uuid,uuid,uuid,bigint,jsonb,uuid,uuid,boolean,boolean),public.bt_selfreg_issue(uuid,text,integer,integer),public.bt_selfreg_revoke(uuid,uuid),bt_selfreg_private.review(uuid,uuid,uuid,bigint,jsonb,uuid,uuid,boolean,boolean),bt_selfreg_private.issue(uuid,text,integer,integer),bt_selfreg_private.revoke(uuid,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.bt_selfreg_budget(text,text),public.bt_selfreg_submit(text,uuid,jsonb,integer),bt_selfreg_private.budget(text,text),bt_selfreg_private.submit(text,uuid,jsonb,integer) TO service_role;
COMMIT;
