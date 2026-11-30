-- MP-PDF-COMPACT-01. OFFLINE additive candidate. No activation, no old policy UPDATE.
BEGIN;
SET LOCAL lock_timeout='500ms'; SET LOCAL statement_timeout='15s';
DO $$BEGIN
 IF current_user<>'postgres' OR NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-5-CORPORATE' AND sha256='3767de67cdd81936e7212865b84b7665933399a5975902ce3921cadbf211ceb5') THEN RAISE EXCEPTION 'MP_COMPACT_BASE_DRIFT';END IF;
 IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-6-COMPACT') THEN RAISE EXCEPTION 'MP_COMPACT_POLICY_REQUIRED';END IF;
END$$;
CREATE TABLE bt_multipunto_private.compact_rollout(workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),enabled boolean NOT NULL DEFAULT false,record_ready boolean NOT NULL DEFAULT false,recovery_ready boolean NOT NULL DEFAULT false);
ALTER TABLE bt_multipunto_private.compact_rollout ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_multipunto_private.compact_rollout FORCE ROW LEVEL SECURITY;
REVOKE ALL ON bt_multipunto_private.compact_rollout FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION bt_multipunto_private.capture_compact(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r jsonb;s jsonb;b jsonb;p bt_multipunto_private.policy;key text;op uuid;BEGIN
 IF p_policy_id<>'MP-V2-6-COMPACT' THEN RAISE EXCEPTION 'CORPORATE_POLICY_MISMATCH';END IF;
 r:=bt_multipunto_private.capture_branding_legacy(w,o,'MP-V2-3');s:=r->'payload';
 key:=md5('BT-MP-COMPACT-1:'||w::text||':'||o::text||':'||(r->>'sourceHash'));
 op:=(substr(key,1,8)||'-'||substr(key,9,4)||'-4'||substr(key,14,3)||'-8'||substr(key,18,3)||'-'||substr(key,21,12))::uuid;
 b:=bt_branding_private.capture_header_corporate(w,'multipunto',op,jsonb_build_object('name',coalesce(s->'profile'->>'commercial_name',s->'workshop'->>'name'),'email',coalesce(s->'profile'->>'contact_email',''),'phone',coalesce(s->'profile'->>'phone',''),'address',coalesce(s->'profile'->>'address','')),false);
 IF b IS NULL THEN RAISE EXCEPTION 'BR_DOCUMENTS_DISABLED' USING ERRCODE='55000';END IF;
 SELECT * INTO p FROM bt_multipunto_private.policy WHERE id=p_policy_id;
 IF p.id IS NULL OR p.definition->>'renderer'<>'BT-MP-COMPACT-1' THEN RAISE EXCEPTION 'BR_POLICY_NOT_INSTALLED';END IF;
 s:=s||jsonb_build_object('branding',b,'policyId',p.id,'policy',p.definition,'policyHash',p.sha256);
 RETURN r||jsonb_build_object('payload',s,'canonical',s::text,'snapshotHash',bt_multipunto_private.hash(s::text));END$fn$;
DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='bt_multipunto_private.capture(uuid,uuid,text)'::regprocedure) IS DISTINCT FROM 'e10df49c7b152009dd8ab03fa21f559b' THEN RAISE EXCEPTION 'MP_COMPACT_DISPATCH_DRIFT';END IF;END$$;
CREATE OR REPLACE FUNCTION bt_multipunto_private.capture(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE r jsonb;s jsonb;b jsonb;p bt_multipunto_private.policy;key text;op uuid;BEGIN IF p_policy_id='MP-V2-6-COMPACT' THEN RETURN bt_multipunto_private.capture_compact(w,o,p_policy_id);END IF; IF p_policy_id='MP-V2-5-CORPORATE' THEN RETURN bt_multipunto_private.capture_corporate(w,o,p_policy_id);END IF;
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
DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='bt_multipunto_private.capture(uuid,uuid)'::regprocedure) IS DISTINCT FROM '923667650a798e0de00e031d71efe0d0' THEN RAISE EXCEPTION 'MP_COMPACT_DISPATCH_DRIFT';END IF;END$$;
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
 IF current_setting('bt.mp.compact',true)='1' AND EXISTS(SELECT 1 FROM bt_multipunto_private.compact_rollout WHERE workshop_id=w AND enabled AND record_ready AND recovery_ready) AND EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-6-COMPACT');END IF;
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-5-CORPORATE');END IF;
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-4-BRANDING');END IF;
 RETURN bt_multipunto_private.capture(w,o,'MP-V2-3');END$fn$;
CREATE FUNCTION bt_multipunto_private.freeze_compact() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE expected jsonb;e jsonb;c jsonb;BEGIN
 IF NEW.policy_id<>'MP-V2-6-COMPACT' THEN RETURN NEW;END IF;
 expected:=NEW.payload->'branding';c:=(expected->>'canonical')::jsonb;
 e:=bt_branding_private.capture_header_corporate(NEW.workshop_id,'multipunto',(c->>'operationId')::uuid,c->'profile',true);
 IF e IS DISTINCT FROM expected OR NEW.snapshot_hash<>bt_multipunto_private.hash(NEW.payload::text) OR NEW.canonical<>NEW.payload::text THEN RAISE EXCEPTION 'CORPORATE_SNAPSHOT_INTEGRITY' USING ERRCODE='40001';END IF;RETURN NEW;END$fn$;
CREATE TRIGGER mp_compact_freeze BEFORE INSERT ON bt_multipunto_private.snapshots FOR EACH ROW EXECUTE FUNCTION bt_multipunto_private.freeze_compact();
CREATE FUNCTION public.bt_mp_compact_info(p_workshop_id uuid,p_order_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE r jsonb;previous text;BEGIN
 IF current_setting('role',true)<>'authenticated' OR NOT has_function_privilege('authenticated','public.bt_mp_info(uuid,uuid)','EXECUTE') THEN RAISE EXCEPTION 'MP_GATE_CLOSED' USING ERRCODE='42501';END IF;
 previous:=current_setting('bt.mp.compact',true);PERFORM set_config('bt.mp.compact','1',true);r:=public.bt_mp_info(p_workshop_id,p_order_id);PERFORM set_config('bt.mp.compact',coalesce(previous,''),true);RETURN r;END$$;
REVOKE ALL ON FUNCTION public.bt_mp_compact_info(uuid,uuid) FROM PUBLIC,anon,service_role;GRANT EXECUTE ON FUNCTION public.bt_mp_compact_info(uuid,uuid) TO authenticated;
CREATE FUNCTION public.bt_mp_compact_prepare(p_workshop_id uuid,p_order_id uuid,p_request_id uuid,p_kind text,p_source_hash text,p_snapshot_hash text,p_max_additional_units integer,p_partial_ack boolean,p_credit_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE r jsonb;previous text;BEGIN
 IF current_setting('role',true)<>'authenticated' OR NOT has_function_privilege('authenticated','public.bt_mp_prepare(uuid,uuid,uuid,text,text,text,integer,boolean,uuid)','EXECUTE') THEN RAISE EXCEPTION 'MP_GATE_CLOSED' USING ERRCODE='42501';END IF;
 previous:=current_setting('bt.mp.compact',true);PERFORM set_config('bt.mp.compact','1',true);r:=public.bt_mp_prepare(p_workshop_id,p_order_id,p_request_id,p_kind,p_source_hash,p_snapshot_hash,p_max_additional_units,p_partial_ack,p_credit_id);PERFORM set_config('bt.mp.compact',coalesce(previous,''),true);RETURN r;END$$;
REVOKE ALL ON FUNCTION public.bt_mp_compact_prepare(uuid,uuid,uuid,text,text,text,integer,boolean,uuid) FROM PUBLIC,anon,service_role;GRANT EXECUTE ON FUNCTION public.bt_mp_compact_prepare(uuid,uuid,uuid,text,text,text,integer,boolean,uuid) TO authenticated;
CREATE FUNCTION public.bt_mp_compact_renew(p_workshop_id uuid,p_job_id uuid,p_max_additional_units integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE r jsonb;previous text;BEGIN
 IF current_setting('role',true)<>'authenticated' OR NOT has_function_privilege('authenticated','public.bt_mp_renew(uuid,uuid,integer)','EXECUTE') THEN RAISE EXCEPTION 'MP_GATE_CLOSED' USING ERRCODE='42501';END IF;
 previous:=current_setting('bt.mp.compact',true);PERFORM set_config('bt.mp.compact','1',true);r:=public.bt_mp_renew(p_workshop_id,p_job_id,p_max_additional_units);PERFORM set_config('bt.mp.compact',coalesce(previous,''),true);RETURN r;END$$;
REVOKE ALL ON FUNCTION public.bt_mp_compact_renew(uuid,uuid,integer) FROM PUBLIC,anon,service_role;GRANT EXECUTE ON FUNCTION public.bt_mp_compact_renew(uuid,uuid,integer) TO authenticated;
CREATE FUNCTION public.bt_mp_record(p_workshop_id uuid,p_order_id uuid,p_document_id uuid DEFAULT NULL,p_job_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE ref jsonb;s bt_multipunto_private.snapshots;d bt_multipunto_private.documents;j bt_multipunto_private.jobs;BEGIN
 IF current_setting('role',true)<>'authenticated' OR NOT has_function_privilege('authenticated','public.bt_mp_read(uuid,uuid,uuid,uuid)','EXECUTE') THEN RAISE EXCEPTION 'MP_GATE_CLOSED' USING ERRCODE='42501';END IF;
 ref:=public.bt_mp_read(p_workshop_id,p_order_id,p_document_id,p_job_id);
 IF ref->>'kind'='final' THEN SELECT * INTO d FROM bt_multipunto_private.documents WHERE id=p_document_id AND workshop_id=p_workshop_id AND order_id=p_order_id;SELECT * INTO s FROM bt_multipunto_private.snapshots WHERE id=d.snapshot_id;
 ELSE SELECT * INTO j FROM bt_multipunto_private.jobs WHERE id=p_job_id AND workshop_id=p_workshop_id AND order_id=p_order_id;SELECT * INTO s FROM bt_multipunto_private.snapshots WHERE id=j.snapshot_id;END IF;
 IF s.id IS NULL OR s.workshop_id<>p_workshop_id OR s.order_id<>p_order_id OR s.snapshot_hash<>bt_multipunto_private.hash(s.canonical) OR s.canonical<>s.payload::text THEN RAISE EXCEPTION 'MP_INTEGRITY_ERROR';END IF;
 RETURN jsonb_build_object('version',1,'workshopId',s.workshop_id,'orderId',s.order_id,'documentId',d.id,'jobId',j.id,'revision',coalesce(d.revision,j.revision),'documentDate',coalesce(d.document_date,j.created_at),'snapshotId',s.id,'snapshotHash',s.snapshot_hash,'sourceHash',s.source_hash,'historyDigest',s.payload->>'historyDigest','historyCount',s.payload->'historyCount','policyId',s.policy_id,'policyHash',s.payload->>'policyHash','capturedAt',s.captured_at,'items',s.payload->'items','additional',coalesce((SELECT jsonb_agg(jsonb_build_object('category',v->'category','note',v->'note','resolution',v->'resolution')) FROM jsonb_array_elements(s.payload->'additional')v),'[]'::jsonb));END$$;
REVOKE ALL ON FUNCTION public.bt_mp_record(uuid,uuid,uuid,uuid) FROM PUBLIC,anon,service_role;
GRANT EXECUTE ON FUNCTION public.bt_mp_record(uuid,uuid,uuid,uuid) TO authenticated;
REVOKE ALL ON FUNCTION bt_multipunto_private.capture_compact(uuid,uuid,text),bt_multipunto_private.freeze_compact() FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
