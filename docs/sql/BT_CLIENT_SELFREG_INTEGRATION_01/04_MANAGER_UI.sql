-- Incremental owner/admin read operations for the official CP03 panel.
BEGIN;
SET LOCAL lock_timeout='2s';
CREATE FUNCTION bt_selfreg_private.dashboard(w uuid, submission uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=bt_selfreg_private.reader(w); p jsonb; links jsonb; matches jsonb;
BEGIN
 IF submission IS NULL THEN
  SELECT coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) INTO links FROM (
   SELECT id, expires_at, revoked_at, uses, max_uses
   FROM bt_selfreg_private.links WHERE workshop_id=w ORDER BY created_at DESC,id DESC LIMIT 50
  ) l;
 ELSE
  SELECT payload INTO p FROM bt_selfreg_private.inbox
   WHERE id=submission AND workshop_id=w AND status='pending';
  IF p IS NULL THEN RAISE EXCEPTION 'SELFREG_DENIED' USING ERRCODE='42501';END IF;
  SELECT jsonb_build_object(
   'customers',coalesce((SELECT jsonb_agg(to_jsonb(c)) FROM (
     SELECT c.id,c.full_name,c.archived_at FROM public.customers c
     WHERE c.workshop_id=w AND (c.email=p->>'email' OR c.mobile_e164=p->>'phone' OR EXISTS(
       SELECT 1 FROM bt_selfreg_private.customer_identity i WHERE i.workshop_id=w AND i.customer_id=c.id AND i.rut_key=p->>'rut'
     ) OR EXISTS (SELECT 1 FROM public.vehicles v WHERE v.workshop_id=w AND v.customer_id=c.id AND v.plate_key=p->>'plate'))
     ORDER BY c.id LIMIT 25
   ) c),'[]'::jsonb),
   'vehicles',coalesce((SELECT jsonb_agg(to_jsonb(v)) FROM (
     SELECT id,customer_id,plate,archived_at FROM public.vehicles WHERE workshop_id=w AND plate_key=p->>'plate'
     ORDER BY id LIMIT 25
   ) v),'[]'::jsonb)
  ) INTO matches;
 END IF;
 IF bt_selfreg_private.reader(w) IS DISTINCT FROM actor THEN RAISE EXCEPTION 'SELFREG_DENIED' USING ERRCODE='42501';END IF;
 RETURN jsonb_build_object('actorId',actor,'links',links,'matches',matches);
END$$;
CREATE FUNCTION public.bt_selfreg_dashboard(w uuid, submission uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_selfreg_private.dashboard(w,submission)
$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.dashboard(uuid,uuid),public.bt_selfreg_dashboard(uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.dashboard(uuid,uuid),public.bt_selfreg_dashboard(uuid,uuid) TO authenticated;
COMMIT;
