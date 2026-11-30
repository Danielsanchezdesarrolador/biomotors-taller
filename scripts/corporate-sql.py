"""Generate the explicit incremental candidate from frozen installed definitions only."""
from pathlib import Path
import re,hashlib
R=Path(__file__).resolve().parents[1]
pat=re.compile(r'CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+(?P<name>[\w.]+)\((?P<args>[^)]*)\)(?P<attrs>.*?)\bAS\s+(?P<tag>\$[\w]*\$)(?P<body>.*?)(?P=tag)',re.S)
def body(file,name,args=None):
 target=re.compile(pat.pattern.replace(r'(?P<name>[\w.]+)',r'(?P<name>'+re.escape(name)+')'),re.S)
 matches=[m for m in target.finditer((R/file).read_text()) if args is None or m['args']==args]
 assert len(matches)==1,(name,len(matches));return matches[0]['body']
core='docs/sql/BT_WORKSHOP_BRANDING_01_DELTA_01_CORE_CANDIDATE.sql';docs='docs/sql/BT_WORKSHOP_BRANDING_01_DELTA_01_DOCUMENTS_CANDIDATE.sql'
header=body(core,'bt_branding_private.capture_header').replace("WHERE id AND enabled AND recovery_ready AND documents_enabled)","WHERE id AND enabled AND recovery_ready AND documents_enabled AND corporate_enabled)").replace("id='BT-BRANDING-HEADER-1'","id='BT-BRANDING-CORPORATE-2'")
mp=body(docs,'bt_multipunto_private.capture','w uuid,o uuid,p_policy_id text').replace("p_policy_id<>'MP-V2-4-BRANDING'","p_policy_id<>'MP-V2-5-CORPORATE'").replace("'BT-MP-BRANDING-1:'","'BT-MP-CORPORATE-2:'").replace('bt_branding_private.capture_header(', 'bt_branding_private.capture_header_corporate(').replace("'BT-MP-HEADER-1'","'BT-MP-CORPORATE-2'")
# The wrapper is only called for the new policy; never route another policy here.
mp=mp.replace("RETURN bt_multipunto_private.capture_branding_legacy(w,o,p_policy_id);", "RAISE EXCEPTION 'CORPORATE_POLICY_MISMATCH';")
functions=[('bt_cp05_private.prepare_issue_before_agenda','wid uuid,qid uuid,expected bigint,rid uuid,actor uuid',body(docs,'bt_cp05_private.prepare_issue_before_agenda')),
 ('bt_com_private.archive_source_branding_capture','wid uuid,oid uuid,rid uuid,did uuid,actor uuid',body(docs,'bt_com_private.archive_source')),
 ('bt_multipunto_private.capture','w uuid,o uuid,p_policy_id text',body(docs,'bt_multipunto_private.capture','w uuid,o uuid,p_policy_id text')),
 ('bt_multipunto_private.capture','w uuid,o uuid',body(docs,'bt_multipunto_private.capture','w uuid,o uuid'))]
q=["-- BT-WORKSHOP-BRANDING-03, OFFLINE CANDIDATE. Requires reviewed registry and closed documentary barrier.\nBEGIN;\nDO $$DECLARE sig text;BEGIN\n IF current_user<>'postgres' THEN RAISE EXCEPTION 'CORPORATE_OPERATOR_REQUIRED';END IF;\n FOREACH sig IN ARRAY ARRAY['public.bt_plan04_operations_status(uuid)','public.bt_final_archive_document(uuid,uuid)','public.bt_final_archive_source(uuid,uuid,uuid,uuid)','public.bt_commercial_status(uuid)'] LOOP\n IF has_function_privilege('authenticated',sig,'EXECUTE') OR has_function_privilege('anon',sig,'EXECUTE') OR has_function_privilege('service_role',sig,'EXECUTE') THEN RAISE EXCEPTION 'CORPORATE_EXTERNAL_BARRIER_REQUIRED';END IF;END LOOP;\n IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-5-CORPORATE') THEN RAISE EXCEPTION 'CORPORATE_REGISTRY_REQUIRED';END IF;\nEND$$;\nALTER TABLE bt_branding_private.control ADD COLUMN corporate_enabled boolean NOT NULL DEFAULT false;\n"]
q.append("CREATE FUNCTION bt_branding_private.capture_header_corporate(w uuid,f text,op uuid,source_profile jsonb DEFAULT NULL,persist_capture boolean DEFAULT true) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$"+header+'$fn$;')
q.append("""CREATE FUNCTION bt_branding_private.capture_header_selected(w uuid,f text,op uuid,source_profile jsonb DEFAULT NULL,persist_capture boolean DEFAULT true) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$BEGIN
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_branding_private.capture_header_corporate(w,f,op,source_profile,persist_capture);END IF;
 RETURN bt_branding_private.capture_header(w,f,op,source_profile,persist_capture);END$$;""")
q.append("CREATE FUNCTION bt_multipunto_private.capture_corporate(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$"+mp+'$fn$;')
for name,args,b in functions:
 signature=name+'('+','.join(x.strip().split()[-1]for x in args.split(','))+')';h=hashlib.md5(b.encode()).hexdigest()
 q.append("DO $$BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE oid='"+signature+"'::regprocedure) IS DISTINCT FROM '"+h+"' THEN RAISE EXCEPTION 'CORPORATE_SOURCE_DRIFT: "+signature+"';END IF;END$$;")
 if name in ['bt_cp05_private.prepare_issue_before_agenda','bt_com_private.archive_source_branding_capture']:new=b.replace('bt_branding_private.capture_header(','bt_branding_private.capture_header_selected(')
 elif len(args.split(','))==3:new=b.replace('BEGIN',"BEGIN IF p_policy_id='MP-V2-5-CORPORATE' THEN RETURN bt_multipunto_private.capture_corporate(w,o,p_policy_id);END IF;",1)
 else:new=b.replace(" IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN RETURN", " IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND corporate_enabled AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-5-CORPORATE');END IF;\n IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN RETURN")
 assert new!=b,name
 path="'pg_catalog'"if name.startswith('bt_com_private')else"''"
 q.append('CREATE OR REPLACE FUNCTION '+name+'('+args+") RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path="+path+' AS $fn$'+new+'$fn$;')
q.append("""CREATE FUNCTION bt_branding_private.freeze_corporate_mp() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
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
""")
(R/'docs/sql/BT_WORKSHOP_BRANDING_03_CANDIDATE.sql').write_text('\n'.join(q))
