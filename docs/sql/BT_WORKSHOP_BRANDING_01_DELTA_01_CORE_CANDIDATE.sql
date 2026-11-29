-- OFFLINE CANDIDATE. Requires dba1e293 branding schema; no hosted execution.
BEGIN;
ALTER TABLE bt_branding_private.control ADD COLUMN documents_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE bt_branding_private.logos DROP CONSTRAINT logos_state_check,
 ADD CONSTRAINT logos_state_check CHECK(state IN('reserved','uploading','verified','confirmed','retired')),
 ADD COLUMN upload_started_at timestamptz;
ALTER TABLE bt_branding_private.document_refs DROP CONSTRAINT document_refs_contract_check,
 ADD CONSTRAINT document_refs_contract_check CHECK(contract IN('BT-BRANDED-DOCUMENT-1','BT-BRANDING-CAPTURE-2')),
 ADD COLUMN snapshot jsonb,ADD COLUMN snapshot_hash text;
CREATE TABLE bt_branding_private.policies(id text PRIMARY KEY,definition jsonb NOT NULL,sha256 text NOT NULL CHECK(sha256~'^[a-f0-9]{64}$'));
ALTER TABLE bt_branding_private.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_branding_private.policies FORCE ROW LEVEL SECURITY;
REVOKE ALL ON bt_branding_private.policies FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION bt_branding_private.manager_for(w uuid,u uuid,s uuid) RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$BEGIN
 IF u IS NULL OR s IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users WHERE id=u AND email_confirmed_at IS NOT NULL AND (banned_until IS NULL OR banned_until<=now()))
 OR NOT EXISTS(SELECT 1 FROM auth.sessions WHERE id=s AND user_id=u AND (not_after IS NULL OR not_after>now()))
 OR NOT EXISTS(SELECT 1 FROM public.workshop_memberships m JOIN public.workshops k ON k.id=m.workshop_id WHERE m.workshop_id=w AND m.user_id=u AND m.status='active' AND m.role IN('owner','admin') AND k.status='active') THEN RAISE EXCEPTION 'BR_PERMISSION' USING ERRCODE='42501';END IF;RETURN u;END$$;
CREATE FUNCTION public.bt_branding_upload_authority(p_workshop_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$DECLARE u uuid:=bt_platform_private.manager(p_workshop_id);BEGIN PERFORM bt_branding_private.gate();RETURN jsonb_build_object('actor',u,'session',auth.jwt()->>'session_id');END$$;
REVOKE ALL ON FUNCTION public.bt_branding_upload_authority(uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.bt_branding_upload_authority(uuid) TO authenticated;
-- No client can reserve bytes directly. It can obtain only its existing authority identity.
REVOKE ALL ON FUNCTION public.bt_branding_reserve(uuid,uuid,bigint,text,integer,integer,integer) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION bt_branding_private.retire_unstarted(w uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE n integer;BEGIN
 INSERT INTO bt_branding_private.heads(workshop_id) VALUES(w) ON CONFLICT DO NOTHING;
 PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;
 WITH changed AS (UPDATE bt_branding_private.logos l SET state='retired'
 WHERE l.workshop_id=w AND l.state='reserved' AND l.expires_at<=clock_timestamp() AND l.upload_started_at IS NULL
 AND NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='bt-workshop-branding' AND name=l.path)
 AND NOT EXISTS(SELECT 1 FROM bt_branding_private.document_refs WHERE workshop_id=w AND logo_id=l.id)
 RETURNING *)
 INSERT INTO bt_branding_private.events(workshop_id,logo_id,actor_id,action) SELECT workshop_id,id,actor_id,'reservation_retired' FROM changed;
 GET DIAGNOSTICS n=ROW_COUNT;RETURN n;END$$;
-- Preserve the exact previous reserve algorithm and add validated backend authority/fencing.
DO $install$DECLARE body text;BEGIN
 SELECT prosrc INTO body FROM pg_proc WHERE oid='public.bt_branding_reserve(uuid,uuid,bigint,text,integer,integer,integer)'::regprocedure;
 IF position('u uuid:=bt_platform_private.manager(p_workshop_id)' in body)=0 OR position('coalesce(sum(size),0)' in body)=0 THEN RAISE EXCEPTION 'BR_RESERVE_BASE_DRIFT';END IF;
 body:=replace(body,'u uuid:=bt_platform_private.manager(p_workshop_id)','u uuid:=bt_branding_private.manager_for(p_workshop_id,p_actor_id,p_session_id)');
 body:=replace(body,'PERFORM bt_branding_private.gate();','PERFORM bt_branding_private.gate();PERFORM bt_branding_private.retire_unstarted(p_workshop_id);');
 body:=replace(body,'auth.jwt()->>''session_id''','p_session_id::text');
 body:=replace(body,'WHERE workshop_id=p_workshop_id)+p_size','WHERE workshop_id=p_workshop_id AND (state<>''retired'' OR EXISTS(SELECT 1 FROM storage.objects o WHERE o.bucket_id=''bt-workshop-branding'' AND o.name=path)))+p_size');
 body:=replace(body,'IF l.state<>''confirmed'' AND l.expires_at<=now()', 'IF l.state=''retired'' OR (l.state<>''confirmed'' AND l.expires_at<=now())');
 EXECUTE 'CREATE FUNCTION public.bt_branding_reserve_validated(p_workshop_id uuid,p_request_id uuid,p_expected_revision bigint,p_hash text,p_size integer,p_width integer,p_height integer,p_actor_id uuid,p_session_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='''' AS '||quote_literal(body);
END$install$;
REVOKE ALL ON FUNCTION public.bt_branding_reserve_validated(uuid,uuid,bigint,text,integer,integer,integer,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.bt_branding_reserve_validated(uuid,uuid,bigint,text,integer,integer,integer,uuid,uuid) TO service_role;
CREATE FUNCTION public.bt_branding_begin_upload(p_workshop_id uuid,p_logo_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE l bt_branding_private.logos;BEGIN
 PERFORM bt_branding_private.gate();
 -- Same head lock as reclamation: an expired unstarted upload can never restart later.
 PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=p_workshop_id FOR UPDATE;
 SELECT * INTO l FROM bt_branding_private.logos WHERE workshop_id=p_workshop_id AND id=p_logo_id FOR UPDATE;
 PERFORM bt_branding_private.manager_for(p_workshop_id,l.actor_id,l.session_id);
 IF l.state IN('verified','confirmed') THEN RETURN;END IF;
 IF l.state NOT IN('reserved','uploading') OR l.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'BR_OPERATION_EXPIRED' USING ERRCODE='55000';END IF;
 UPDATE bt_branding_private.logos SET state='uploading',upload_started_at=coalesce(upload_started_at,clock_timestamp()) WHERE id=l.id;END$$;
REVOKE ALL ON FUNCTION public.bt_branding_begin_upload(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.bt_branding_begin_upload(uuid,uuid) TO service_role;
DO $$DECLARE body text;BEGIN SELECT prosrc INTO body FROM pg_proc WHERE oid='public.bt_branding_attest(uuid,uuid,text)'::regprocedure;
 IF position('state=''reserved''' in body)=0 THEN RAISE EXCEPTION 'BR_ATTEST_BASE_DRIFT';END IF;
 body:=replace(body,'IF l.id IS NULL OR','IF l.state NOT IN(''uploading'',''verified'',''confirmed'') OR l.id IS NULL OR');
 body:=replace(body,'state=''reserved''','state=''uploading''');
 EXECUTE 'CREATE OR REPLACE FUNCTION public.bt_branding_attest(p_workshop_id uuid,p_logo_id uuid,p_hash text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='''' AS '||quote_literal(body);END$$;
-- Explicit operator-only reconciliation of uncertain uploads. NO API grant.
-- Receipt attests external closure + completed drain + catalog reconciliation; never inferred.
CREATE FUNCTION bt_branding_private.reconcile_drained(w uuid,proof_sha256 text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE n integer;BEGIN
 PERFORM 1 FROM bt_branding_private.control WHERE id AND NOT enabled AND NOT documents_enabled FOR UPDATE;
 IF NOT FOUND OR proof_sha256 IS NULL OR proof_sha256!~'^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'BR_DRAIN_REQUIRED';END IF;
 PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;
 IF EXISTS(SELECT 1 FROM bt_branding_private.logos WHERE workshop_id=w AND state='uploading' AND (upload_started_at IS NULL OR upload_started_at>clock_timestamp()-interval '20 minutes')) THEN RAISE EXCEPTION 'BR_DRAIN_REQUIRED';END IF;
 WITH changed AS (UPDATE bt_branding_private.logos l SET state='retired' WHERE l.workshop_id=w AND l.state='uploading'
 AND NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='bt-workshop-branding' AND name=l.path)
 AND NOT EXISTS(SELECT 1 FROM bt_branding_private.document_refs WHERE workshop_id=w AND logo_id=l.id) RETURNING *)
 INSERT INTO bt_branding_private.events(workshop_id,logo_id,actor_id,action) SELECT workshop_id,id,actor_id,'drained_retired:'||proof_sha256 FROM changed;
 GET DIAGNOSTICS n=ROW_COUNT;RETURN n;END$$;
-- Repair the original private capture's absent-head race without changing its legacy contract.
DO $$DECLARE body text;BEGIN SELECT prosrc INTO body FROM pg_proc WHERE oid='bt_branding_private.capture(uuid,text,uuid)'::regprocedure;
 IF position('PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;' in body)=0 THEN RAISE EXCEPTION 'BR_CAPTURE_BASE_DRIFT';END IF;
 body:=replace(body,'PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;', 'INSERT INTO bt_branding_private.heads(workshop_id) VALUES(w) ON CONFLICT DO NOTHING;PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;');
 EXECUTE 'CREATE OR REPLACE FUNCTION bt_branding_private.capture(w uuid,f text,op uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='''' AS '||quote_literal(body);END$$;
CREATE FUNCTION bt_branding_private.capture_header(w uuid,f text,op uuid,source_profile jsonb DEFAULT NULL,persist_capture boolean DEFAULT true) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE d bt_branding_private.document_refs;l bt_branding_private.logos;p jsonb;pol bt_branding_private.policies;s jsonb;BEGIN
 IF persist_capture THEN INSERT INTO bt_branding_private.heads(workshop_id) VALUES(w) ON CONFLICT DO NOTHING;END IF;
 PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;
 SELECT * INTO d FROM bt_branding_private.document_refs WHERE workshop_id=w AND family=f AND operation_id=op;
 IF FOUND THEN
 IF d.contract<>'BT-BRANDING-CAPTURE-2' OR d.snapshot IS NULL THEN RAISE EXCEPTION 'BR_LEGACY_CAPTURE' USING ERRCODE='55000';END IF;
 RETURN jsonb_build_object('canonical',d.snapshot::text,'hash',d.snapshot_hash);END IF;
 IF NOT EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN RETURN NULL;END IF;
 SELECT * INTO pol FROM bt_branding_private.policies WHERE id='BT-BRANDING-HEADER-1';IF NOT FOUND THEN RAISE EXCEPTION 'BR_POLICY_NOT_INSTALLED';END IF;
 SELECT a.* INTO l FROM bt_branding_private.heads h JOIN bt_branding_private.logos a ON a.workshop_id=h.workshop_id AND a.id=h.logo_id AND a.state='confirmed' WHERE h.workshop_id=w;
 IF source_profile IS NULL THEN SELECT jsonb_build_object('name',coalesce(p.commercial_name,k.name),'email',coalesce(p.contact_email,''),'phone',coalesce(p.phone,''),'address',coalesce(p.address,'')) INTO p FROM public.workshops k LEFT JOIN bt_platform_private.workshop_profiles p ON p.workshop_id=k.id WHERE k.id=w;ELSE p:=source_profile;END IF;
 s:=jsonb_build_object('contract','BT-BRANDING-CAPTURE-2','workshopId',w,'family',f,'operationId',op,'profile',p,'logo',CASE WHEN l.id IS NULL THEN null ELSE bt_branding_private.ref(l) END,'policy',pol.definition,'policyCanonical',pol.definition::text,'policyHash',pol.sha256);
 IF persist_capture THEN INSERT INTO bt_branding_private.document_refs(workshop_id,family,operation_id,logo_id,profile,contract,snapshot,snapshot_hash) VALUES(w,f,op,l.id,p,'BT-BRANDING-CAPTURE-2',s,bt_multipunto_private.hash(s::text));END IF;
 RETURN jsonb_build_object('canonical',s::text,'hash',bt_multipunto_private.hash(s::text));END$$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA bt_branding_private FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
