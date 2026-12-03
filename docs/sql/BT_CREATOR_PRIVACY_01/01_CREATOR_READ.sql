-- BT-CREATOR-PRIVACY-01. Candidate: read-only administrative projection.
-- Execute only after separate integration/installation authorization.
BEGIN;
CREATE FUNCTION bt_selfreg_private.bt_creator_privacy_read(w uuid, page_offset integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM bt_selfreg_private.privacy_creator();
 IF page_offset IS NULL OR page_offset NOT BETWEEN 0 AND 1000000
 THEN RAISE EXCEPTION 'PRIVACY_PAGE' USING ERRCODE='22023'; END IF;
 WITH latest AS (
   SELECT DISTINCT ON (n.workshop_id) n.workshop_id,n.revision,n.status,n.snapshot,n.version
   FROM bt_selfreg_private.privacy_notices n
   ORDER BY n.workshop_id,n.revision DESC
 ), selected AS (
   SELECT n.*, t.approved_at IS NOT NULL AS template_ok,
     coalesce(n.snapshot=bt_selfreg_private.privacy_snapshot(n.workshop_id),false) AS current_profile,
     l.revision=n.revision AS latest_revision,
     ct.accepted_at,ct.authorized_at,
     coalesce(c.admission_enabled AND c.legal_approved AND c.notice_version=n.version,false) AS admission_configured
   FROM bt_selfreg_private.privacy_notices n
   JOIN latest l USING(workshop_id)
   JOIN bt_selfreg_private.privacy_templates t ON t.version=n.template_version
   LEFT JOIN bt_selfreg_private.privacy_terms ct ON ct.workshop_id=n.workshop_id AND ct.revision=n.revision
   LEFT JOIN bt_selfreg_private.control c ON c.workshop_id=n.workshop_id
   WHERE (w IS NULL AND n.revision=l.revision) OR n.workshop_id=w
   ORDER BY n.requested_at DESC,n.workshop_id,n.revision DESC
   LIMIT 26 OFFSET page_offset
 ), numbered AS (
   SELECT s.*,row_number() OVER(ORDER BY requested_at DESC,workshop_id,revision DESC) AS rn FROM selected s
 )
 SELECT jsonb_build_object(
   'template',(SELECT jsonb_build_object('version',t.version,'approved',t.approved_at IS NOT NULL,'approvedAt',t.approved_at,'clauses',CASE WHEN t.approved_at IS NOT NULL THEN t.clauses END)
     FROM bt_selfreg_private.privacy_templates t ORDER BY t.approved_at DESC NULLS LAST,t.version DESC LIMIT 1),
   'pending',(SELECT count(*) FROM latest WHERE status='pending'),
   'approved',(SELECT count(*) FROM latest WHERE status='approved'),
   'authorized',(SELECT count(*) FROM bt_selfreg_private.privacy_terms ct JOIN bt_selfreg_private.privacy_notices n USING(workshop_id,revision)
      WHERE ct.authorized_at IS NOT NULL AND n.status='approved' AND n.snapshot=bt_selfreg_private.privacy_snapshot(n.workshop_id)),
   'hasMore',(SELECT count(*)>25 FROM numbered),
   'rows',coalesce((SELECT jsonb_agg(jsonb_build_object(
     'workshopId',s.workshop_id,'name',s.snapshot->>'name','revision',s.revision,'version',s.version,
     'templateVersion',s.template_version,'templateApproved',s.template_ok,'status',s.status,
     'sha256',s.sha256,'requestedAt',s.requested_at,'approvedAt',s.approved_at,
     'currentProfile',s.current_profile,'latest',s.latest_revision,
     'termsAccepted',s.accepted_at IS NOT NULL,'technicalAuthorized',s.authorized_at IS NOT NULL,
     'admissionConfigured',s.admission_configured,
     'rendered',CASE WHEN w IS NOT NULL THEN s.rendered END,
     'termsRef',CASE WHEN w IS NOT NULL THEN s.terms_ref END,
     'termsVersion',CASE WHEN w IS NOT NULL THEN s.terms_version END,
     'termsSha256',CASE WHEN w IS NOT NULL THEN s.terms_sha256 END
   ) ORDER BY s.rn) FROM numbered s WHERE rn<=25),'[]'::jsonb)
 ) INTO result;
 PERFORM bt_selfreg_private.privacy_creator();
 RETURN result;
END $$;
CREATE FUNCTION public.bt_creator_privacy_read(w uuid DEFAULT NULL, page_offset integer DEFAULT 0)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_selfreg_private.bt_creator_privacy_read($1,$2)
$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.bt_creator_privacy_read(uuid,integer),
 public.bt_creator_privacy_read(uuid,integer) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.bt_creator_privacy_read(uuid,integer),
 public.bt_creator_privacy_read(uuid,integer) TO authenticated;
COMMIT;
