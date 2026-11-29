-- Candidate only. Reconciles (does NOT execute) historical PLAN04 branding proposals.
-- Requires current PLAN04 actor()/manager(), profiles, private Storage. Gates remain false.
BEGIN;
CREATE SCHEMA bt_branding_private;
REVOKE ALL ON SCHEMA bt_branding_private FROM PUBLIC,anon,authenticated;
CREATE TABLE bt_branding_private.control(id boolean PRIMARY KEY DEFAULT true CHECK(id),enabled boolean NOT NULL DEFAULT false,recovery_ready boolean NOT NULL DEFAULT false,budget_bytes bigint NOT NULL DEFAULT 67108864 CHECK(budget_bytes>=2097152));
INSERT INTO bt_branding_private.control(id) VALUES(true);
CREATE TABLE bt_branding_private.logos(
 id uuid PRIMARY KEY,workshop_id uuid NOT NULL REFERENCES public.workshops(id),request_id uuid NOT NULL,actor_id uuid NOT NULL,session_id uuid NOT NULL,
 expected_revision bigint NOT NULL CHECK(expected_revision>=0),revision bigint NOT NULL CHECK(revision>0),
 path text NOT NULL UNIQUE,sha256 text NOT NULL CHECK(sha256~'^[a-f0-9]{64}$'),size integer NOT NULL CHECK(size BETWEEN 1 AND 2097152),
 width integer NOT NULL CHECK(width BETWEEN 1 AND 1024),height integer NOT NULL CHECK(height BETWEEN 1 AND 1024),
 state text NOT NULL CHECK(state IN('reserved','verified','confirmed')),created_at timestamptz NOT NULL DEFAULT now(),expires_at timestamptz NOT NULL DEFAULT now()+interval '10 minutes',
 UNIQUE(workshop_id,request_id),UNIQUE(workshop_id,id),CHECK(path=workshop_id::text||'/logos/'||id::text||'.png'));
CREATE TABLE bt_branding_private.heads(workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),revision bigint NOT NULL DEFAULT 0,logo_id uuid,FOREIGN KEY(workshop_id,logo_id) REFERENCES bt_branding_private.logos(workshop_id,id));
CREATE TABLE bt_branding_private.events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,workshop_id uuid NOT NULL REFERENCES public.workshops(id),logo_id uuid NOT NULL,actor_id uuid NOT NULL,action text NOT NULL,at timestamptz NOT NULL DEFAULT now(),FOREIGN KEY(workshop_id,logo_id) REFERENCES bt_branding_private.logos(workshop_id,id));
CREATE TABLE bt_branding_private.document_refs(workshop_id uuid NOT NULL REFERENCES public.workshops(id),family text NOT NULL CHECK(family IN('quote','multipunto','execution','delivery')),operation_id uuid NOT NULL,logo_id uuid,profile jsonb NOT NULL,contract text NOT NULL CHECK(contract='BT-BRANDED-DOCUMENT-1'),PRIMARY KEY(workshop_id,family,operation_id),FOREIGN KEY(workshop_id,logo_id) REFERENCES bt_branding_private.logos(workshop_id,id));
DO $$ DECLARE t text;BEGIN FOREACH t IN ARRAY ARRAY['control','logos','heads','events','document_refs'] LOOP
 EXECUTE format('ALTER TABLE bt_branding_private.%I ENABLE ROW LEVEL SECURITY',t);EXECUTE format('ALTER TABLE bt_branding_private.%I FORCE ROW LEVEL SECURITY',t);
 EXECUTE format('REVOKE ALL ON bt_branding_private.%I FROM PUBLIC,anon,authenticated,service_role',t);
 END LOOP;END $$;
CREATE FUNCTION bt_branding_private.ref(l bt_branding_private.logos) RETURNS jsonb LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT jsonb_build_object('version','BT-BRANDING-1','workshopId',l.workshop_id,'id',l.id,'revision',l.revision,'path',l.path,'sha256',l.sha256,'size',l.size,'width',l.width,'height',l.height) $$;
CREATE FUNCTION bt_branding_private.gate() RETURNS void LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND enabled AND recovery_ready) THEN RAISE EXCEPTION 'BR_DISABLED' USING ERRCODE='55000';END IF;END $$;
CREATE FUNCTION bt_branding_private.reader(w uuid) RETURNS uuid LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ DECLARE u uuid:=bt_platform_private.actor();BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.workshop_memberships m JOIN public.workshops s ON s.id=m.workshop_id WHERE m.workshop_id=w AND m.user_id=u AND m.status='active' AND s.status='active') THEN RAISE EXCEPTION 'BR_PERMISSION' USING ERRCODE='42501';END IF;RETURN u;END $$;
CREATE FUNCTION public.bt_branding_status(p_workshop_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ DECLARE result jsonb;BEGIN
 PERFORM bt_branding_private.reader(p_workshop_id);
 SELECT jsonb_build_object('enabled',c.enabled AND c.recovery_ready,'canManage',EXISTS(SELECT 1 FROM public.workshop_memberships m WHERE m.workshop_id=p_workshop_id AND m.user_id=auth.uid() AND m.status='active' AND m.role IN('owner','admin')),'revision',coalesce(h.revision,0),'logo',CASE WHEN l.id IS NULL THEN null ELSE bt_branding_private.ref(l) END) INTO result
 FROM bt_branding_private.control c LEFT JOIN bt_branding_private.heads h ON h.workshop_id=p_workshop_id LEFT JOIN bt_branding_private.logos l ON l.workshop_id=h.workshop_id AND l.id=h.logo_id WHERE c.id;RETURN result;END $$;
CREATE FUNCTION public.bt_branding_reserve(p_workshop_id uuid,p_request_id uuid,p_expected_revision bigint,p_hash text,p_size integer,p_width integer,p_height integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.manager(p_workshop_id);h bt_branding_private.heads;l bt_branding_private.logos;budget bigint;fresh uuid:=gen_random_uuid();BEGIN
 PERFORM bt_branding_private.gate();IF p_request_id IS NULL OR p_expected_revision IS NULL THEN RAISE EXCEPTION 'BR_INVALID' USING ERRCODE='22023';END IF;
 INSERT INTO bt_branding_private.heads(workshop_id) VALUES(p_workshop_id) ON CONFLICT DO NOTHING;
 SELECT * INTO h FROM bt_branding_private.heads WHERE workshop_id=p_workshop_id FOR UPDATE;
 SELECT * INTO l FROM bt_branding_private.logos WHERE workshop_id=p_workshop_id AND request_id=p_request_id;
 IF FOUND THEN
 IF l.actor_id<>u OR l.session_id::text IS DISTINCT FROM auth.jwt()->>'session_id' OR l.sha256<>p_hash OR l.size<>p_size OR l.width<>p_width OR l.height<>p_height OR l.expected_revision<>p_expected_revision THEN RAISE EXCEPTION 'BR_REQUEST_REUSED' USING ERRCODE='22023';END IF;
 IF l.state<>'confirmed' AND l.expires_at<=now() THEN RAISE EXCEPTION 'BR_OPERATION_EXPIRED' USING ERRCODE='55000';END IF;RETURN bt_branding_private.ref(l);END IF;
 IF h.revision<>p_expected_revision THEN RAISE EXCEPTION 'BR_CONFLICT' USING ERRCODE='40001';END IF;
 SELECT budget_bytes INTO budget FROM bt_branding_private.control WHERE id;
 IF (SELECT coalesce(sum(size),0) FROM bt_branding_private.logos WHERE workshop_id=p_workshop_id)+p_size>budget THEN RAISE EXCEPTION 'BR_STORAGE_LIMIT' USING ERRCODE='54000';END IF;
 INSERT INTO bt_branding_private.logos(id,workshop_id,request_id,actor_id,session_id,expected_revision,revision,path,sha256,size,width,height,state)
 VALUES(fresh,p_workshop_id,p_request_id,u,(auth.jwt()->>'session_id')::uuid,p_expected_revision,h.revision+1,p_workshop_id::text||'/logos/'||fresh::text||'.png',p_hash,p_size,p_width,p_height,'reserved') RETURNING * INTO l;
 RETURN bt_branding_private.ref(l);END $$;
-- Only the validated backend may attest Storage bytes. No authenticated direct upload/attestation.
CREATE FUNCTION public.bt_branding_attest(p_workshop_id uuid,p_logo_id uuid,p_hash text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE l bt_branding_private.logos;BEGIN
 PERFORM bt_branding_private.gate();SELECT * INTO l FROM bt_branding_private.logos WHERE workshop_id=p_workshop_id AND id=p_logo_id FOR UPDATE;
 IF l.id IS NULL OR l.sha256<>p_hash OR (l.state<>'confirmed' AND l.expires_at<=now()) OR NOT EXISTS(SELECT 1 FROM auth.sessions WHERE id=l.session_id AND user_id=l.actor_id AND (not_after IS NULL OR not_after>now()))
 OR NOT EXISTS(SELECT 1 FROM public.workshop_memberships m JOIN public.workshops w ON w.id=m.workshop_id WHERE m.workshop_id=l.workshop_id AND m.user_id=l.actor_id AND m.status='active' AND m.role IN('owner','admin') AND w.status='active') THEN RAISE EXCEPTION 'BR_PERMISSION' USING ERRCODE='42501';END IF;
 IF NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='bt-workshop-branding' AND name=l.path AND metadata->>'mimetype'='image/png' AND (metadata->>'size')::bigint=l.size) THEN RAISE EXCEPTION 'BR_INTEGRITY' USING ERRCODE='55000';END IF;
 UPDATE bt_branding_private.logos SET state='verified' WHERE id=l.id AND state='reserved';END $$;
CREATE FUNCTION public.bt_branding_commit(p_workshop_id uuid,p_request_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE u uuid:=bt_platform_private.manager(p_workshop_id);l bt_branding_private.logos;h bt_branding_private.heads;BEGIN
 PERFORM bt_branding_private.gate();SELECT * INTO h FROM bt_branding_private.heads WHERE workshop_id=p_workshop_id FOR UPDATE;
 SELECT * INTO l FROM bt_branding_private.logos WHERE workshop_id=p_workshop_id AND request_id=p_request_id FOR UPDATE;
 IF l.id IS NULL OR l.actor_id<>u OR l.session_id::text IS DISTINCT FROM auth.jwt()->>'session_id' THEN RAISE EXCEPTION 'BR_PERMISSION' USING ERRCODE='42501';END IF;
 IF l.state='confirmed' THEN RETURN bt_branding_private.ref(l);END IF;
 IF l.expires_at<=now() THEN RAISE EXCEPTION 'BR_OPERATION_EXPIRED' USING ERRCODE='55000';END IF;
 IF l.state<>'verified' OR h.revision<>l.expected_revision THEN RAISE EXCEPTION 'BR_CONFLICT' USING ERRCODE='40001';END IF;
 UPDATE bt_branding_private.logos SET state='confirmed' WHERE id=l.id;
 UPDATE bt_branding_private.heads SET logo_id=l.id,revision=l.revision WHERE workshop_id=p_workshop_id;
 INSERT INTO bt_branding_private.events(workshop_id,logo_id,actor_id,action) VALUES(p_workshop_id,l.id,u,'logo_confirmed');RETURN bt_branding_private.ref(l);END $$;
CREATE FUNCTION public.bt_branding_read(p_workshop_id uuid,p_logo_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$ DECLARE l bt_branding_private.logos;BEGIN
 PERFORM bt_branding_private.reader(p_workshop_id);PERFORM bt_branding_private.gate();SELECT * INTO l FROM bt_branding_private.logos WHERE workshop_id=p_workshop_id AND id=p_logo_id AND state='confirmed';
 IF l.id IS NULL THEN RAISE EXCEPTION 'BR_NOT_FOUND' USING ERRCODE='42501';END IF;RETURN bt_branding_private.ref(l);END $$;
-- Capture is INTERNAL ONLY: call in the *new versioned* document reserve transaction,
-- AFTER that pipeline's existing authorization, BEFORE its snapshot/hash/credit calculation.
CREATE FUNCTION bt_branding_private.capture(w uuid,f text,op uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ DECLARE d bt_branding_private.document_refs;l bt_branding_private.logos;p jsonb;BEGIN
 PERFORM bt_branding_private.gate();PERFORM 1 FROM bt_branding_private.heads WHERE workshop_id=w FOR UPDATE;
 SELECT * INTO d FROM bt_branding_private.document_refs WHERE workshop_id=w AND family=f AND operation_id=op;
 IF NOT FOUND THEN
 SELECT jsonb_build_object('name',coalesce(p.commercial_name,s.name),'email',coalesce(p.contact_email,''),'phone',coalesce(p.phone,''),'address',coalesce(p.address,'')) INTO p FROM public.workshops s LEFT JOIN bt_platform_private.workshop_profiles p ON p.workshop_id=s.id WHERE s.id=w;
 INSERT INTO bt_branding_private.document_refs(workshop_id,family,operation_id,logo_id,profile,contract) SELECT w,f,op,h.logo_id,p,'BT-BRANDED-DOCUMENT-1' FROM (SELECT 1) x LEFT JOIN bt_branding_private.heads h ON h.workshop_id=w RETURNING * INTO d;
 END IF;
 SELECT * INTO l FROM bt_branding_private.logos WHERE workshop_id=w AND id=d.logo_id AND state='confirmed';
 RETURN jsonb_build_object('contract',d.contract,'workshopId',w,'family',f,'operationId',op,'profile',d.profile,'logo',CASE WHEN l.id IS NULL THEN null ELSE bt_branding_private.ref(l) END);END $$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA bt_branding_private FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.bt_branding_status(uuid),public.bt_branding_reserve(uuid,uuid,bigint,text,integer,integer,integer),public.bt_branding_commit(uuid,uuid),public.bt_branding_read(uuid,uuid),public.bt_branding_attest(uuid,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_branding_status(uuid),public.bt_branding_reserve(uuid,uuid,bigint,text,integer,integer,integer),public.bt_branding_commit(uuid,uuid),public.bt_branding_read(uuid,uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.bt_branding_attest(uuid,uuid,text) TO service_role;
-- Never silently alter an existing bucket. Refuse public/wrong configuration.
DO $$ BEGIN IF EXISTS(SELECT 1 FROM storage.buckets WHERE id='bt-workshop-branding' AND (public OR file_size_limit IS DISTINCT FROM 2097152 OR allowed_mime_types IS DISTINCT FROM ARRAY['image/png']::text[])) THEN RAISE EXCEPTION 'BR_BUCKET_DRIFT';END IF;END $$;
INSERT INTO storage.buckets(id,name,public,file_size_limit,allowed_mime_types) VALUES('bt-workshop-branding','bt-workshop-branding',false,2097152,ARRAY['image/png']) ON CONFLICT DO NOTHING;
CREATE POLICY bt_branding_no_browser_objects ON storage.objects AS RESTRICTIVE FOR ALL TO anon,authenticated USING(bucket_id<>'bt-workshop-branding') WITH CHECK(bucket_id<>'bt-workshop-branding');
DO $$ BEGIN IF to_regprocedure('public.bt_plan04_set_logo(uuid,text)') IS NOT NULL THEN REVOKE ALL ON FUNCTION public.bt_plan04_set_logo(uuid,text) FROM PUBLIC,anon,authenticated,service_role;END IF;END $$;
COMMIT;
