-- Installs the publication RPC. No legal text is published by this migration.
BEGIN;
SET LOCAL lock_timeout='5s';
DO $$
DECLARE entry record;
BEGIN
 FOR entry IN SELECT * FROM (VALUES
  ('bt_selfreg_private.bt_privacy_read(uuid)', 'f3275c9cd0d00ab3c1741026135a941b'),
  ('bt_pilot_terms_private.notice_actor(uuid,text,text,text)', 'd4fe914256ed97672cc8e176f4e72f07'),
  ('bt_selfreg_private.privacy_ready(uuid)', '16e1705f15e4deb11cc2e8e0d015708e'),
  ('bt_selfreg_private.bt_privacy_request(uuid,integer,boolean,text)', '88255732774c834d2f277b87351ac784')
 ) AS pins(signature,body_md5) LOOP
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure(entry.signature)) IS DISTINCT FROM entry.body_md5
  THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_SOURCE_DRIFT: %',entry.signature; END IF;
 END LOOP;
END $$;

CREATE FUNCTION bt_pilot_terms_private.publish_global_release(v text, expected text, p_terms text, p_annex text,
 p_commercial text, hashes jsonb, approval text, notice_template text, p_document_email boolean) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid; previous text;
BEGIN
 actor:=bt_selfreg_private.privacy_creator();
 IF hashes IS DISTINCT FROM jsonb_build_object('terms',bt_pilot_terms_private.sha(p_terms),
     'annex',bt_pilot_terms_private.sha(p_annex),'commercial',bt_pilot_terms_private.sha(p_commercial))
    OR coalesce(btrim(p_terms),'')='' OR coalesce(btrim(p_annex),'')='' OR coalesce(btrim(p_commercial),'')=''
    OR p_document_email IS NULL
    OR (notice_template IS NOT NULL AND NOT EXISTS(SELECT FROM bt_selfreg_private.privacy_templates t
       WHERE t.version=notice_template AND t.approved_at IS NOT NULL))
 THEN RAISE EXCEPTION 'TERMS_GLOBAL_RELEASE_INVALID'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_terms_global_release',0));
 SELECT r.version INTO previous FROM bt_pilot_terms_private.auto_releases r WHERE r.active;
 IF previous=v AND EXISTS(SELECT FROM bt_pilot_terms_private.auto_releases r WHERE r.version=v
    AND (r.terms,r.annex,r.commercial,r.approval_ref,r.privacy_template,r.document_email)
       IS NOT DISTINCT FROM (p_terms,p_annex,p_commercial,approval,notice_template,p_document_email)) THEN RETURN v; END IF;
 IF previous IS DISTINCT FROM expected THEN RAISE EXCEPTION 'TERMS_GLOBAL_RELEASE_CHANGED'; END IF;
 UPDATE bt_pilot_terms_private.auto_releases SET active=false WHERE active;
 INSERT INTO bt_pilot_terms_private.auto_releases(version,terms,annex,commercial,approval_ref,approved_by,channel,privacy_template,document_email,active)
 VALUES(v,p_terms,p_annex,p_commercial,approval,actor,'bt-resend-terms-production',notice_template,p_document_email,true);
 RETURN v;
END $$;
CREATE FUNCTION bt_pilot_terms_private.global_release() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM bt_selfreg_private.privacy_creator();
 RETURN (SELECT version FROM bt_pilot_terms_private.auto_releases WHERE active);
END $$;
CREATE FUNCTION public.bt_pilot_terms_publish_global_release(v text, expected text, terms text, annex text,
 commercial text, hashes jsonb, approval text, notice_template text, document_email boolean) RETURNS text
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.publish_global_release($1,$2,$3,$4,$5,$6,$7,$8,$9)
$$;
CREATE FUNCTION public.bt_pilot_terms_global_release() RETURNS text
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT bt_pilot_terms_private.global_release() $$;
REVOKE ALL ON FUNCTION bt_pilot_terms_private.publish_global_release(text,text,text,text,text,jsonb,text,text,boolean),
 bt_pilot_terms_private.global_release(), public.bt_pilot_terms_global_release(),
 public.bt_pilot_terms_publish_global_release(text,text,text,text,text,jsonb,text,text,boolean)
 FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_pilot_terms_private.publish_global_release(text,text,text,text,text,jsonb,text,text,boolean),
 bt_pilot_terms_private.global_release(), public.bt_pilot_terms_global_release(),
 public.bt_pilot_terms_publish_global_release(text,text,text,text,text,jsonb,text,text,boolean) TO authenticated;

-- Existing per-workshop revocations persist across new notice revisions.
CREATE FUNCTION bt_pilot_terms_private.track_selfreg_revocation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 UPDATE bt_pilot_terms_private.auto_enrollments
 SET selfreg_suspended=NEW.authorized_at IS NULL WHERE workshop_id=NEW.workshop_id;
 RETURN NEW;
END $$;
CREATE TRIGGER bt_terms_selfreg_revocation AFTER UPDATE OF authorized_at ON bt_selfreg_private.privacy_terms
 FOR EACH ROW WHEN ((OLD.authorized_at IS NULL) IS DISTINCT FROM (NEW.authorized_at IS NULL))
 EXECUTE FUNCTION bt_pilot_terms_private.track_selfreg_revocation();
REVOKE ALL ON FUNCTION bt_pilot_terms_private.track_selfreg_revocation() FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION bt_pilot_terms_private.auto_notice(w uuid, expected integer, confirmed boolean, preview_hash text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE readiness text; owner_id uuid; o bt_pilot_terms_private.offers; t bt_selfreg_private.privacy_templates;
 r bt_pilot_terms_private.auto_releases; e bt_pilot_terms_private.auto_enrollments;
 p jsonb; rendered text; rev integer; notice_version text; terms_ref text;
BEGIN
 readiness:=bt_pilot_terms_private.ensure_auto_offer(w);
 IF readiness IS NULL OR readiness='manual_override' THEN RETURN false; END IF;
 IF readiness<>'ready' OR confirmed IS DISTINCT FROM true
 THEN RAISE EXCEPTION 'TERMS_AUTOMATIC_NOTICE_UNAVAILABLE'; END IF;
 owner_id:=bt_pilot_terms_private.member(w);
 SELECT * INTO STRICT e FROM bt_pilot_terms_private.auto_enrollments WHERE workshop_id=w;
 SELECT * INTO STRICT r FROM bt_pilot_terms_private.auto_releases WHERE active AND version=e.release_version;
 SELECT * INTO STRICT o FROM bt_pilot_terms_private.offers WHERE workshop_id=w AND id=e.offer_id;
 SELECT * INTO t FROM bt_selfreg_private.privacy_templates WHERE version=r.privacy_template AND approved_at IS NOT NULL;
 terms_ref:='pilot-terms:'||o.id::text;
 IF t.version IS NULL OR e.selfreg_suspended OR owner_id<>o.representative OR o.profile_revision IS DISTINCT FROM expected
    OR bt_commercial_private.plan(w) NOT IN('plus','full')
    OR bt_pilot_terms_private.notice_actor(w,terms_ref,o.version,o.terms_sha) IS DISTINCT FROM owner_id
 THEN RAISE EXCEPTION 'TERMS_AUTOMATIC_NOTICE_UNAVAILABLE'; END IF;
 p:=bt_selfreg_private.privacy_snapshot(w);
 rendered:=bt_selfreg_private.privacy_render(p,t.clauses);
 IF preview_hash IS DISTINCT FROM bt_selfreg_private.privacy_hash(rendered) OR
   octet_length(jsonb_build_object('name',p->>'name','version','SELFREG-CL-99999999-999','hash',repeat('0',64),'text',rendered)::text)>7900
 THEN RAISE EXCEPTION 'PRIVACY_CONFLICT'; END IF;
 IF EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n WHERE n.workshop_id=w AND n.snapshot=p
    AND n.template_version=t.version AND n.status='approved' AND (n.terms_version,n.terms_sha256)=(o.version,o.terms_sha))
 THEN RETURN true; END IF;
 SELECT coalesce(max(n.revision),0)+1 INTO rev FROM bt_selfreg_private.privacy_notices n WHERE n.workshop_id=w;
 notice_version:='SELFREG-CL-'||to_char(statement_timestamp() AT TIME ZONE 'UTC','YYYYMMDD')||'-'||rev;
 -- The approver is the creator of the centrally approved release. The requesting owner is recorded separately.
 UPDATE bt_selfreg_private.privacy_notices SET status='superseded' WHERE workshop_id=w AND status='approved';
 INSERT INTO bt_selfreg_private.privacy_notices(workshop_id,revision,version,template_version,snapshot,rendered,sha256,status,
   requested_by,approved_at,approved_by,terms_ref,terms_version,terms_sha256)
 VALUES(w,rev,notice_version,t.version,p,rendered,preview_hash,'approved',
   owner_id,statement_timestamp(),r.approved_by,terms_ref,o.version,o.terms_sha);
 INSERT INTO bt_selfreg_private.control(workshop_id,admission_enabled,review_enabled,legal_approved,notice_version)
 VALUES(w,true,true,true,notice_version) ON CONFLICT(workshop_id) DO UPDATE SET notice_version=excluded.notice_version;
 PERFORM bt_pilot_terms_private.sync_notice(w);
 UPDATE bt_selfreg_private.privacy_terms SET authorized_by=r.approved_by,authorized_at=statement_timestamp()
 WHERE workshop_id=w AND revision=rev AND accepted_by=owner_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'TERMS_AUTOMATIC_NOTICE_UNAVAILABLE'; END IF;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION bt_pilot_terms_private.auto_notice(uuid,integer,boolean,text)
 FROM PUBLIC,anon,authenticated,service_role;

CREATE OR REPLACE FUNCTION bt_pilot_terms_private.notice_actor(w uuid, ref text, ver text, digest text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT a.actor
 FROM bt_pilot_terms_private.controls c
 JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(c.workshop_id,c.current_offer)
 JOIN bt_selfreg_private.privacy_profile p ON (p.workshop_id,p.revision)=(o.workshop_id,o.profile_revision)
 JOIN bt_pilot_terms_private.acceptances a ON (a.workshop_id,a.offer_id)=(o.workshop_id,o.id)
 JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id AND d.confirmation_sha=a.confirmation_sha
 WHERE c.workshop_id=w
 AND NOT EXISTS(SELECT FROM bt_pilot_terms_private.auto_enrollments e WHERE e.workshop_id=w AND e.offer_id=o.id
  AND NOT bt_pilot_terms_private.current_auto_offer(w,o.id))
 AND (ref,ver,digest)=('pilot-terms:'||o.id::text,o.version,o.terms_sha)
$$;

CREATE OR REPLACE FUNCTION bt_selfreg_private.bt_privacy_request(w uuid, expected integer, confirmed boolean, preview_hash text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; p jsonb; t record; rev integer; rendered text;
BEGIN
 IF bt_pilot_terms_private.auto_notice(w,expected,confirmed,preview_hash) THEN RETURN public.bt_privacy_read(w); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_selfreg_private.reader(w);
 PERFORM 1 FROM bt_platform_private.workshop_profiles WHERE workshop_id=w FOR SHARE;
 IF confirmed IS DISTINCT FROM true OR (SELECT revision FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w) IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PRIVACY_CONFLICT';END IF;
 p:=bt_selfreg_private.privacy_snapshot(w);
 SELECT version,clauses INTO t FROM bt_selfreg_private.privacy_templates ORDER BY approved_at DESC NULLS LAST,version DESC LIMIT 1;
 IF p IS NULL OR EXISTS(SELECT FROM jsonb_each_text(p-ARRAY['useCommercial','privacyEmail','representative']) WHERE value='') THEN RAISE EXCEPTION 'PRIVACY_FIELDS';END IF;
 rendered:=bt_selfreg_private.privacy_render(p,t.clauses);
 IF preview_hash IS DISTINCT FROM bt_selfreg_private.privacy_hash(rendered) OR
   octet_length(jsonb_build_object('name',p->>'name','version','SELFREG-CL-99999999-999','hash',repeat('0',64),'text',rendered)::text)>7900
 THEN RAISE EXCEPTION 'PRIVACY_CONFLICT';END IF;
 IF EXISTS(SELECT FROM bt_selfreg_private.privacy_notices WHERE workshop_id=w AND snapshot=p AND template_version=t.version AND status IN('pending','approved')) THEN RETURN public.bt_privacy_read(w);END IF;
 SELECT coalesce(max(revision),0)+1 INTO rev FROM bt_selfreg_private.privacy_notices WHERE workshop_id=w;
 INSERT INTO bt_selfreg_private.privacy_notices(workshop_id,revision,version,template_version,snapshot,rendered,sha256,status,requested_by)
 VALUES(w,rev,'SELFREG-CL-'||to_char(statement_timestamp() AT TIME ZONE 'UTC','YYYYMMDD')||'-'||rev,t.version,p,rendered,
 bt_selfreg_private.privacy_hash(rendered),'pending',u);
 RETURN public.bt_privacy_read(w);
END $$;

CREATE OR REPLACE FUNCTION bt_selfreg_private.privacy_ready(w uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n
 JOIN bt_selfreg_private.privacy_templates t ON t.version=n.template_version AND t.approved_at IS NOT NULL
 JOIN bt_selfreg_private.privacy_terms ct USING(workshop_id,revision)
 JOIN bt_selfreg_private.control c ON c.workshop_id=n.workshop_id AND c.notice_version=n.version
 WHERE n.workshop_id=w AND n.status='approved'
 AND NOT EXISTS(SELECT FROM bt_pilot_terms_private.auto_enrollments e
   JOIN bt_pilot_terms_private.controls current_offer ON current_offer.workshop_id=e.workshop_id
   WHERE e.workshop_id=w AND e.offer_id=current_offer.current_offer AND e.selfreg_suspended) AND (ct.terms_ref,ct.terms_version,ct.terms_sha256)=(n.terms_ref,n.terms_version,n.terms_sha256) AND ct.authorized_at IS NOT NULL
 AND n.snapshot=bt_selfreg_private.privacy_snapshot(w)
 AND (NOT EXISTS(SELECT FROM bt_pilot_terms_private.controls WHERE workshop_id=w)
 OR bt_pilot_terms_private.notice_actor(w,n.terms_ref,n.terms_version,n.terms_sha256)=ct.accepted_by))
$$;

CREATE OR REPLACE FUNCTION bt_selfreg_private.bt_privacy_read(w uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE selected_template text; expected_terms_version text; p jsonb; n record; t record; template record; confirmed boolean; eligible boolean; may_review boolean; may_admit boolean;
BEGIN
 PERFORM bt_selfreg_private.reader(w);
 p:=bt_selfreg_private.privacy_snapshot(w);
 SELECT r.privacy_template,o.version INTO selected_template,expected_terms_version
 FROM bt_pilot_terms_private.auto_enrollments e
 JOIN bt_pilot_terms_private.auto_releases r ON r.version=e.release_version AND r.active
 JOIN bt_pilot_terms_private.controls c ON (c.workshop_id,c.current_offer)=(e.workshop_id,e.offer_id)
 JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(c.workshop_id,c.current_offer)
 WHERE e.workshop_id=w;
 IF selected_template IS NOT NULL THEN
  SELECT version,clauses,approved_at INTO template FROM bt_selfreg_private.privacy_templates
   WHERE version=selected_template AND approved_at IS NOT NULL;
 ELSE
  SELECT version,clauses,approved_at INTO template FROM bt_selfreg_private.privacy_templates ORDER BY approved_at DESC NULLS LAST,version DESC LIMIT 1;
 END IF;
 SELECT revision,version,template_version,status,rendered,sha256,approved_at,terms_ref,terms_version,terms_sha256,snapshot INTO n
 FROM bt_selfreg_private.privacy_notices WHERE workshop_id=w ORDER BY revision DESC LIMIT 1;
 SELECT terms_ref,terms_version,terms_sha256,authorized_at INTO t FROM bt_selfreg_private.privacy_terms WHERE workshop_id=w AND revision=n.revision;
 confirmed:=coalesce(p->>'name','')<>'' AND coalesce(p->>'email','')<>'' AND coalesce(p->>'phone','')<>'' AND coalesce(p->>'address','')<>'';
 eligible:=EXISTS(SELECT FROM bt_platform_private.subscriptions s WHERE s.workshop_id=w AND s.state='active'
 AND s.plan IN('plus','full') AND (s.is_lifetime OR s.expires_at IS NULL OR s.expires_at>clock_timestamp()));
 IF eligible THEN
  BEGIN
   PERFORM bt_commercial_private.assert_capability(w,'self_registration');
  EXCEPTION WHEN insufficient_privilege THEN eligible:=false;
  END;
 END IF;
 may_review:=eligible AND EXISTS(SELECT FROM bt_selfreg_private.control c WHERE c.workshop_id=w
 AND c.legal_approved AND c.review_enabled);
 may_admit:=eligible AND bt_selfreg_private.privacy_ready(w) AND EXISTS(SELECT FROM bt_selfreg_private.control c WHERE c.workshop_id=w
 AND c.legal_approved AND c.admission_enabled);
 RETURN jsonb_build_object('workshopId',w,'profile',coalesce(p,public.bt_plan04_profile(w)-'logoPath'-'workshopId'),
 'revision',coalesce((SELECT revision FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w),0),
 'complete',confirmed,'templateApproved',template.approved_at IS NOT NULL,
 'preview',CASE WHEN confirmed THEN bt_selfreg_private.privacy_render(p,template.clauses) END,
 'previewHash',CASE WHEN confirmed THEN bt_selfreg_private.privacy_hash(bt_selfreg_private.privacy_render(p,template.clauses)) END,
 'notice',CASE WHEN coalesce(n.snapshot=p,false) AND (n.status='approved' OR n.template_version=template.version)
   AND (expected_terms_version IS NULL OR (n.terms_version,n.template_version)=(expected_terms_version,selected_template)) THEN to_jsonb(n)-'snapshot' END,
 'history',coalesce((SELECT jsonb_agg(jsonb_build_object('version',h.version,'status',h.status,'sha256',h.sha256,
 'approvedAt',h.approved_at) ORDER BY h.revision DESC) FROM bt_selfreg_private.privacy_notices h WHERE h.workshop_id=w),'[]'),
 'termsAccepted',coalesce(n.snapshot=p AND (expected_terms_version IS NULL OR n.terms_version=expected_terms_version) AND (t.terms_ref,t.terms_version,t.terms_sha256)=(n.terms_ref,n.terms_version,n.terms_sha256),false),
 'technicalAuthorized',coalesce(n.snapshot=p AND (expected_terms_version IS NULL OR n.terms_version=expected_terms_version) AND t.authorized_at IS NOT NULL,false),
 'eligible',eligible,'operations',jsonb_build_object('canRead',true,'canReview',may_review,'canRevoke',eligible,
 'canIssue',may_admit,'canAdmit',may_admit));
END $$;

COMMIT;
