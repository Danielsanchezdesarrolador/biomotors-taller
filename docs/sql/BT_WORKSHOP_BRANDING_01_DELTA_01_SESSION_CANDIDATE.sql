-- CANDIDATE ONLY. Live-session fence around documentary source/original lookup.
-- Public GATE4 definitions/ACL, Basic historical reads, commercial authority and service commit unchanged.
BEGIN;
DO $copy$DECLARE def text;BEGIN
 IF to_regprocedure('bt_com_private.archive_document_branding_legacy(uuid,uuid,uuid)') IS NOT NULL THEN RAISE EXCEPTION 'BR_SESSION_ALREADY_INSTALLED';END IF;
 SELECT pg_get_functiondef('bt_com_private.archive_document(uuid,uuid,uuid)'::regprocedure) INTO def;
 EXECUTE replace(def,'FUNCTION bt_com_private.archive_document(', 'FUNCTION bt_com_private.archive_document_branding_legacy(');
 SELECT pg_get_functiondef('bt_com_private.archive_source(uuid,uuid,uuid,uuid,uuid)'::regprocedure) INTO def;
 IF position('capture_header' in def)=0 THEN RAISE EXCEPTION 'BR_DOCUMENTS_BASE_REQUIRED';END IF;
 EXECUTE replace(def,'FUNCTION bt_com_private.archive_source(', 'FUNCTION bt_com_private.archive_source_branding_capture(');
END$copy$;
REVOKE ALL ON FUNCTION bt_com_private.archive_document_branding_legacy(uuid,uuid,uuid),bt_com_private.archive_source_branding_capture(uuid,uuid,uuid,uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION bt_com_private.archive_document(wid uuid,rid uuid,actor uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='pg_catalog' AS $$BEGIN
 IF current_setting('role',true)<>'service_role' THEN
  PERFORM bt_branding_private.manager_for(wid,actor,(auth.jwt()->>'session_id')::uuid);
 END IF;
 RETURN bt_com_private.archive_document_branding_legacy(wid,rid,actor);END$$;
CREATE OR REPLACE FUNCTION bt_com_private.archive_source(wid uuid,oid uuid,rid uuid,did uuid,actor uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='pg_catalog' AS $$BEGIN
 IF current_setting('role',true)<>'service_role' THEN
  PERFORM bt_branding_private.manager_for(wid,actor,(auth.jwt()->>'session_id')::uuid);
 END IF;
 RETURN bt_com_private.archive_source_branding_capture(wid,oid,rid,did,actor);END$$;
COMMIT;
