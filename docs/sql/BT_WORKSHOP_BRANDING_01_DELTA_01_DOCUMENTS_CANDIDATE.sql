-- Separate, incremental document dispatch. Existing policy rows, GATE4 and paid ledger untouched.
BEGIN;
DO $copy$DECLARE def text;BEGIN
 IF to_regprocedure('bt_cp05_private.prepare_issue_branding_legacy(uuid,uuid,bigint,uuid,uuid)') IS NOT NULL THEN RAISE EXCEPTION 'BR_ALREADY_INSTALLED';END IF;
 SELECT pg_get_functiondef('bt_cp05_private.prepare_issue_before_agenda(uuid,uuid,bigint,uuid,uuid)'::regprocedure) INTO def;
 EXECUTE replace(def,'FUNCTION bt_cp05_private.prepare_issue_before_agenda(', 'FUNCTION bt_cp05_private.prepare_issue_branding_legacy(');
 SELECT pg_get_functiondef('bt_com_private.archive_source(uuid,uuid,uuid,uuid,uuid)'::regprocedure) INTO def;
 EXECUTE replace(def,'FUNCTION bt_com_private.archive_source(', 'FUNCTION bt_com_private.archive_source_branding_legacy(');
 SELECT pg_get_functiondef('bt_multipunto_private.capture(uuid,uuid,text)'::regprocedure) INTO def;
 EXECUTE replace(def,'FUNCTION bt_multipunto_private.capture(', 'FUNCTION bt_multipunto_private.capture_branding_legacy(');
 SELECT pg_get_functiondef('bt_multipunto_private.capture(uuid,uuid)'::regprocedure) INTO def;
 EXECUTE replace(def,'FUNCTION bt_multipunto_private.capture(', 'FUNCTION bt_multipunto_private.capture_branding_legacy(');
END$copy$;
REVOKE ALL ON FUNCTION bt_cp05_private.prepare_issue_branding_legacy(uuid,uuid,bigint,uuid,uuid),bt_com_private.archive_source_branding_legacy(uuid,uuid,uuid,uuid,uuid),bt_multipunto_private.capture_branding_legacy(uuid,uuid,text),bt_multipunto_private.capture_branding_legacy(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION bt_cp05_private.prepare_issue_before_agenda(wid uuid,qid uuid,expected bigint,rid uuid,actor uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE existed boolean;r jsonb;s jsonb;b jsonb;BEGIN
 PERFORM bt_cp05_private.authorize(wid,actor,true);
 PERFORM 1 FROM public.quotes WHERE workshop_id=wid AND id=qid FOR UPDATE;
 SELECT EXISTS(SELECT 1 FROM bt_cp05_private.issue_requests WHERE workshop_id=wid AND request_id=rid) INTO existed;
 r:=bt_cp05_private.prepare_issue_branding_legacy(wid,qid,expected,rid,actor);
 IF NOT existed AND EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN
  s:=r->'payload';
  b:=bt_branding_private.capture_header(wid,'quote',rid,jsonb_build_object('name',s->'workshop'->>'name','email',coalesce(s->'workshop'->>'contactEmail',''),'phone',coalesce(s->'workshop'->>'phone',''),'address',coalesce(s->'workshop'->>'address','')));
  s:=jsonb_set(s,'{workshop,branding}',b);
  UPDATE bt_cp05_private.issue_requests SET payload=s,payload_sha256=bt_cp05_private.hash(s) WHERE workshop_id=wid AND request_id=rid;
  r:=r||jsonb_build_object('payload',s,'payload_sha256',bt_cp05_private.hash(s));
 END IF;RETURN r;END$$;
CREATE OR REPLACE FUNCTION bt_com_private.archive_source(wid uuid,oid uuid,rid uuid,did uuid,actor uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='pg_catalog' AS $$
DECLARE s jsonb;b jsonb;BEGIN
 s:=bt_com_private.archive_source_branding_legacy(wid,oid,rid,did,actor);
 IF s ? 'completed' THEN RETURN s;END IF;
 -- The original source function has already revalidated permissions, plan and complete delivery.
 -- SESSION candidate additionally fences revoked sessions before source/original lookup.
 -- Both resulting documents bind to exactly this one immutable delivery capture.
 b:=bt_branding_private.capture_header(wid,'execution',did);
 IF b IS NOT NULL THEN s:=s||jsonb_build_object('branding',b);END IF;RETURN s;END$$;
CREATE OR REPLACE FUNCTION bt_multipunto_private.capture(w uuid,o uuid,p_policy_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r jsonb;s jsonb;b jsonb;p bt_multipunto_private.policy;key text;op uuid;BEGIN
 IF p_policy_id<>'MP-V2-4-BRANDING' THEN RETURN bt_multipunto_private.capture_branding_legacy(w,o,p_policy_id);END IF;
 r:=bt_multipunto_private.capture_branding_legacy(w,o,'MP-V2-3');s:=r->'payload';
 key:=md5('BT-MP-BRANDING-1:'||w::text||':'||o::text||':'||(r->>'sourceHash'));
 op:=(substr(key,1,8)||'-'||substr(key,9,4)||'-4'||substr(key,14,3)||'-8'||substr(key,18,3)||'-'||substr(key,21,12))::uuid;
 b:=bt_branding_private.capture_header(w,'multipunto',op,jsonb_build_object('name',coalesce(s->'profile'->>'commercial_name',s->'workshop'->>'name'),'email',coalesce(s->'profile'->>'contact_email',''),'phone',coalesce(s->'profile'->>'phone',''),'address',coalesce(s->'profile'->>'address','')),false);
 IF b IS NULL THEN RAISE EXCEPTION 'BR_DOCUMENTS_DISABLED' USING ERRCODE='55000';END IF;
 SELECT * INTO p FROM bt_multipunto_private.policy WHERE id=p_policy_id;
 IF p.id IS NULL OR p.definition->>'renderer'<>'BT-MP-HEADER-1' THEN RAISE EXCEPTION 'BR_POLICY_NOT_INSTALLED';END IF;
 s:=s||jsonb_build_object('branding',b,'policyId',p.id,'policy',p.definition,'policyHash',p.sha256);
 RETURN r||jsonb_build_object('payload',s,'canonical',s::text,'snapshotHash',bt_multipunto_private.hash(s::text));END$$;
CREATE OR REPLACE FUNCTION bt_multipunto_private.capture(w uuid,o uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE a jsonb;previous record;candidate jsonb;BEGIN
 a:=bt_multipunto_private.authorize(w);
 FOR previous IN SELECT x.policy_id,x.snapshot_hash,x.source_hash FROM bt_commercial_private.consumption c
 JOIN bt_multipunto_private.credits b ON b.credit_id=c.request_id JOIN bt_multipunto_private.snapshots x ON x.id=b.snapshot_id AND x.workshop_id=w AND x.order_id=o
 WHERE c.workshop_id=w AND c.resource_id=o AND c.capability='multipunto' AND c.actor_id=(a->>'actor')::uuid AND c.session_id=a->>'session' AND c.state IN('reserved','confirmed') AND c.expires_at>clock_timestamp() AND b.authority=a AND a->>'plan'<>'basic'
 ORDER BY c.confirmed_at DESC NULLS LAST,c.reserved_at DESC,c.request_id LOOP
  candidate:=bt_multipunto_private.capture(w,o,previous.policy_id);
  IF candidate->>'snapshotHash'=previous.snapshot_hash AND candidate->>'sourceHash'=previous.source_hash THEN RETURN candidate;END IF;
 END LOOP;
 IF EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready AND documents_enabled) THEN RETURN bt_multipunto_private.capture(w,o,'MP-V2-4-BRANDING');END IF;
 RETURN bt_multipunto_private.capture(w,o,'MP-V2-3');END$$;
CREATE FUNCTION bt_branding_private.freeze_mp_capture() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE expected jsonb;e jsonb;c jsonb;BEGIN
 IF NEW.policy_id<>'MP-V2-4-BRANDING' THEN RETURN NEW;END IF;
 expected:=NEW.payload->'branding';c:=(expected->>'canonical')::jsonb;
 e:=bt_branding_private.capture_header(NEW.workshop_id,'multipunto',(c->>'operationId')::uuid,c->'profile',true);
 IF e IS DISTINCT FROM expected THEN RAISE EXCEPTION 'MP_SOURCE_CHANGED' USING ERRCODE='40001';END IF;
 IF NEW.snapshot_hash<>bt_multipunto_private.hash(NEW.payload::text) OR NEW.canonical<>NEW.payload::text THEN RAISE EXCEPTION 'BR_SNAPSHOT_INTEGRITY';END IF;RETURN NEW;END$$;
CREATE TRIGGER bt_branding_freeze_mp BEFORE INSERT ON bt_multipunto_private.snapshots FOR EACH ROW EXECUTE FUNCTION bt_branding_private.freeze_mp_capture();
REVOKE ALL ON FUNCTION bt_branding_private.freeze_mp_capture() FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
