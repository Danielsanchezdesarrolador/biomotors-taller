"""Reuse frozen definition extraction from corporate-sql; generate additive OFF candidate only."""
from pathlib import Path
import re,hashlib
R=Path(__file__).resolve().parents[1]
pat=re.compile(r'CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+(?P<name>[\w.]+)\((?P<args>[^)]*)\)(?P<attrs>.*?)\bAS\s+(?P<tag>\$[\w]*\$)(?P<body>.*?)(?P=tag)',re.S)
def body(name,args):
 target=re.compile(pat.pattern.replace(r'(?P<name>[\w.]+)',r'(?P<name>'+re.escape(name)+')'),re.S)
 m=[x for x in target.finditer((R/'docs/sql/BT_WORKSHOP_BRANDING_03_CANDIDATE.sql').read_text())if x['args']==args];assert len(m)==1;return m[0]['body']
q=["""-- MP-PDF-COMPACT-01. OFFLINE additive candidate. No activation, no old policy UPDATE.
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
"""]
mp=body('bt_multipunto_private.capture_corporate','w uuid,o uuid,p_policy_id text').replace('MP-V2-5-CORPORATE','MP-V2-6-COMPACT').replace('BT-MP-CORPORATE-2:','BT-MP-COMPACT-1:').replace("'BT-MP-CORPORATE-2'","'BT-MP-COMPACT-1'")
q.append("CREATE FUNCTION bt_multipunto_private.capture_compact(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$"+mp+'$fn$;')
for args in ['w uuid,o uuid,p_policy_id text','w uuid,o uuid']:
 b=body('bt_multipunto_private.capture',args);signature='bt_multipunto_private.capture('+','.join(a.split()[-1]for a in args.split(','))+')'
 q.append("DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='"+signature+"'::regprocedure) IS DISTINCT FROM '"+hashlib.md5(b.encode()).hexdigest()+"' THEN RAISE EXCEPTION 'MP_COMPACT_DISPATCH_DRIFT';END IF;END$$;")
 if len(args.split(','))==3:new=b.replace('BEGIN',"BEGIN IF p_policy_id='MP-V2-6-COMPACT' THEN RETURN bt_multipunto_private.capture_compact(w,o,p_policy_id);END IF;",1)
 else:new=b.replace(" IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled", " IF current_setting('bt.mp.compact',true)='1' AND EXISTS(SELECT 1 FROM bt_multipunto_private.compact_rollout WHERE workshop_id=w AND enabled AND record_ready AND recovery_ready) AND EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-6-COMPACT');END IF;\n IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled",1)
 assert new!=b
 q.append('CREATE OR REPLACE FUNCTION bt_multipunto_private.capture('+args+") RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$"+new+'$fn$;')
freeze=body('bt_branding_private.freeze_corporate_mp','').replace('MP-V2-5-CORPORATE','MP-V2-6-COMPACT')
q.append("CREATE FUNCTION bt_multipunto_private.freeze_compact() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$"+freeze+'$fn$;')
q.append("CREATE TRIGGER mp_compact_freeze BEFORE INSERT ON bt_multipunto_private.snapshots FOR EACH ROW EXECUTE FUNCTION bt_multipunto_private.freeze_compact();")
for name,args,values in [
 ('info','p_workshop_id uuid,p_order_id uuid','p_workshop_id,p_order_id'),
 ('prepare','p_workshop_id uuid,p_order_id uuid,p_request_id uuid,p_kind text,p_source_hash text,p_snapshot_hash text,p_max_additional_units integer,p_partial_ack boolean,p_credit_id uuid DEFAULT NULL','p_workshop_id,p_order_id,p_request_id,p_kind,p_source_hash,p_snapshot_hash,p_max_additional_units,p_partial_ack,p_credit_id'),
 ('renew','p_workshop_id uuid,p_job_id uuid,p_max_additional_units integer','p_workshop_id,p_job_id,p_max_additional_units')]:
 sig='public.bt_mp_compact_'+name+'('+','.join(a.strip().split()[1]for a in args.split(','))+')'
 original='public.bt_mp_'+name+'('+','.join(a.strip().split()[1]for a in args.split(','))+')'
 q.append("CREATE FUNCTION public.bt_mp_compact_"+name+'('+args+") RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$DECLARE r jsonb;previous text;BEGIN\n IF current_setting('role',true)<>'authenticated' OR NOT has_function_privilege('authenticated','"+original+"','EXECUTE') THEN RAISE EXCEPTION 'MP_GATE_CLOSED' USING ERRCODE='42501';END IF;\n previous:=current_setting('bt.mp.compact',true);PERFORM set_config('bt.mp.compact','1',true);r:=public.bt_mp_"+name+'('+values+");PERFORM set_config('bt.mp.compact',coalesce(previous,''),true);RETURN r;END$$;")
 q.append('REVOKE ALL ON FUNCTION '+sig+' FROM PUBLIC,anon,service_role;GRANT EXECUTE ON FUNCTION '+sig+' TO authenticated;')
q.append("""CREATE FUNCTION public.bt_mp_record(p_workshop_id uuid,p_order_id uuid,p_document_id uuid DEFAULT NULL,p_job_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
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
""")
(R/'docs/sql/MP_PDF_COMPACT_01_CANDIDATE.sql').write_text('\n'.join(q))
