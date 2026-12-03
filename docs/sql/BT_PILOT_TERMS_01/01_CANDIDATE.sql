-- Candidate. Requires the reviewed Workshop & Creator Privacy contracts.
BEGIN;
SET LOCAL lock_timeout='5s';
CREATE SCHEMA bt_pilot_terms_private;
REVOKE ALL ON SCHEMA bt_pilot_terms_private FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA bt_pilot_terms_private TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA bt_pilot_terms_private REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
CREATE FUNCTION bt_pilot_terms_private.sha(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT SET search_path='' AS $$
 SELECT encode(sha256(convert_to(value,'UTF8')),'hex')
$$;
CREATE TABLE bt_pilot_terms_private.offers (
 workshop_id uuid NOT NULL REFERENCES public.workshops(id),
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 version text NOT NULL CHECK(version ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$'),
 representative uuid NOT NULL,
 profile_revision integer NOT NULL CHECK(profile_revision>0),
 terms text NOT NULL, annex text NOT NULL, purchase_order text NOT NULL,
 terms_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(terms)) STORED,
 annex_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(annex)) STORED,
 order_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(purchase_order)) STORED,
 approval_ref text NOT NULL CHECK(approval_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{5,159}$'),
 approved_by uuid NOT NULL,
 approved_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(workshop_id,id), UNIQUE(workshop_id,version)
);
CREATE TABLE bt_pilot_terms_private.controls (
 workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),
 current_offer uuid NOT NULL,
 enforce boolean NOT NULL DEFAULT false,
 FOREIGN KEY(workshop_id,current_offer) REFERENCES bt_pilot_terms_private.offers(workshop_id,id)
);
CREATE TABLE bt_pilot_terms_private.acceptances (
 workshop_id uuid NOT NULL, offer_id uuid NOT NULL,
 id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
 actor uuid NOT NULL, session_id uuid NOT NULL,
 accepted_at timestamptz NOT NULL,
 recipient_email text NOT NULL CHECK(length(recipient_email) BETWEEN 5 AND 254),
 authority_declared boolean NOT NULL CHECK(authority_declared),
 confirmation text NOT NULL,
 confirmation_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(confirmation)) STORED,
 PRIMARY KEY(workshop_id,offer_id),
 FOREIGN KEY(workshop_id,offer_id) REFERENCES bt_pilot_terms_private.offers(workshop_id,id)
);
CREATE TABLE bt_pilot_terms_private.deliveries (
 acceptance_id uuid PRIMARY KEY REFERENCES bt_pilot_terms_private.acceptances(id),
 confirmation_sha text NOT NULL CHECK(confirmation_sha ~ '^[a-f0-9]{64}$'),
 evidence_ref text NOT NULL UNIQUE CHECK(evidence_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{5,159}$'),
 recorded_by uuid NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE bt_pilot_terms_private.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.deliveries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA bt_pilot_terms_private FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION bt_pilot_terms_private.member(w uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=auth.uid(); sid uuid;
BEGIN
 IF u IS NULL OR (auth.jwt()->>'session_id') IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 sid:=(auth.jwt()->>'session_id')::uuid;
 PERFORM 1 FROM auth.users WHERE id=u AND email_confirmed_at IS NOT NULL FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM auth.sessions WHERE id=sid AND user_id=u FOR SHARE;
 IF NOT FOUND OR EXISTS(SELECT FROM auth.sessions WHERE id=sid AND not_after<=clock_timestamp())
 THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM public.workshop_memberships m JOIN public.workshops t ON t.id=m.workshop_id
 WHERE m.user_id=u AND m.workshop_id=w AND m.status='active' AND t.status='active' FOR SHARE OF m,t;
 IF NOT FOUND THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 RETURN u;
END $$;

CREATE FUNCTION bt_pilot_terms_private.state(w uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; o bt_pilot_terms_private.offers; c bt_pilot_terms_private.controls;
 ok boolean; can_accept boolean; delivered boolean; a bt_pilot_terms_private.acceptances;
BEGIN
 u:=bt_pilot_terms_private.member(w);
 SELECT * INTO c FROM bt_pilot_terms_private.controls WHERE workshop_id=w;
 IF NOT FOUND THEN RETURN jsonb_build_object('workshopId',w,'status','off'); END IF;
 SELECT * INTO o FROM bt_pilot_terms_private.offers WHERE workshop_id=w AND id=c.current_offer;
 SELECT * INTO a FROM bt_pilot_terms_private.acceptances WHERE workshop_id=w AND offer_id=o.id;
 SELECT EXISTS(SELECT FROM bt_pilot_terms_private.deliveries WHERE acceptance_id=a.id) INTO delivered;
 SELECT EXISTS(SELECT FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w AND revision=o.profile_revision) INTO ok;
 can_accept:=u=o.representative AND EXISTS(SELECT FROM public.workshop_memberships
   WHERE workshop_id=w AND user_id=u AND status='active' AND role='owner');
 RETURN jsonb_build_object('workshopId',w,'status',CASE WHEN NOT ok THEN 'profile_changed'
   WHEN a.id IS NULL THEN 'required' WHEN delivered THEN 'accepted' ELSE 'delivery_pending' END,
   'enforced',c.enforce,'version',o.version,'mayAccept',ok AND can_accept AND a.id IS NULL,
   'receiptId',CASE WHEN can_accept THEN a.id ELSE NULL END,
   'offer',CASE WHEN ok AND can_accept AND a.id IS NULL THEN
     jsonb_build_object('id',o.id,'version',o.version,'terms',o.terms,'annex',o.annex,'order',o.purchase_order,
       'termsSha',o.terms_sha,'annexSha',o.annex_sha,'orderSha',o.order_sha) ELSE NULL END);
END $$;

CREATE FUNCTION bt_pilot_terms_private.accept(w uuid, offer uuid, version text, terms_sha text, annex_sha text, order_sha text, affirmative boolean, authority boolean) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; o bt_pilot_terms_private.offers; a uuid; accepted timestamptz; proof text; recipient text;
BEGIN
 IF w IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_pilot_terms_private.member(w);
 SELECT f.* INTO o FROM bt_pilot_terms_private.controls c JOIN bt_pilot_terms_private.offers f
 ON (f.workshop_id,f.id)=(c.workshop_id,c.current_offer) WHERE c.workshop_id=w FOR SHARE OF c;
 IF NOT FOUND OR (o.id,o.version,o.terms_sha,o.annex_sha,o.order_sha) IS DISTINCT FROM (offer,version,terms_sha,annex_sha,order_sha)
 THEN RAISE EXCEPTION 'PILOT_TERMS_OFFER_CHANGED'; END IF;
 IF u<>o.representative OR NOT EXISTS(SELECT FROM public.workshop_memberships
 WHERE workshop_id=w AND user_id=u AND role='owner' AND status='active')
 THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 IF affirmative IS DISTINCT FROM true OR authority IS DISTINCT FROM true THEN RAISE EXCEPTION 'PILOT_TERMS_AFFIRMATIVE'; END IF;
 PERFORM 1 FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w AND revision=o.profile_revision FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'PILOT_TERMS_PROFILE_CHANGED'; END IF;
 SELECT id INTO a FROM bt_pilot_terms_private.acceptances WHERE workshop_id=w AND offer_id=offer AND actor=u;
 IF FOUND THEN RETURN a; END IF;
 a:=gen_random_uuid();
 accepted:=clock_timestamp();
 SELECT email INTO recipient FROM auth.users WHERE id=u AND email_confirmed_at IS NOT NULL;
 proof:=jsonb_build_object('receiptId',a,'workshopId',w,'actorId',u,'offerId',offer,'version',version,
   'acceptedAt',to_char(accepted AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"'),
   'authorityDeclared',true,'termsSha',terms_sha,'annexSha',annex_sha,'orderSha',order_sha,
   'terms',o.terms,'annex',o.annex,'order',o.purchase_order)::text;
 INSERT INTO bt_pilot_terms_private.acceptances(workshop_id,offer_id,id,actor,session_id,accepted_at,recipient_email,authority_declared,confirmation)
 VALUES(w,offer,a,u,(auth.jwt()->>'session_id')::uuid,accepted,recipient,true,proof);
 RETURN a;
END $$;

CREATE FUNCTION bt_pilot_terms_private.receipts(w uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_pilot_terms_private.member(w);
BEGIN
 IF NOT EXISTS(SELECT FROM public.workshop_memberships WHERE workshop_id=w AND user_id=u AND role='owner' AND status='active')
 THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('id',r.id,'version',r.version,
     'acceptedAt',r.accepted_at,'delivered',r.delivered) ORDER BY r.accepted_at DESC,r.id) FROM
    (SELECT a.id,o.version,a.accepted_at,d.acceptance_id IS NOT NULL delivered FROM bt_pilot_terms_private.acceptances a
     JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(a.workshop_id,a.offer_id)
     LEFT JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id
     WHERE a.workshop_id=w ORDER BY a.accepted_at DESC,a.id LIMIT 100) r),'[]'::jsonb);
END $$;

CREATE FUNCTION bt_pilot_terms_private.receipt(w uuid, r uuid, as_creator boolean) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE a bt_pilot_terms_private.acceptances;
BEGIN
 IF as_creator THEN
   PERFORM bt_selfreg_private.privacy_creator();
 ELSE
   PERFORM bt_pilot_terms_private.member(w);
   IF NOT EXISTS(SELECT FROM public.workshop_memberships WHERE workshop_id=w AND user_id=auth.uid() AND role='owner' AND status='active')
    THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 END IF;
 SELECT * INTO a FROM bt_pilot_terms_private.acceptances WHERE workshop_id=w AND id=r;
 IF NOT FOUND THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('id',a.id,'sha256',a.confirmation_sha,'contents',a.confirmation)
   || CASE WHEN as_creator THEN jsonb_build_object('recipient',a.recipient_email) ELSE '{}'::jsonb END;
END $$;

CREATE FUNCTION bt_pilot_terms_private.publish(w uuid, expected uuid, representative uuid, version text, terms text, annex text, purchase_order text, approval text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid; existing uuid; r integer; offer uuid; doc text; enforce_current boolean;
BEGIN
 IF w IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 actor:=bt_selfreg_private.privacy_creator();
 SELECT current_offer,enforce INTO existing,enforce_current FROM bt_pilot_terms_private.controls WHERE workshop_id=w FOR UPDATE;
 IF existing IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PILOT_TERMS_OFFER_CHANGED'; END IF;
 PERFORM 1 FROM public.workshop_memberships m JOIN public.workshops t ON t.id=m.workshop_id
 JOIN auth.users u ON u.id=m.user_id WHERE m.workshop_id=w AND t.status='active' AND m.role='owner'
 AND m.status='active' AND u.email_confirmed_at IS NOT NULL AND u.id=representative FOR SHARE OF m,t,u;
 IF NOT FOUND THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 SELECT revision INTO r FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w FOR SHARE;
 IF NOT FOUND OR r<1 OR EXISTS (
  SELECT 1 FROM unnest(ARRAY['name','email','phone','address']) field
  WHERE coalesce(bt_selfreg_private.privacy_snapshot(w)->>field,'')=''
 )
 THEN RAISE EXCEPTION 'PILOT_TERMS_PROFILE_REQUIRED'; END IF;
 FOREACH doc IN ARRAY ARRAY[terms,annex,purchase_order] LOOP
  IF doc IS NULL OR length(btrim(doc))<20 OR octet_length(doc)>262144
     OR doc ~* 'no publicar|no aprobado|pendiente de aprobaci[oó]n|\{\{|\[completar\]|texto de prueba'
  THEN RAISE EXCEPTION 'PILOT_TERMS_DOCUMENT_INCOMPLETE'; END IF;
 END LOOP;
 INSERT INTO bt_pilot_terms_private.offers(workshop_id,version,representative,profile_revision,terms,annex,purchase_order,approval_ref,approved_by)
 VALUES(w,version,representative,r,terms,annex,purchase_order,approval,actor) RETURNING id INTO offer;
 INSERT INTO bt_pilot_terms_private.controls VALUES(w,offer,coalesce(enforce_current,false))
 ON CONFLICT(workshop_id) DO UPDATE SET current_offer=excluded.current_offer;
 -- A newly offered contract never rebinds the former notice or its acceptance.
 -- Supersession allows a fresh confirmation of the current Privacy preview.
 UPDATE bt_selfreg_private.privacy_notices SET status='superseded'
 WHERE workshop_id=w AND status='approved' AND terms_ref IS DISTINCT FROM 'pilot-terms:'||offer::text;
 RETURN offer;
END $$;

CREATE FUNCTION bt_pilot_terms_private.creator_state(w uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE result jsonb;
BEGIN
 PERFORM bt_selfreg_private.privacy_creator();
 SELECT jsonb_build_object('currentOffer',c.current_offer,'version',o.version,'enforced',c.enforce,
  'receiptId',a.id,'delivered',d.acceptance_id IS NOT NULL, 'privacyRef','pilot-terms:'||o.id::text,
  'termsSha',o.terms_sha) INTO result
 FROM bt_pilot_terms_private.controls c JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(c.workshop_id,c.current_offer)
 LEFT JOIN bt_pilot_terms_private.acceptances a ON (a.workshop_id,a.offer_id)=(o.workshop_id,o.id)
 LEFT JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id WHERE c.workshop_id=w;
 RETURN coalesce(result,jsonb_build_object('currentOffer',NULL));
END $$;

CREATE FUNCTION bt_pilot_terms_private.record_delivery(w uuid, r uuid, digest text, evidence text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid; prior bt_pilot_terms_private.deliveries;
BEGIN
 IF w IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 actor:=bt_selfreg_private.privacy_creator();
 IF NOT EXISTS(SELECT 1 FROM bt_pilot_terms_private.acceptances WHERE workshop_id=w AND id=r AND confirmation_sha=digest)
 THEN RAISE EXCEPTION 'PILOT_TERMS_RECEIPT_MISMATCH'; END IF;
 SELECT * INTO prior FROM bt_pilot_terms_private.deliveries WHERE acceptance_id=r;
 IF FOUND THEN
   IF (prior.confirmation_sha,prior.evidence_ref) IS DISTINCT FROM (digest,evidence)
   THEN RAISE EXCEPTION 'PILOT_TERMS_DELIVERY_CONFLICT'; END IF;
   RETURN;
 END IF;
 INSERT INTO bt_pilot_terms_private.deliveries(acceptance_id,confirmation_sha,evidence_ref,recorded_by) VALUES(r,digest,evidence,actor);
 PERFORM bt_pilot_terms_private.sync_notice(w);
END $$;

CREATE FUNCTION bt_pilot_terms_private.guard_write() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c bt_pilot_terms_private.controls;
BEGIN
 IF TG_OP='UPDATE' AND NEW.workshop_id IS DISTINCT FROM OLD.workshop_id
 THEN RAISE EXCEPTION 'PILOT_TERMS_SCOPE_CHANGE' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM bt_pilot_terms_private.controls WHERE workshop_id=NEW.workshop_id FOR SHARE;
 IF NOT FOUND OR NOT c.enforce THEN RETURN NEW; END IF;
 IF current_setting('role',true)='authenticated' THEN PERFORM bt_pilot_terms_private.member(NEW.workshop_id); END IF;
 IF NOT EXISTS(SELECT 1 FROM bt_pilot_terms_private.offers o
 JOIN bt_selfreg_private.privacy_profile p ON p.workshop_id=o.workshop_id AND p.revision=o.profile_revision
 JOIN bt_pilot_terms_private.acceptances a ON (a.workshop_id,a.offer_id)=(o.workshop_id,o.id)
 JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id AND d.confirmation_sha=a.confirmation_sha
 WHERE o.workshop_id=c.workshop_id AND o.id=c.current_offer FOR SHARE OF p)
 THEN RAISE EXCEPTION 'PILOT_TERMS_REQUIRED' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $$;
-- Explicitly cover normal API and privileged RPC/Edge producers reaching these rows.
DO $triggers$
DECLARE target text;
BEGIN
 FOREACH target IN ARRAY ARRAY['public.customers','public.vehicles','public.work_orders',
 'public.inspection_findings','public.quotes','public.quote_items','public.quote_revisions',
 'public.bt_flow_quote_approvals','public.bt_flow_execution_reports','public.bt_flow_visit_deliveries'] LOOP
  IF to_regclass(target) IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DEPENDENCY_MISSING %',target; END IF;
  EXECUTE format('CREATE TRIGGER bt_terms_operational_write BEFORE INSERT OR UPDATE ON %s
    FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.guard_write()',target);
 END LOOP;
 FOREACH target IN ARRAY ARRAY['bt_cp05_private.issue_requests','bt_multipunto_private.jobs','bt_com_private.closing_manifests'] LOOP
  IF to_regclass(target) IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DEPENDENCY_MISSING %',target; END IF;
  EXECUTE format('CREATE TRIGGER bt_terms_operational_write BEFORE INSERT ON %s
    FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.guard_write()',target);
 END LOOP;
END $triggers$;

-- Reuse the existing approved notice, not a second contract acceptance.
CREATE FUNCTION bt_pilot_terms_private.notice_actor(w uuid, ref text, ver text, digest text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT a.actor
 FROM bt_pilot_terms_private.controls c
 JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(c.workshop_id,c.current_offer)
 JOIN bt_selfreg_private.privacy_profile p ON (p.workshop_id,p.revision)=(o.workshop_id,o.profile_revision)
 JOIN bt_pilot_terms_private.acceptances a ON (a.workshop_id,a.offer_id)=(o.workshop_id,o.id)
 JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id AND d.confirmation_sha=a.confirmation_sha
 WHERE c.workshop_id=w AND (ref,ver,digest)=('pilot-terms:'||o.id::text,o.version,o.terms_sha)
$$;
CREATE FUNCTION bt_pilot_terms_private.sync_notice(w uuid) RETURNS void
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 INSERT INTO bt_selfreg_private.privacy_terms(workshop_id,revision,terms_ref,terms_version,terms_sha256,accepted_by,accepted_at)
 SELECT n.workshop_id,n.revision,n.terms_ref,n.terms_version,n.terms_sha256,a.actor,a.accepted_at
 FROM bt_selfreg_private.privacy_notices n JOIN bt_pilot_terms_private.controls c USING(workshop_id)
 JOIN bt_pilot_terms_private.acceptances a ON (a.workshop_id,a.offer_id)=(c.workshop_id,c.current_offer)
 WHERE n.workshop_id=w AND n.status='approved' AND n.snapshot=bt_selfreg_private.privacy_snapshot(w)
 AND a.actor=bt_pilot_terms_private.notice_actor(w,n.terms_ref,n.terms_version,n.terms_sha256)
 ON CONFLICT(workshop_id,revision) DO NOTHING
$$;
CREATE FUNCTION bt_pilot_terms_private.notice_bridge() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE o bt_pilot_terms_private.offers; actor uuid;
BEGIN
 SELECT f.* INTO o FROM bt_pilot_terms_private.controls c JOIN bt_pilot_terms_private.offers f
 ON (f.workshop_id,f.id)=(c.workshop_id,c.current_offer) WHERE c.workshop_id=NEW.workshop_id;
 IF NOT FOUND THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME='privacy_notices' THEN
   IF NEW.status<>'approved' THEN RETURN NEW; END IF;
   IF (NEW.terms_ref,NEW.terms_version,NEW.terms_sha256) IS DISTINCT FROM ('pilot-terms:'||o.id::text,o.version,o.terms_sha)
   THEN RAISE EXCEPTION 'PILOT_TERMS_NOTICE_MISMATCH'; END IF;
   PERFORM bt_pilot_terms_private.sync_notice(NEW.workshop_id);
 ELSE
   IF TG_OP='UPDATE' AND NEW.authorized_at IS NULL THEN RETURN NEW; END IF;
   actor:=bt_pilot_terms_private.notice_actor(NEW.workshop_id,NEW.terms_ref,NEW.terms_version,NEW.terms_sha256);
   IF actor IS NULL OR NEW.accepted_by<>actor THEN RAISE EXCEPTION 'PILOT_TERMS_NOTICE_RECEIPT_REQUIRED'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER bt_terms_notice_link AFTER UPDATE OF status ON bt_selfreg_private.privacy_notices
 FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.notice_bridge();
CREATE TRIGGER bt_terms_notice_accept BEFORE INSERT OR UPDATE ON bt_selfreg_private.privacy_terms
 FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.notice_bridge();

-- Historical terms and tech authorization remain visible; stale links do not authorize new ingress.
DO $pin$
BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('bt_selfreg_private.privacy_ready(uuid)'))
 IS DISTINCT FROM '34ef40fa5d42f9ab8371f28d9c4fa555' THEN RAISE EXCEPTION 'PILOT_TERMS_PRIVACY_BASE_DRIFT'; END IF;
END $pin$;
CREATE OR REPLACE FUNCTION bt_selfreg_private.privacy_ready(w uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n
 JOIN bt_selfreg_private.privacy_templates t ON t.version=n.template_version AND t.approved_at IS NOT NULL
 JOIN bt_selfreg_private.privacy_terms ct USING(workshop_id,revision)
 JOIN bt_selfreg_private.control c ON c.workshop_id=n.workshop_id AND c.notice_version=n.version
 WHERE n.workshop_id=w AND n.status='approved' AND (ct.terms_ref,ct.terms_version,ct.terms_sha256)=(n.terms_ref,n.terms_version,n.terms_sha256) AND ct.authorized_at IS NOT NULL
 AND n.snapshot=bt_selfreg_private.privacy_snapshot(w)
 AND (NOT EXISTS(SELECT FROM bt_pilot_terms_private.controls WHERE workshop_id=w)
 OR bt_pilot_terms_private.notice_actor(w,n.terms_ref,n.terms_version,n.terms_sha256)=ct.accepted_by))
$$;
CREATE FUNCTION bt_pilot_terms_private.approve_notice(w uuid, rev integer) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE o bt_pilot_terms_private.offers;
BEGIN
 IF w IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 PERFORM bt_selfreg_private.privacy_creator();
 SELECT f.* INTO o FROM bt_pilot_terms_private.controls c JOIN bt_pilot_terms_private.offers f
 ON (f.workshop_id,f.id)=(c.workshop_id,c.current_offer) WHERE c.workshop_id=w;
 IF NOT FOUND THEN RAISE EXCEPTION 'PILOT_TERMS_OFFER_CHANGED'; END IF;
 PERFORM bt_selfreg_private.bt_privacy_approve_notice(w,rev,'pilot-terms:'||o.id::text,o.version,o.terms_sha);
END $$;
CREATE FUNCTION public.bt_pilot_terms_approve_notice(w uuid, rev integer) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT bt_pilot_terms_private.approve_notice(w,rev) $$;

CREATE FUNCTION public.bt_pilot_terms_state(w uuid) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.state(w) $$;
CREATE FUNCTION public.bt_pilot_terms_accept(w uuid, offer uuid, version text, terms_sha text, annex_sha text, order_sha text, affirmative boolean, authority boolean)
RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.accept(w,offer,version,terms_sha,annex_sha,order_sha,affirmative,authority) $$;
CREATE FUNCTION public.bt_pilot_terms_receipts(w uuid) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.receipts(w) $$;
CREATE FUNCTION public.bt_pilot_terms_receipt(w uuid,r uuid,as_creator boolean DEFAULT false) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT bt_pilot_terms_private.receipt(w,r,as_creator) $$;
CREATE FUNCTION public.bt_pilot_terms_publish(w uuid, expected uuid, representative uuid, version text, terms text, annex text, purchase_order text, approval text)
RETURNS uuid LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.publish(w,expected,representative,version,terms,annex,purchase_order,approval) $$;
CREATE FUNCTION public.bt_pilot_terms_creator_state(w uuid) RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.creator_state(w) $$;
CREATE FUNCTION public.bt_pilot_terms_record_delivery(w uuid,r uuid,digest text,evidence text) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$ SELECT bt_pilot_terms_private.record_delivery(w,r,digest,evidence) $$;
DO $acl$
DECLARE s regprocedure;
BEGIN
 FOR s IN SELECT oid::regprocedure FROM pg_proc WHERE pronamespace='bt_pilot_terms_private'::regnamespace
 OR (pronamespace='public'::regnamespace AND left(proname,15)='bt_pilot_terms_') LOOP
  EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC,anon,authenticated,service_role',s);
  IF s::oid IN (SELECT oid FROM pg_proc WHERE proname IN ('state','accept','receipts','receipt','publish','creator_state','record_delivery','approve_notice') AND pronamespace='bt_pilot_terms_private'::regnamespace)
   OR (SELECT pronamespace='public'::regnamespace FROM pg_proc WHERE oid=s::oid)
  THEN EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated',s); END IF;
 END LOOP;
END $acl$;
COMMIT;
