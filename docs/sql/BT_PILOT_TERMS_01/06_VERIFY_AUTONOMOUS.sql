-- Read-only catalog check. This file checks installation, not activation.
BEGIN READ ONLY;
DO $$
DECLARE sig text; role_name text; rel text;
BEGIN
 FOREACH rel IN ARRAY ARRAY['auto_releases','auto_enrollments'] LOOP
  IF NOT EXISTS(SELECT FROM pg_class c
    WHERE c.oid=to_regclass('bt_pilot_terms_private.'||rel) AND c.relrowsecurity AND c.relforcerowsecurity)
  THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_RLS'; END IF;
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
   IF has_table_privilege(role_name,'bt_pilot_terms_private.'||rel,'SELECT,INSERT,UPDATE,DELETE')
   THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_TABLE_ACL'; END IF;
  END LOOP;
 END LOOP;
 FOREACH sig IN ARRAY ARRAY['public.bt_pilot_terms_pending_workshops(text,text)',
  'public.bt_pilot_terms_binding_any(text,text,text)'] LOOP
  IF NOT has_function_privilege('service_role',sig,'EXECUTE')
   OR has_function_privilege('anon',sig,'EXECUTE') OR has_function_privilege('authenticated',sig,'EXECUTE')
   OR EXISTS(SELECT FROM pg_proc WHERE oid=to_regprocedure(sig) AND prosecdef)
  THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_BACKEND_ACL'; END IF;
 END LOOP;
 sig:='public.bt_pilot_terms_publish_global_release(text,text,text,text,text,jsonb,text,text,boolean)';
 IF has_function_privilege('anon',sig,'EXECUTE') OR has_function_privilege('service_role',sig,'EXECUTE')
    OR NOT has_function_privilege('authenticated',sig,'EXECUTE')
 THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_CREATOR_ACL'; END IF;
 IF NOT EXISTS(SELECT FROM pg_trigger WHERE tgname='bt_terms_enroll_creation'
   AND tgrelid='bt_platform_private.workshop_creation_requests'::regclass AND tgenabled='O')
 THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_ENROLLMENT'; END IF;
END $$;
ROLLBACK;
SELECT 'TERMS_AUTONOMOUS_CATALOG_PASS';
