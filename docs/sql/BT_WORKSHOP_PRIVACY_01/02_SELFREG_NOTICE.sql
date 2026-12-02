-- Candidate only. Keeps the CP03 review/acceptance transaction and existing quotas.
BEGIN;
DO $$ BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_selfreg_private.gate(uuid,boolean)')) IS DISTINCT FROM '55e69a8b8b9353c567f0326fcc9dcfd5' THEN RAISE EXCEPTION 'PRIVACY_SOURCE_DRIFT'; END IF;
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_selfreg_private.review(uuid,uuid,uuid,bigint,jsonb,uuid,uuid,boolean,boolean)')) IS DISTINCT FROM '735905b784e56e78f2304fa151b4b5d0' THEN RAISE EXCEPTION 'PRIVACY_SOURCE_DRIFT'; END IF;
END $$;
CREATE OR REPLACE FUNCTION bt_selfreg_private.gate(w uuid,reviewing boolean) RETURNS void LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM 1 FROM bt_selfreg_private.control WHERE workshop_id=w FOR SHARE;
 IF NOT EXISTS(SELECT 1 FROM bt_selfreg_private.control WHERE workshop_id=w AND legal_approved
 AND CASE WHEN reviewing THEN review_enabled ELSE admission_enabled END) THEN RAISE EXCEPTION 'SELFREG_DISABLED' USING ERRCODE='42501';END IF;
 IF NOT reviewing THEN
  PERFORM 1 FROM bt_platform_private.workshop_profiles WHERE workshop_id=w FOR SHARE;
  IF NOT bt_selfreg_private.privacy_ready(w) THEN RAISE EXCEPTION 'SELFREG_DISABLED' USING ERRCODE='42501'; END IF;
 END IF;
END$$;
CREATE OR REPLACE FUNCTION bt_selfreg_private.review(w uuid,sid_request uuid,cmd uuid,expected bigint,body jsonb,cid uuid,vid uuid,confirm_contact boolean,confirm_vehicle boolean) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.manager(w);sid uuid:=(auth.jwt()->>'session_id')::uuid;
 r bt_selfreg_private.inbox;c public.customers;v public.vehicles;p jsonb;h text;prior bt_selfreg_private.commands;answer jsonb;identity text;
BEGIN
 IF cmd IS NULL OR sid_request IS NULL OR confirm_contact IS DISTINCT FROM true OR confirm_vehicle IS DISTINCT FROM true THEN RAISE EXCEPTION 'SELFREG_CONFIRM_REQUIRED';END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT * INTO r FROM bt_selfreg_private.inbox WHERE workshop_id=w AND id=sid_request FOR UPDATE;
 IF r.id IS NULL THEN RAISE EXCEPTION 'SELFREG_DENIED' USING ERRCODE='42501';END IF;
 PERFORM bt_selfreg_private.gate(w,true);PERFORM bt_selfreg_private.authority(w,u,sid);
 p:=bt_selfreg_private.normalize(body);
 -- Older SELFREG requests carry consent in the original, transactionally hashed payload.
 -- A Privacy notice always requires its own acceptance row, even after replacement.
 IF p->>'noticeVersion' IS DISTINCT FROM r.payload->>'noticeVersion' OR
  (NOT EXISTS(SELECT FROM bt_selfreg_private.privacy_acceptances a
    WHERE a.workshop_id=w AND a.submission_id=r.id AND a.version=p->>'noticeVersion')
   AND (r.payload->'consent' IS DISTINCT FROM 'true'::jsonb
        OR r.payload_sha256 IS DISTINCT FROM bt_selfreg_private.digest(r.payload)
        OR EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n
                  WHERE n.workshop_id=w AND n.version=p->>'noticeVersion')))
 THEN RAISE EXCEPTION 'SELFREG_NOTICE';END IF;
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
CREATE FUNCTION bt_selfreg_private.bt_selfreg_notice(token_hash text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE w uuid; answer jsonb;
BEGIN
 IF token_hash IS NULL OR token_hash !~ '^[a-f0-9]{64}$' THEN RETURN NULL; END IF;
 SELECT l.workshop_id INTO w FROM bt_selfreg_private.links l WHERE l.token_sha256=token_hash;
 IF w IS NULL THEN RETURN NULL; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 PERFORM bt_selfreg_private.gate(w,false);
 PERFORM bt_commercial_private.assert_capability(w,'self_registration');
 SELECT jsonb_build_object('name',n.snapshot->>'name','version',n.version,'hash',n.sha256,'text',n.rendered)
 INTO answer FROM bt_selfreg_private.privacy_notices n
 JOIN public.workshops s ON s.id=n.workshop_id AND s.status='active'
 JOIN bt_platform_private.subscriptions p ON p.workshop_id=n.workshop_id AND p.state='active' AND p.plan IN('plus','full')
 AND (p.is_lifetime OR p.expires_at IS NULL OR p.expires_at>clock_timestamp())
 JOIN bt_selfreg_private.links l ON l.workshop_id=n.workshop_id AND l.token_sha256=token_hash
 WHERE n.workshop_id=w AND n.status='approved' AND l.revoked_at IS NULL AND l.expires_at>clock_timestamp() AND l.uses<l.max_uses;
 RETURN answer;
END $$;
CREATE FUNCTION bt_selfreg_private.bt_selfreg_privacy_submit(token_hash text, rid uuid, body jsonb, notice_hash text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE l bt_selfreg_private.links; prev bt_selfreg_private.inbox; n bt_selfreg_private.privacy_notices; answer jsonb;
BEGIN
 IF token_hash IS NULL OR token_hash !~ '^[a-f0-9]{64}$' OR notice_hash IS NULL OR notice_hash !~ '^[a-f0-9]{64}$' OR rid IS NULL
 THEN RAISE EXCEPTION 'SELFREG_INVALID'; END IF;
 SELECT * INTO l FROM bt_selfreg_private.links WHERE token_sha256=token_hash;
 IF NOT FOUND THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||l.workshop_id::text,0));
 SELECT * INTO l FROM bt_selfreg_private.links WHERE token_sha256=token_hash AND id=l.id AND workshop_id=l.workshop_id FOR UPDATE;
 IF NOT FOUND OR l.revoked_at IS NOT NULL OR l.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 PERFORM bt_selfreg_private.gate(l.workshop_id,false);
 PERFORM bt_commercial_private.assert_capability(l.workshop_id,'self_registration');
 PERFORM 1 FROM public.workshops WHERE id=l.workshop_id AND status='active' FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE'; END IF;
 PERFORM 1 FROM bt_platform_private.subscriptions WHERE workshop_id=l.workshop_id AND state='active' AND plan IN('plus','full')
 AND (is_lifetime OR expires_at IS NULL OR expires_at>clock_timestamp()) FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE'; END IF;
 SELECT * INTO prev FROM bt_selfreg_private.inbox s WHERE s.workshop_id=l.workshop_id AND s.link_id=l.id AND s.request_id=rid;
 IF FOUND THEN
  IF bt_selfreg_private.normalize(body) IS DISTINCT FROM prev.payload OR NOT EXISTS(
    SELECT FROM bt_selfreg_private.privacy_acceptances a WHERE a.workshop_id=prev.workshop_id AND a.submission_id=prev.id
    AND a.sha256=notice_hash AND a.version=body->>'noticeVersion') THEN RAISE EXCEPTION 'SELFREG_CONFLICT'; END IF;
  RETURN jsonb_build_object('receipt',prev.id,'status','received');
 END IF;
 SELECT * INTO n FROM bt_selfreg_private.privacy_notices WHERE workshop_id=l.workshop_id AND status='approved';
 IF n.version IS DISTINCT FROM body->>'noticeVersion' OR n.sha256 IS DISTINCT FROM notice_hash
 THEN RAISE EXCEPTION 'SELFREG_NOTICE_CHANGED'; END IF;
 answer:=bt_selfreg_private.submit(token_hash,rid,body,1);
 INSERT INTO bt_selfreg_private.privacy_acceptances(workshop_id,submission_id,version,sha256)
 VALUES(l.workshop_id,(answer->>'receipt')::uuid,n.version,n.sha256);
 RETURN answer;
END $$;
CREATE FUNCTION public.bt_selfreg_notice(token_hash text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_selfreg_notice($1)$$;
CREATE FUNCTION public.bt_selfreg_privacy_submit(token_hash text, rid uuid, body jsonb, notice_hash text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_selfreg_privacy_submit($1,$2,$3,$4)$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.bt_selfreg_privacy_submit(text,uuid,jsonb,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.bt_selfreg_privacy_submit(text,uuid,jsonb,text) TO service_role;
REVOKE ALL ON FUNCTION bt_selfreg_private.bt_selfreg_notice(text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.bt_selfreg_notice(text) TO service_role;
REVOKE ALL ON FUNCTION public.bt_selfreg_notice(text),public.bt_selfreg_privacy_submit(text,uuid,jsonb,text)
 FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_selfreg_notice(text),public.bt_selfreg_privacy_submit(text,uuid,jsonb,text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.bt_selfreg_submit(text,uuid,jsonb,integer),bt_selfreg_private.submit(text,uuid,jsonb,integer) FROM service_role;
COMMIT;
