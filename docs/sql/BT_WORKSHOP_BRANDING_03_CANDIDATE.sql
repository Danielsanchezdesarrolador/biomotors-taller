-- BT-WORKSHOP-BRANDING-03, OFFLINE CANDIDATE. Requires reviewed registry and closed documentary barrier.
BEGIN;
DO $$DECLARE sig text;BEGIN
 IF current_user<>'postgres' THEN RAISE EXCEPTION 'CORPORATE_OPERATOR_REQUIRED';END IF;
 FOREACH sig IN ARRAY ARRAY['public.bt_plan04_operations_status(uuid)','public.bt_final_archive_document(uuid,uuid)','public.bt_final_archive_source(uuid,uuid,uuid,uuid)','public.bt_commercial_status(uuid)'] LOOP
 IF has_function_privilege('authenticated',sig,'EXECUTE') OR has_function_privilege('anon',sig,'EXECUTE') OR has_function_privilege('service_role',sig,'EXECUTE') THEN RAISE EXCEPTION 'CORPORATE_EXTERNAL_BARRIER_REQUIRED';END IF;END LOOP;
 IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-5-CORPORATE') THEN RAISE EXCEPTION 'CORPORATE_REGISTRY_REQUIRED';END IF;
END$$;
ALTER TABLE bt_branding_private.control ADD COLUMN corporate_enabled boolean NOT NULL DEFAULT false;

CREATE FUNCTION bt_branding_private.capture_header_corporate(w uuid,f text,op uuid,source_profile jsonb DEFAULT NULL,persist_capture boolean DEFAULT true) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE d bt_branding_private.document_refs;l bt_branding_private.logos;p jsonb;pol bt_branding_private.policies;s jsonb;BEGIN
 IF persist_capture THEN INSERT INTO bt_branding_private.heads(workshop_id) VALUES(w) ON CONFLICT DO NOTHING;END IF;
 PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;
 SELECT * INTO d FROM bt_branding_private.document_refs WHERE workshop_id=w AND family=f AND operation_id=op;
 IF FOUND THEN
 IF d.contract<>'BT-BRANDING-CAPTURE-2' OR d.snapshot IS NULL THEN RAISE EXCEPTION 'BR_LEGACY_CAPTURE' USING ERRCODE='55000';END IF;
 RETURN jsonb_build_object('canonical',d.snapshot::text,'hash',d.snapshot_hash);END IF;
 IF NOT EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled AND corporate_enabled) THEN RETURN NULL;END IF;
 SELECT * INTO pol FROM bt_branding_private.policies WHERE id='BT-BRANDING-CORPORATE-2';IF NOT FOUND THEN RAISE EXCEPTION 'BR_POLICY_NOT_INSTALLED';END IF;
 SELECT a.* INTO l FROM bt_branding_private.heads h JOIN bt_branding_private.logos a ON a.workshop_id=h.workshop_id AND a.id=h.logo_id AND a.state='confirmed' WHERE h.workshop_id=w;
 IF source_profile IS NULL THEN SELECT jsonb_build_object('name',coalesce(p.commercial_name,k.name),'email',coalesce(p.contact_email,''),'phone',coalesce(p.phone,''),'address',coalesce(p.address,'')) INTO p FROM public.workshops k LEFT JOIN bt_platform_private.workshop_profiles p ON p.workshop_id=k.id WHERE k.id=w;ELSE p:=source_profile;END IF;
 s:=jsonb_build_object('contract','BT-BRANDING-CAPTURE-2','workshopId',w,'family',f,'operationId',op,'profile',p,'logo',CASE WHEN l.id IS NULL THEN null ELSE bt_branding_private.ref(l) END,'policy',pol.definition,'policyCanonical',pol.definition::text,'policyHash',pol.sha256);
 IF persist_capture THEN INSERT INTO bt_branding_private.document_refs(workshop_id,family,operation_id,logo_id,profile,contract,snapshot,snapshot_hash) VALUES(w,f,op,l.id,p,'BT-BRANDING-CAPTURE-2',s,bt_multipunto_private.hash(s::text));END IF;
 RETURN jsonb_build_object('canonical',s::text,'hash',bt_multipunto_private.hash(s::text));END$fn$;
CREATE FUNCTION bt_branding_private.capture_header_selected(w uuid,f text,op uuid,source_profile jsonb DEFAULT NULL,persist_capture boolean DEFAULT true) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$BEGIN
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_branding_private.capture_header_corporate(w,f,op,source_profile,persist_capture);END IF;
 RETURN bt_branding_private.capture_header(w,f,op,source_profile,persist_capture);END$$;
CREATE FUNCTION bt_multipunto_private.capture_corporate(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r jsonb;s jsonb;b jsonb;p bt_multipunto_private.policy;key text;op uuid;BEGIN
 IF p_policy_id<>'MP-V2-5-CORPORATE' THEN RAISE EXCEPTION 'CORPORATE_POLICY_MISMATCH';END IF;
 r:=bt_multipunto_private.capture_branding_legacy(w,o,'MP-V2-3');s:=r->'payload';
 key:=md5('BT-MP-CORPORATE-2:'||w::text||':'||o::text||':'||(r->>'sourceHash'));
 op:=(substr(key,1,8)||'-'||substr(key,9,4)||'-4'||substr(key,14,3)||'-8'||substr(key,18,3)||'-'||substr(key,21,12))::uuid;
 b:=bt_branding_private.capture_header_corporate(w,'multipunto',op,jsonb_build_object('name',coalesce(s->'profile'->>'commercial_name',s->'workshop'->>'name'),'email',coalesce(s->'profile'->>'contact_email',''),'phone',coalesce(s->'profile'->>'phone',''),'address',coalesce(s->'profile'->>'address','')),false);
 IF b IS NULL THEN RAISE EXCEPTION 'BR_DOCUMENTS_DISABLED' USING ERRCODE='55000';END IF;
 SELECT * INTO p FROM bt_multipunto_private.policy WHERE id=p_policy_id;
 IF p.id IS NULL OR p.definition->>'renderer'<>'BT-MP-CORPORATE-2' THEN RAISE EXCEPTION 'BR_POLICY_NOT_INSTALLED';END IF;
 s:=s||jsonb_build_object('branding',b,'policyId',p.id,'policy',p.definition,'policyHash',p.sha256);
 RETURN r||jsonb_build_object('payload',s,'canonical',s::text,'snapshotHash',bt_multipunto_private.hash(s::text));END$fn$;
DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='bt_cp05_private.prepare_issue_before_agenda(uuid,uuid,bigint,uuid,uuid)'::regprocedure) IS DISTINCT FROM '4bbda55b6a8ffaba48dac27ac25d706d' THEN RAISE EXCEPTION 'CORPORATE_SOURCE_DRIFT: bt_cp05_private.prepare_issue_before_agenda(uuid,uuid,bigint,uuid,uuid)';END IF;END$$;
CREATE OR REPLACE FUNCTION bt_cp05_private.prepare_issue_before_agenda(wid uuid,qid uuid,expected bigint,rid uuid,actor uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE existed boolean;r jsonb;s jsonb;b jsonb;BEGIN
 PERFORM bt_cp05_private.authorize(wid,actor,true);
 PERFORM 1 FROM public.quotes WHERE workshop_id=wid AND id=qid FOR UPDATE;
 SELECT EXISTS(SELECT 1 FROM bt_cp05_private.issue_requests WHERE workshop_id=wid AND request_id=rid) INTO existed;
 r:=bt_cp05_private.prepare_issue_branding_legacy(wid,qid,expected,rid,actor);
 IF NOT existed AND EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN
  s:=r->'payload';
  b:=bt_branding_private.capture_header_selected(wid,'quote',rid,jsonb_build_object('name',s->'workshop'->>'name','email',coalesce(s->'workshop'->>'contactEmail',''),'phone',coalesce(s->'workshop'->>'phone',''),'address',coalesce(s->'workshop'->>'address','')));
  s:=jsonb_set(s,'{workshop,branding}',b);
  UPDATE bt_cp05_private.issue_requests SET payload=s,payload_sha256=bt_cp05_private.hash(s) WHERE workshop_id=wid AND request_id=rid;
  r:=r||jsonb_build_object('payload',s,'payload_sha256',bt_cp05_private.hash(s));
 END IF;RETURN r;END$fn$;
DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='bt_com_private.archive_source_branding_capture(uuid,uuid,uuid,uuid,uuid)'::regprocedure) IS DISTINCT FROM 'e105bea646dff3751f3483751402436c' THEN RAISE EXCEPTION 'CORPORATE_SOURCE_DRIFT: bt_com_private.archive_source_branding_capture(uuid,uuid,uuid,uuid,uuid)';END IF;END$$;
CREATE OR REPLACE FUNCTION bt_com_private.archive_source_branding_capture(wid uuid,oid uuid,rid uuid,did uuid,actor uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='pg_catalog' AS $fn$
DECLARE s jsonb;b jsonb;BEGIN
 s:=bt_com_private.archive_source_branding_legacy(wid,oid,rid,did,actor);
 IF s ? 'completed' THEN RETURN s;END IF;
 -- The original source function has already revalidated permissions, plan and complete delivery.
 -- SESSION candidate additionally fences revoked sessions before source/original lookup.
 -- Both resulting documents bind to exactly this one immutable delivery capture.
 b:=bt_branding_private.capture_header_selected(wid,'execution',did);
 IF b IS NOT NULL THEN s:=s||jsonb_build_object('branding',b);END IF;RETURN s;END$fn$;
DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='bt_multipunto_private.capture(uuid,uuid,text)'::regprocedure) IS DISTINCT FROM '0679b8cb875416e5d643264c19ce8d67' THEN RAISE EXCEPTION 'CORPORATE_SOURCE_DRIFT: bt_multipunto_private.capture(uuid,uuid,text)';END IF;END$$;
CREATE OR REPLACE FUNCTION bt_multipunto_private.capture(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r jsonb;s jsonb;b jsonb;p bt_multipunto_private.policy;key text;op uuid;BEGIN IF p_policy_id='MP-V2-5-CORPORATE' THEN RETURN bt_multipunto_private.capture_corporate(w,o,p_policy_id);END IF;
 IF p_policy_id<>'MP-V2-4-BRANDING' THEN RETURN bt_multipunto_private.capture_branding_legacy(w,o,p_policy_id);END IF;
 r:=bt_multipunto_private.capture_branding_legacy(w,o,'MP-V2-3');s:=r->'payload';
 key:=md5('BT-MP-BRANDING-1:'||w::text||':'||o::text||':'||(r->>'sourceHash'));
 op:=(substr(key,1,8)||'-'||substr(key,9,4)||'-4'||substr(key,14,3)||'-8'||substr(key,18,3)||'-'||substr(key,21,12))::uuid;
 b:=bt_branding_private.capture_header(w,'multipunto',op,jsonb_build_object('name',coalesce(s->'profile'->>'commercial_name',s->'workshop'->>'name'),'email',coalesce(s->'profile'->>'contact_email',''),'phone',coalesce(s->'profile'->>'phone',''),'address',coalesce(s->'profile'->>'address','')),false);
 IF b IS NULL THEN RAISE EXCEPTION 'BR_DOCUMENTS_DISABLED' USING ERRCODE='55000';END IF;
 SELECT * INTO p FROM bt_multipunto_private.policy WHERE id=p_policy_id;
 IF p.id IS NULL OR p.definition->>'renderer'<>'BT-MP-HEADER-1' THEN RAISE EXCEPTION 'BR_POLICY_NOT_INSTALLED';END IF;
 s:=s||jsonb_build_object('branding',b,'policyId',p.id,'policy',p.definition,'policyHash',p.sha256);
 RETURN r||jsonb_build_object('payload',s,'canonical',s::text,'snapshotHash',bt_multipunto_private.hash(s::text));END$fn$;
DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='bt_multipunto_private.capture(uuid,uuid)'::regprocedure) IS DISTINCT FROM 'ac7062a1136e3f6f371851febad5e2b5' THEN RAISE EXCEPTION 'CORPORATE_SOURCE_DRIFT: bt_multipunto_private.capture(uuid,uuid)';END IF;END$$;
CREATE OR REPLACE FUNCTION bt_multipunto_private.capture(w uuid,o uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE a jsonb;previous record;candidate jsonb;BEGIN
 a:=bt_multipunto_private.authorize(w);
 FOR previous IN SELECT x.policy_id,x.snapshot_hash,x.source_hash FROM bt_commercial_private.consumption c
 JOIN bt_multipunto_private.credits b ON b.credit_id=c.request_id JOIN bt_multipunto_private.snapshots x ON x.id=b.snapshot_id AND x.workshop_id=w AND x.order_id=o
 WHERE c.workshop_id=w AND c.resource_id=o AND c.capability='multipunto' AND c.actor_id=(a->>'actor')::uuid AND c.session_id=a->>'session' AND c.state IN('reserved','confirmed') AND c.expires_at>clock_timestamp() AND b.authority=a AND a->>'plan'<>'basic'
 ORDER BY c.confirmed_at DESC NULLS LAST,c.reserved_at DESC,c.request_id LOOP
  candidate:=bt_multipunto_private.capture(w,o,previous.policy_id);
  IF candidate->>'snapshotHash'=previous.snapshot_hash AND candidate->>'sourceHash'=previous.source_hash THEN RETURN candidate;END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-5-CORPORATE');END IF;
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-4-BRANDING');END IF;
 RETURN bt_multipunto_private.capture(w,o,'MP-V2-3');END$fn$;
CREATE FUNCTION bt_branding_private.freeze_corporate_mp() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE expected jsonb;e jsonb;c jsonb;BEGIN
 IF NEW.policy_id<>'MP-V2-5-CORPORATE' THEN RETURN NEW;END IF;
 expected:=NEW.payload->'branding';c:=(expected->>'canonical')::jsonb;
 e:=bt_branding_private.capture_header_corporate(NEW.workshop_id,'multipunto',(c->>'operationId')::uuid,c->'profile',true);
 IF e IS DISTINCT FROM expected OR NEW.snapshot_hash<>bt_multipunto_private.hash(NEW.payload::text) OR NEW.canonical<>NEW.payload::text THEN RAISE EXCEPTION 'CORPORATE_SNAPSHOT_INTEGRITY' USING ERRCODE='40001';END IF;RETURN NEW;END$$;
CREATE TRIGGER bt_corporate_freeze_mp BEFORE INSERT ON bt_multipunto_private.snapshots FOR EACH ROW EXECUTE FUNCTION bt_branding_private.freeze_corporate_mp();
CREATE FUNCTION public.bt_corporate_quote_preview(p_workshop_id uuid,p_quote_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE q public.quotes;k text;op uuid;BEGIN
 IF current_setting('role',true)<>'authenticated' OR NOT has_function_privilege('authenticated','public.bt_commercial_status(uuid)','EXECUTE') OR NOT has_function_privilege('authenticated','public.bt_plan04_operations_status(uuid)','EXECUTE') THEN RAISE EXCEPTION 'CORPORATE_GATE_CLOSED' USING ERRCODE='42501';END IF;
 PERFORM bt_branding_private.reader(p_workshop_id);
 SELECT * INTO q FROM public.quotes WHERE workshop_id=p_workshop_id AND id=p_quote_id;
 IF q.id IS NULL THEN RAISE EXCEPTION 'CORPORATE_QUOTE_SCOPE' USING ERRCODE='42501';END IF;
 IF NOT EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN NULL;END IF;
 k:=md5('CORPORATE-QUOTE-PREVIEW:'||p_workshop_id::text||':'||q.id::text||':'||q.version::text);
 op:=(substr(k,1,8)||'-'||substr(k,9,4)||'-4'||substr(k,14,3)||'-8'||substr(k,18,3)||'-'||substr(k,21,12))::uuid;
 RETURN bt_branding_private.capture_header_corporate(p_workshop_id,'quote',op,NULL,false);END$$;
REVOKE ALL ON FUNCTION public.bt_corporate_quote_preview(uuid,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.bt_corporate_quote_preview(uuid,uuid) TO authenticated;
REVOKE ALL ON FUNCTION bt_branding_private.capture_header_corporate(uuid,text,uuid,jsonb,boolean),bt_branding_private.capture_header_selected(uuid,text,uuid,jsonb,boolean),bt_branding_private.freeze_corporate_mp(),bt_multipunto_private.capture_corporate(uuid,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
