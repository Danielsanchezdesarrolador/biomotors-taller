-- Authenticated, tenant-scoped inbox read. Downgrade stops admission, not access to history.
BEGIN;
CREATE FUNCTION bt_selfreg_private.reader(w uuid) RETURNS uuid LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.manager(w);sid uuid:=(auth.jwt()->>'session_id')::uuid;
BEGIN
 PERFORM 1 FROM auth.users WHERE id=u FOR SHARE;
 PERFORM 1 FROM auth.sessions WHERE id=sid AND user_id=u FOR SHARE;
 PERFORM 1 FROM public.workshops WHERE id=w FOR SHARE;
 PERFORM 1 FROM public.workshop_memberships WHERE workshop_id=w AND user_id=u FOR SHARE;
 IF NOT EXISTS(SELECT 1 FROM auth.users a JOIN auth.sessions s ON s.user_id=a.id JOIN public.workshop_memberships m ON m.user_id=a.id JOIN public.workshops t ON t.id=m.workshop_id
 WHERE a.id=u AND s.id=sid AND m.workshop_id=w AND m.role IN('owner','admin') AND m.status='active' AND t.status='active'
 AND a.email_confirmed_at IS NOT NULL AND (a.banned_until IS NULL OR a.banned_until<=clock_timestamp()) AND (s.not_after IS NULL OR s.not_after>clock_timestamp())) THEN RAISE EXCEPTION 'SELFREG_AUTH_DENIED' USING ERRCODE='42501';END IF;
 RETURN u;
END$$;
CREATE FUNCTION bt_selfreg_private.list(w uuid,before_at timestamptz DEFAULT NULL,before_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_selfreg_private.reader(w);answer jsonb;
BEGIN
 IF (before_at IS NULL)<>(before_id IS NULL) THEN RAISE EXCEPTION 'SELFREG_CURSOR';END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',x.id,'workshopId',x.workshop_id,'version',x.revision,'status',x.status,'payload',x.payload,'corrected',x.corrected,'createdAt',x.created_at,'customerId',x.customer_id,'vehicleId',x.vehicle_id) ORDER BY x.created_at DESC,x.id DESC),'[]'::jsonb)
 INTO answer FROM (SELECT * FROM bt_selfreg_private.inbox WHERE workshop_id=w AND (before_at IS NULL OR (created_at,id)<(before_at,before_id)) ORDER BY created_at DESC,id DESC LIMIT 25) x;
 PERFORM bt_selfreg_private.reader(w);
 RETURN jsonb_build_object('actorId',u,'rows',answer);
END$$;
CREATE FUNCTION public.bt_selfreg_list(w uuid,before_at timestamptz DEFAULT NULL,before_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.list(w,before_at,before_id)$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.reader(uuid),bt_selfreg_private.list(uuid,timestamptz,uuid),public.bt_selfreg_list(uuid,timestamptz,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.list(uuid,timestamptz,uuid),public.bt_selfreg_list(uuid,timestamptz,uuid) TO authenticated;
COMMIT;
