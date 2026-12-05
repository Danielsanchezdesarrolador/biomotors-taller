-- Apply to the verified contractual, Privacy and commercial base.
BEGIN;
SET LOCAL lock_timeout='5s';
DO $$
DECLARE entry record;
BEGIN
 FOR entry IN SELECT * FROM (VALUES
  ('bt_pilot_terms_private.state(uuid)', '3d3e014565fe4300778865c2bcf2939a'),
  ('bt_pilot_terms_private.accept(uuid,uuid,text,text,text,text,boolean,boolean)', '88e322e57e8a0acd6db765669aeaa53c'),
  ('bt_pilot_terms_private.guard_write()', '7ab8c6e19c756103d9ed54f415c31bc4'),
  ('bt_pilot_terms_private.claim_remittance(uuid,text,text)', 'a5ec0e6065e5137a306740aadb91e9af')
 ) AS pins(signature,body_md5) LOOP
  IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure(entry.signature)) IS DISTINCT FROM entry.body_md5
  THEN RAISE EXCEPTION 'TERMS_AUTONOMOUS_SOURCE_DRIFT: %',entry.signature; END IF;
 END LOOP;
END $$;


CREATE TABLE bt_pilot_terms_private.auto_releases (
 version text PRIMARY KEY CHECK(version ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$'),
 terms text NOT NULL CHECK(octet_length(terms) BETWEEN 1 AND 262144),
 annex text NOT NULL CHECK(octet_length(annex) BETWEEN 1 AND 262144),
 commercial text NOT NULL CHECK(octet_length(commercial) BETWEEN 1 AND 262144),
 terms_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(terms)) STORED,
 annex_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(annex)) STORED,
 commercial_sha text GENERATED ALWAYS AS (bt_pilot_terms_private.sha(commercial)) STORED,
 approval_ref text NOT NULL CHECK(approval_ref ~ '^[A-Za-z0-9][A-Za-z0-9._:-]{5,159}$'),
 approved_by uuid NOT NULL REFERENCES auth.users(id),
 approved_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 channel text NOT NULL CHECK(channel='bt-resend-terms-production'),
 document_email boolean NOT NULL DEFAULT false,
 privacy_template text REFERENCES bt_selfreg_private.privacy_templates(version),
 active boolean NOT NULL DEFAULT false
);
CREATE UNIQUE INDEX auto_one_release ON bt_pilot_terms_private.auto_releases((true)) WHERE active;
CREATE TABLE bt_pilot_terms_private.auto_enrollments (
 workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),
 creation_request uuid NOT NULL UNIQUE REFERENCES bt_platform_private.workshop_creation_requests(request_id),
 release_version text REFERENCES bt_pilot_terms_private.auto_releases(version),
 plan text CHECK(plan IN ('basic','plus','full')),
 offer_id uuid,
 selfreg_suspended boolean NOT NULL DEFAULT false,
 FOREIGN KEY(workshop_id,offer_id) REFERENCES bt_pilot_terms_private.offers(workshop_id,id),
 CHECK((release_version IS NULL AND plan IS NULL AND offer_id IS NULL) OR
       (release_version IS NOT NULL AND plan IS NOT NULL AND offer_id IS NOT NULL))
);
ALTER TABLE bt_pilot_terms_private.auto_releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.auto_releases FORCE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.auto_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_pilot_terms_private.auto_enrollments FORCE ROW LEVEL SECURITY;
REVOKE ALL ON bt_pilot_terms_private.auto_releases,bt_pilot_terms_private.auto_enrollments FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION bt_pilot_terms_private.protect_release() RETURNS trigger
LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF TG_OP='DELETE' OR (to_jsonb(NEW)-ARRAY['active','terms_sha','annex_sha','commercial_sha'])
  IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['active','terms_sha','annex_sha','commercial_sha'])
 THEN RAISE EXCEPTION 'TERMS_GLOBAL_RELEASE_IMMUTABLE'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER bt_terms_release_immutable AFTER UPDATE OR DELETE ON bt_pilot_terms_private.auto_releases
 FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.protect_release();

CREATE FUNCTION bt_pilot_terms_private.enroll_creation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 INSERT INTO bt_pilot_terms_private.auto_enrollments(workshop_id,creation_request)
 VALUES(NEW.workshop_id,NEW.request_id);
 RETURN NEW;
END $$;
CREATE TRIGGER bt_terms_enroll_creation AFTER INSERT ON bt_platform_private.workshop_creation_requests
 FOR EACH ROW EXECUTE FUNCTION bt_pilot_terms_private.enroll_creation();

CREATE FUNCTION bt_pilot_terms_private.ensure_auto_offer(w uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE e bt_pilot_terms_private.auto_enrollments; r bt_pilot_terms_private.auto_releases;
 o bt_pilot_terms_private.offers; maker uuid; representative_id uuid; p jsonb;
 revision_id integer; effective text; new_offer uuid:=gen_random_uuid(); order_text text;
BEGIN
 IF NOT EXISTS(SELECT FROM bt_pilot_terms_private.auto_enrollments WHERE workshop_id=w) THEN RETURN NULL; END IF;
 -- Check the live identity before taking a lock on a caller-supplied workshop.
 maker:=bt_platform_private.actor();
 IF NOT EXISTS(SELECT FROM public.workshop_memberships m
   WHERE m.workshop_id=w AND m.user_id=maker AND m.role='owner' AND m.status='active')
 THEN RETURN 'owner_required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 PERFORM bt_pilot_terms_private.member(w);
 SELECT CASE WHEN count(*)=1 THEN (array_agg(m.user_id))[1] END INTO representative_id
 FROM public.workshop_memberships m
 WHERE m.workshop_id=w AND m.status='active' AND m.role='owner';
 IF representative_id IS DISTINCT FROM maker THEN RETURN 'owner_required'; END IF;
 SELECT * INTO STRICT e FROM bt_pilot_terms_private.auto_enrollments WHERE workshop_id=w FOR UPDATE;
 SELECT * INTO r FROM bt_pilot_terms_private.auto_releases WHERE active FOR SHARE;
 IF NOT FOUND THEN RETURN 'release_required'; END IF;
 SELECT * INTO o FROM bt_pilot_terms_private.offers WHERE workshop_id=w AND id=e.offer_id;
 IF EXISTS(SELECT FROM bt_pilot_terms_private.controls c WHERE c.workshop_id=w
     AND c.current_offer IS DISTINCT FROM e.offer_id) THEN RETURN 'manual_override'; END IF;
 p:=bt_selfreg_private.privacy_snapshot(w);
 IF p IS NULL OR EXISTS(SELECT FROM jsonb_each_text(p-ARRAY['useCommercial','privacyEmail','representative'])
    WHERE value IS NULL OR btrim(value)='') THEN RETURN 'profile_required'; END IF;
 revision_id:=(p->>'profileRevision')::integer;
 effective:=bt_commercial_private.plan(w);
 IF (o.profile_revision,o.representative,e.release_version,e.plan)
  IS NOT DISTINCT FROM (revision_id,representative_id,r.version,effective) THEN RETURN 'ready'; END IF;
 order_text:= r.commercial || E'\n\n' || jsonb_build_object(
  'taller',p->>'legalName','nombreComercial',p->>'name','rut',p->>'rut','domicilio',p->>'address',
  'comuna',p->>'commune','region',p->>'region','representante',nullif(p->>'representative',''),
  'planEfectivo',effective,'aprovisionamientoCorreoDocumental',r.document_email,'revisión',revision_id,'versiónGeneral',r.version,
  'sha256CondicionesGenerales',r.commercial_sha)::text;
 INSERT INTO bt_pilot_terms_private.offers(workshop_id,id,version,representative,profile_revision,terms,annex,
  purchase_order,approval_ref,approved_by,approved_at)
 VALUES(w,new_offer,r.version||'-'||replace(new_offer::text,'-',''),maker,revision_id,r.terms,r.annex,
  order_text,r.approval_ref,r.approved_by,r.approved_at);
 INSERT INTO bt_pilot_terms_private.controls(workshop_id,current_offer,enforce) VALUES(w,new_offer,true)
 ON CONFLICT(workshop_id) DO UPDATE SET current_offer=excluded.current_offer;
 UPDATE bt_pilot_terms_private.auto_enrollments SET release_version=r.version,plan=effective,offer_id=new_offer
 WHERE workshop_id=w;
 INSERT INTO bt_pilot_terms_private.dispatch_channels(workshop_id,channel,authorization_ref,enabled)
 VALUES(w,r.channel,r.approval_ref,true) ON CONFLICT(workshop_id) DO NOTHING;
 RETURN 'ready';
END $$;

CREATE FUNCTION bt_pilot_terms_private.current_auto_offer(w uuid, f uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT EXISTS(SELECT FROM bt_pilot_terms_private.auto_enrollments e
  JOIN bt_pilot_terms_private.auto_releases r ON r.version=e.release_version AND r.active
  JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(e.workshop_id,e.offer_id)
  JOIN public.workshop_memberships m ON m.workshop_id=e.workshop_id AND m.user_id=o.representative
  WHERE e.workshop_id=w AND e.offer_id=f AND e.plan=bt_commercial_private.plan(w)
    AND m.status='active' AND m.role='owner'
    AND (SELECT count(*) FROM public.workshop_memberships x WHERE x.workshop_id=w AND x.status='active' AND x.role='owner')=1)
$$;

CREATE INDEX bt_terms_queued_receipts ON bt_pilot_terms_private.remittances(receipt_id) WHERE state='queued';
CREATE INDEX bt_terms_attempted_at ON bt_pilot_terms_private.remittances(attempted_at) WHERE attempted_at IS NOT NULL;

-- Only backend-selected work qualifies. Claim rechecks every predicate under existing locks.
CREATE FUNCTION bt_pilot_terms_private.pending_workshops(scope text, allowed_recipient text) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 SELECT coalesce(jsonb_agg(x.workshop_id ORDER BY x.oldest,x.workshop_id),'[]'::jsonb)
 FROM (
  SELECT a.workshop_id,min(a.accepted_at) AS oldest
  FROM bt_pilot_terms_private.remittances q JOIN bt_pilot_terms_private.acceptances a ON a.id=q.receipt_id
  JOIN bt_pilot_terms_private.dispatch_channels c ON c.workshop_id=a.workshop_id AND c.channel=scope AND c.enabled
  JOIN public.workshops w ON w.id=a.workshop_id AND w.status='active'
  JOIN public.workshop_memberships m ON m.user_id=a.actor AND m.workshop_id=a.workshop_id
      AND m.status='active' AND m.role='owner'
  JOIN auth.users u ON u.id=a.actor AND u.email=a.recipient_email AND u.email_confirmed_at IS NOT NULL
  WHERE current_setting('role',true)='service_role' AND scope='bt-resend-terms-production'
    AND q.state='queued' AND (allowed_recipient IS NULL OR a.recipient_email=allowed_recipient)
    AND (u.banned_until IS NULL OR u.banned_until<=clock_timestamp())
    AND (SELECT count(*) FROM bt_pilot_terms_private.remittances rr
      JOIN bt_pilot_terms_private.acceptances aa ON aa.id=rr.receipt_id
      WHERE aa.workshop_id=a.workshop_id AND rr.attempted_at>clock_timestamp()-interval '1 hour')<20
  GROUP BY a.workshop_id ORDER BY oldest,a.workshop_id LIMIT 8
 ) x
$$;

CREATE FUNCTION bt_pilot_terms_private.binding_any(scope text, legacy_scope text, provider text) RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
 SELECT CASE WHEN count(*)=1 THEN jsonb_agg(jsonb_build_object(
  'providerId',q.provider_id,'jobId',a.id,'workshopId',a.workshop_id,'wireHash',q.wire_hash,
  'recipient',a.recipient_email,'fenced',true,'channel',q.channel))->0 END
 FROM bt_pilot_terms_private.remittances q JOIN bt_pilot_terms_private.acceptances a ON a.id=q.receipt_id
 WHERE current_setting('role',true)='service_role' AND scope='bt-resend-terms-production'
   AND legacy_scope='bt-resend-terms-qa' AND q.channel IN(scope,legacy_scope) AND q.provider_id=provider
$$;
CREATE FUNCTION public.bt_pilot_terms_pending_workshops(scope text, allowed_recipient text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.pending_workshops($1,$2)
$$;
CREATE FUNCTION public.bt_pilot_terms_binding_any(scope text, legacy_scope text, provider text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_pilot_terms_private.binding_any($1,$2,$3)
$$;
REVOKE ALL ON FUNCTION bt_pilot_terms_private.protect_release(),
 bt_pilot_terms_private.enroll_creation(),bt_pilot_terms_private.ensure_auto_offer(uuid),
 bt_pilot_terms_private.current_auto_offer(uuid,uuid),
 bt_pilot_terms_private.pending_workshops(text,text),bt_pilot_terms_private.binding_any(text,text,text),
 public.bt_pilot_terms_pending_workshops(text,text),public.bt_pilot_terms_binding_any(text,text,text)
 FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_pilot_terms_private.pending_workshops(text,text),
 bt_pilot_terms_private.binding_any(text,text,text),
 public.bt_pilot_terms_pending_workshops(text,text),public.bt_pilot_terms_binding_any(text,text,text) TO service_role;

CREATE OR REPLACE FUNCTION bt_pilot_terms_private.state(w uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE readiness text; u uuid; o bt_pilot_terms_private.offers; c bt_pilot_terms_private.controls;
 ok boolean; can_accept boolean; delivered boolean; a bt_pilot_terms_private.acceptances;
BEGIN
 readiness:=bt_pilot_terms_private.ensure_auto_offer(w);
 u:=bt_pilot_terms_private.member(w);
 IF readiness IN ('release_required','profile_required') OR (readiness='owner_required'
    AND NOT EXISTS(SELECT FROM bt_pilot_terms_private.controls WHERE workshop_id=w))
 THEN RETURN jsonb_build_object('workshopId',w,'status','required','enforced',true,'onboarding',readiness); END IF;
 SELECT * INTO c FROM bt_pilot_terms_private.controls WHERE workshop_id=w;
 IF NOT FOUND THEN RETURN jsonb_build_object('workshopId',w,'status','off'); END IF;
 SELECT * INTO o FROM bt_pilot_terms_private.offers WHERE workshop_id=w AND id=c.current_offer;
 SELECT * INTO a FROM bt_pilot_terms_private.acceptances WHERE workshop_id=w AND offer_id=o.id;
 SELECT EXISTS(SELECT FROM bt_pilot_terms_private.deliveries WHERE acceptance_id=a.id) INTO delivered;
 SELECT EXISTS(SELECT FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w AND revision=o.profile_revision) INTO ok;
 IF delivered AND readiness='ready' AND bt_commercial_private.plan(w) IN ('plus','full')
   AND EXISTS(SELECT FROM bt_pilot_terms_private.auto_releases r WHERE r.active AND r.document_email)
 THEN
  INSERT INTO bt_email_private.control(workshop_id,documents_enabled) VALUES(w,true)
    ON CONFLICT(workshop_id) DO NOTHING;
 END IF;
 can_accept:=u=o.representative AND EXISTS(SELECT FROM public.workshop_memberships
   WHERE workshop_id=w AND user_id=u AND status='active' AND role='owner');
 RETURN jsonb_build_object('workshopId',w,'status',CASE WHEN NOT ok THEN 'profile_changed'
   WHEN a.id IS NULL THEN 'required' WHEN delivered THEN 'accepted' ELSE 'delivery_pending' END,
   'automatic',coalesce(readiness='ready',false),'enforced',c.enforce,'version',o.version,'mayAccept',ok AND can_accept AND a.id IS NULL,
   'receiptId',CASE WHEN can_accept THEN a.id ELSE NULL END,
   'offer',CASE WHEN ok AND can_accept AND a.id IS NULL THEN
     jsonb_build_object('id',o.id,'version',o.version,'terms',o.terms,'annex',o.annex,'order',o.purchase_order,
       'termsSha',o.terms_sha,'annexSha',o.annex_sha,'orderSha',o.order_sha) ELSE NULL END);
END $$;

CREATE OR REPLACE FUNCTION bt_pilot_terms_private.accept(w uuid, offer uuid, version text, terms_sha text, annex_sha text, order_sha text, affirmative boolean, authority boolean) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; o bt_pilot_terms_private.offers; a uuid; accepted timestamptz; proof text; recipient text;
BEGIN
 IF w IS NULL THEN RAISE EXCEPTION 'PILOT_TERMS_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_pilot_terms_private.member(w);
 IF EXISTS(SELECT FROM bt_pilot_terms_private.auto_enrollments e WHERE e.workshop_id=w AND e.offer_id=offer) THEN
  PERFORM bt_platform_private.actor();
  PERFORM 1 FROM bt_pilot_terms_private.auto_releases r JOIN bt_pilot_terms_private.auto_enrollments e
    ON e.release_version=r.version WHERE e.workshop_id=w AND r.active FOR SHARE OF r;
  IF NOT FOUND OR NOT bt_pilot_terms_private.current_auto_offer(w,offer)
  THEN RAISE EXCEPTION 'PILOT_TERMS_OFFER_CHANGED'; END IF;
 END IF;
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

CREATE OR REPLACE FUNCTION bt_pilot_terms_private.guard_write() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c bt_pilot_terms_private.controls;
BEGIN
 IF TG_OP='UPDATE' AND NEW.workshop_id IS DISTINCT FROM OLD.workshop_id
 THEN RAISE EXCEPTION 'PILOT_TERMS_SCOPE_CHANGE' USING ERRCODE='42501'; END IF;
 SELECT * INTO c FROM bt_pilot_terms_private.controls WHERE workshop_id=NEW.workshop_id FOR SHARE;
 IF EXISTS(SELECT FROM bt_pilot_terms_private.auto_enrollments e WHERE e.workshop_id=NEW.workshop_id
   AND (c.current_offer IS NULL OR c.current_offer=e.offer_id)
   AND NOT bt_pilot_terms_private.current_auto_offer(e.workshop_id,c.current_offer))
 THEN RAISE EXCEPTION 'PILOT_TERMS_REQUIRED' USING ERRCODE='42501'; END IF;
 IF c.workshop_id IS NULL OR NOT c.enforce THEN RETURN NEW; END IF;
 IF current_setting('role',true)='authenticated' THEN PERFORM bt_pilot_terms_private.member(NEW.workshop_id); END IF;
 IF NOT EXISTS(SELECT 1 FROM bt_pilot_terms_private.offers o
 JOIN bt_selfreg_private.privacy_profile p ON p.workshop_id=o.workshop_id AND p.revision=o.profile_revision
 JOIN bt_pilot_terms_private.acceptances a ON (a.workshop_id,a.offer_id)=(o.workshop_id,o.id)
 JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id AND d.confirmation_sha=a.confirmation_sha
 WHERE o.workshop_id=c.workshop_id AND o.id=c.current_offer FOR SHARE OF p)
 THEN RAISE EXCEPTION 'PILOT_TERMS_REQUIRED' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION bt_pilot_terms_private.claim_remittance(w uuid, approved_channel text, allowed_recipient text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE a bt_pilot_terms_private.acceptances; wire text; attempt uuid;
BEGIN
 IF current_setting('role',true) IS DISTINCT FROM 'service_role'
 THEN RAISE EXCEPTION 'TERMS_WORKER_DENIED' USING ERRCODE='42501'; END IF;
 -- Serialize the independent technical budget. A competing worker gets an empty batch.
 IF NOT pg_try_advisory_xact_lock(hashtextextended('bt_terms_dispatch:'||w::text,0)) THEN RETURN NULL; END IF;
 -- Serialize the contractual reserve across workshops and include uncertain attempts.
 IF NOT pg_try_advisory_xact_lock(hashtextextended('bt_terms_dispatch_global',0)) THEN RETURN NULL; END IF;
 IF (SELECT count(*) FROM bt_pilot_terms_private.remittances
     WHERE attempted_at>clock_timestamp()-interval '24 hours')>=20 THEN RETURN NULL; END IF;
 -- SHARE fences a concurrent channel pause until reservation has committed.
 PERFORM 1 FROM bt_pilot_terms_private.dispatch_channels c
 WHERE c.workshop_id=w AND c.channel=approved_channel AND c.enabled FOR SHARE;
 IF NOT FOUND THEN RETURN NULL; END IF;
 IF 20 <= (SELECT count(*) FROM bt_pilot_terms_private.remittances rr
  JOIN bt_pilot_terms_private.acceptances aa ON aa.id=rr.receipt_id
  WHERE aa.workshop_id=w AND rr.attempted_at>clock_timestamp()-interval '1 hour') THEN RETURN NULL; END IF;
 SELECT p.* INTO a FROM bt_pilot_terms_private.remittances q
 JOIN bt_pilot_terms_private.acceptances p ON p.id=q.receipt_id
 JOIN auth.users u ON u.id=p.actor AND u.email=p.recipient_email AND u.email_confirmed_at IS NOT NULL
 JOIN public.workshop_memberships m ON m.user_id=p.actor AND m.workshop_id=p.workshop_id AND m.status='active' AND m.role='owner'
 JOIN public.workshops t ON t.id=p.workshop_id AND t.status='active'
 WHERE p.workshop_id=w AND q.state='queued'
 AND (allowed_recipient IS NULL OR p.recipient_email=allowed_recipient)
 AND (u.banned_until IS NULL OR u.banned_until<=clock_timestamp())
 ORDER BY p.accepted_at,p.id FOR UPDATE OF q SKIP LOCKED LIMIT 1;
 IF NOT FOUND THEN RETURN NULL; END IF;
 -- This exact descriptor is fixed before any provider call. The attachment is the
 -- stored UTF-8 confirmation, not a re-render of a newer contract.
 wire:=jsonb_build_object('purpose','contract_confirmation','workshopId',w,'receiptId',a.id,
  'confirmationSha',a.confirmation_sha,'recipient',a.recipient_email,'channel',approved_channel,
  'idempotencyKey','bt-contract-'||a.id::text)::text;
 UPDATE bt_pilot_terms_private.remittances SET state='uncertain',channel=approved_channel,
   attempt_id=gen_random_uuid(),attempted_at=clock_timestamp(),wire_hash=bt_pilot_terms_private.sha(wire)
 WHERE receipt_id=a.id RETURNING attempt_id INTO attempt;
 RETURN jsonb_build_object('attemptId',attempt,'wire',wire,'wireHash',bt_pilot_terms_private.sha(wire),
  'contents',a.confirmation);
END $$;
COMMIT;
