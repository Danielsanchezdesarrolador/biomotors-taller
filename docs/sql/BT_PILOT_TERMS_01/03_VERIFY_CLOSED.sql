-- Postinstall catalog check; read-only. Never enables the channel.
BEGIN READ ONLY;
DO $check$
DECLARE api regprocedure;
BEGIN
 IF (SELECT count(*) FROM pg_class WHERE relnamespace='bt_pilot_terms_private'::regnamespace
  AND relkind='r' AND relrowsecurity)<>7 THEN RAISE EXCEPTION 'TERMS_RLS_MISMATCH'; END IF;
 IF EXISTS(SELECT FROM bt_pilot_terms_private.dispatch_channels WHERE enabled) THEN
   RAISE EXCEPTION 'TERMS_CHANNEL_NOT_CLOSED';
 END IF;
 IF has_function_privilege('authenticated','public.bt_pilot_terms_record_delivery(uuid,uuid,text,text)','EXECUTE')
 OR has_function_privilege('service_role','public.bt_pilot_terms_record_delivery(uuid,uuid,text,text)','EXECUTE')
 OR has_function_privilege('anon','public.bt_pilot_terms_record_delivery(uuid,uuid,text,text)','EXECUTE')
 THEN RAISE EXCEPTION 'TERMS_MANUAL_REMITTANCE_EXPOSED'; END IF;
 FOREACH api IN ARRAY ARRAY[
  'public.bt_pilot_terms_claim_remittance(uuid,text)',
  'public.bt_pilot_terms_claim_remittance_scoped(uuid,text,text)',
  'public.bt_pilot_terms_bind_remittance(uuid,uuid,uuid,text,text,text)',
  'public.bt_pilot_terms_apply_remittance_event(uuid,uuid,text,text,text,text,text,text)',
  'public.bt_pilot_terms_remittance_binding(text,text)',
  'public.bt_pilot_terms_uncertain_remittances(uuid,text)']::regprocedure[] LOOP
  IF has_function_privilege('anon',api,'EXECUTE') OR has_function_privilege('authenticated',api,'EXECUTE')
  OR NOT has_function_privilege('service_role',api,'EXECUTE')
  OR (SELECT prosecdef FROM pg_proc WHERE oid=api)
  THEN RAISE EXCEPTION 'TERMS_WORKER_PORT_ACL_MISMATCH'; END IF;
 END LOOP;
END $check$;
SELECT 'PILOT_TERMS_CLOSED' AS result;
ROLLBACK;
