-- Candidate only. Install closed, after SELFREG 01–05. No production execution.
BEGIN;
DO $$ BEGIN
 IF EXISTS(SELECT FROM bt_selfreg_private.control WHERE admission_enabled OR outbox_enabled)
 THEN RAISE EXCEPTION 'PRIVACY_REQUIRES_CLOSED_SELFREG'; END IF;
END $$;
DO $$ BEGIN
 IF (SELECT md5(prosrc) FROM pg_proc WHERE oid=to_regprocedure('public.bt_plan04_update_profile(uuid,text,text,text,text)'))
 IS DISTINCT FROM '3352e7c8047591b769bdc18fe8f1bb3d' THEN RAISE EXCEPTION 'PRIVACY_PROFILE_SOURCE_DRIFT'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.bt_plan04_update_profile(p_workshop_id uuid,p_name text,p_email text,p_phone text,p_address text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM bt_platform_private.manager(p_workshop_id);
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||p_workshop_id::text,0));
 PERFORM bt_selfreg_private.reader(p_workshop_id);
 IF p_name IS NULL OR length(btrim(p_name)) NOT BETWEEN 2 AND 120 OR p_email IS NULL OR length(p_email)>254
  OR p_phone IS NULL OR length(p_phone)>30 OR p_address IS NULL OR length(p_address)>240
  OR (p_email<>'' AND p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') THEN
  RAISE EXCEPTION 'Invalid commercial profile' USING ERRCODE='22023'; END IF;
 INSERT INTO bt_platform_private.workshop_profiles(workshop_id,commercial_name,contact_email,phone,address)
 VALUES(p_workshop_id,btrim(p_name),btrim(p_email),btrim(p_phone),btrim(p_address))
 ON CONFLICT(workshop_id) DO UPDATE SET commercial_name=excluded.commercial_name,contact_email=excluded.contact_email,
 phone=excluded.phone,address=excluded.address,updated_at=clock_timestamp()
 WHERE (workshop_profiles.commercial_name,workshop_profiles.contact_email,workshop_profiles.phone,workshop_profiles.address)
 IS DISTINCT FROM (excluded.commercial_name,excluded.contact_email,excluded.phone,excluded.address);
 UPDATE public.workshops SET name=btrim(p_name) WHERE id=p_workshop_id AND name IS DISTINCT FROM btrim(p_name);
 RETURN public.bt_plan04_profile(p_workshop_id);
END $$;
CREATE TABLE bt_selfreg_private.privacy_profile (
 workshop_id uuid PRIMARY KEY REFERENCES public.workshops(id),
 legal jsonb NOT NULL CHECK(jsonb_typeof(legal)='object'),
 declared_by uuid NOT NULL REFERENCES auth.users(id),
 revision integer NOT NULL CHECK(revision>0)
);
CREATE TABLE bt_selfreg_private.privacy_templates (
 version text PRIMARY KEY CHECK(version ~ '^[a-zA-Z0-9.-]{1,50}$'),
 clauses jsonb NOT NULL, approved_at timestamptz, approved_by uuid REFERENCES auth.users(id),
 CHECK((approved_at IS NULL)=(approved_by IS NULL))
);
INSERT INTO bt_selfreg_private.privacy_templates VALUES ('draft-1','{}',NULL,NULL);
CREATE TABLE bt_selfreg_private.privacy_notices (
 workshop_id uuid NOT NULL REFERENCES public.workshops(id), revision integer NOT NULL CHECK(revision BETWEEN 1 AND 999),
 version text NOT NULL, template_version text NOT NULL REFERENCES bt_selfreg_private.privacy_templates(version),
 snapshot jsonb NOT NULL, rendered text NOT NULL, sha256 text NOT NULL CHECK(sha256 ~ '^[a-f0-9]{64}$'),
 status text NOT NULL CHECK(status IN('pending','approved','superseded')),
 requested_at timestamptz NOT NULL DEFAULT statement_timestamp(), requested_by uuid NOT NULL REFERENCES auth.users(id),
 approved_at timestamptz, approved_by uuid REFERENCES auth.users(id), terms_ref text,
 terms_version text, terms_sha256 text CHECK(terms_sha256 ~ '^[a-f0-9]{64}$'),
 PRIMARY KEY(workshop_id,revision), UNIQUE(workshop_id,version), UNIQUE(workshop_id,version,sha256),
 UNIQUE(workshop_id,revision,terms_ref,terms_version,terms_sha256),
 CHECK((status='pending' AND approved_at IS NULL AND approved_by IS NULL AND terms_ref IS NULL AND terms_version IS NULL AND terms_sha256 IS NULL)
   OR (status<>'pending' AND approved_at IS NOT NULL AND approved_by IS NOT NULL AND terms_ref IS NOT NULL AND terms_version IS NOT NULL AND terms_sha256 IS NOT NULL))
);
CREATE UNIQUE INDEX privacy_one_approved ON bt_selfreg_private.privacy_notices(workshop_id) WHERE status='approved';
CREATE TABLE bt_selfreg_private.privacy_terms (
 workshop_id uuid NOT NULL, revision integer NOT NULL, terms_ref text NOT NULL CHECK(length(terms_ref) BETWEEN 1 AND 180),
 terms_version text NOT NULL, terms_sha256 text NOT NULL CHECK(terms_sha256 ~ '^[a-f0-9]{64}$'),
 accepted_at timestamptz NOT NULL DEFAULT statement_timestamp(), accepted_by uuid NOT NULL REFERENCES auth.users(id),
 authorized_at timestamptz, authorized_by uuid REFERENCES auth.users(id),
 PRIMARY KEY(workshop_id,revision),
 FOREIGN KEY(workshop_id,revision,terms_ref,terms_version,terms_sha256)
 REFERENCES bt_selfreg_private.privacy_notices(workshop_id,revision,terms_ref,terms_version,terms_sha256),
 CHECK((authorized_at IS NULL)=(authorized_by IS NULL))
);
CREATE TABLE bt_selfreg_private.privacy_acceptances (
 workshop_id uuid NOT NULL, submission_id uuid NOT NULL,
 version text NOT NULL, sha256 text NOT NULL, accepted_at timestamptz NOT NULL DEFAULT statement_timestamp(),
 PRIMARY KEY(workshop_id,submission_id),
 FOREIGN KEY(workshop_id,submission_id) REFERENCES bt_selfreg_private.inbox(workshop_id,id),
 FOREIGN KEY(workshop_id,version,sha256) REFERENCES bt_selfreg_private.privacy_notices(workshop_id,version,sha256)
);
DO $$ DECLARE name text; BEGIN
 FOREACH name IN ARRAY ARRAY['privacy_profile','privacy_templates','privacy_notices','privacy_terms','privacy_acceptances'] LOOP
 EXECUTE format('ALTER TABLE bt_selfreg_private.%I ENABLE ROW LEVEL SECURITY',name);
 EXECUTE format('ALTER TABLE bt_selfreg_private.%I FORCE ROW LEVEL SECURITY',name);
 EXECUTE format('REVOKE ALL ON bt_selfreg_private.%I FROM PUBLIC,anon,authenticated,service_role',name);
 END LOOP;
END $$;
-- Only shared identity changes invalidate the snapshot. Logo/PDF timestamps are unrelated.
CREATE FUNCTION bt_selfreg_private.privacy_profile_changed() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 UPDATE bt_selfreg_private.privacy_profile SET revision=revision+1 WHERE workshop_id=NEW.workshop_id;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION bt_selfreg_private.privacy_profile_changed() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER bt_privacy_material_profile
AFTER UPDATE OF commercial_name,contact_email,phone,address ON bt_platform_private.workshop_profiles
FOR EACH ROW WHEN ((OLD.commercial_name,OLD.contact_email,OLD.phone,OLD.address) IS DISTINCT FROM
                   (NEW.commercial_name,NEW.contact_email,NEW.phone,NEW.address))
EXECUTE FUNCTION bt_selfreg_private.privacy_profile_changed();
CREATE FUNCTION bt_selfreg_private.privacy_hash(value text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path='' AS $$SELECT encode(sha256(convert_to(value,'UTF8')),'hex')$$;
CREATE FUNCTION bt_selfreg_private.privacy_snapshot(w uuid) RETURNS jsonb
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT jsonb_build_object('name',p.commercial_name,'email',p.contact_email,'phone',p.phone,'address',p.address,'profileRevision',x.revision) || x.legal
 FROM bt_selfreg_private.privacy_profile x JOIN bt_platform_private.workshop_profiles p USING(workshop_id)
 WHERE p.workshop_id=w
$$;
CREATE FUNCTION bt_selfreg_private.privacy_render(p jsonb, c jsonb) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT concat_ws(E'\n\n','Aviso de privacidad','Responsable: '||(p->>'legalName')||' · RUT '||(p->>'rut'),
 'Domicilio: '||(p->>'address')||', '||(p->>'commune')||', '||(p->>'region'),
 'Contacto de privacidad: '||CASE WHEN p->>'useCommercial'='true' THEN p->>'email' ELSE p->>'privacyEmail' END,
 'Proveedor tecnológico: ByteTorque SpA, según el contrato aplicable.',
 'Datos y finalidades: '||coalesce(c->>'purpose','Pendiente de aprobación jurídica.'),
 'Acceso y proveedores: '||coalesce(c->>'providers','Pendiente de aprobación jurídica.'),
 'Transferencias: '||coalesce(c->>'transfers','Pendiente de aprobación jurídica.'),
 'Conservación: '||coalesce(c->>'retention','Pendiente de aprobación jurídica.'),
 'Derechos y consentimiento: '||coalesce(c->>'rights','Pendiente de aprobación jurídica.'))
$$;
CREATE FUNCTION bt_selfreg_private.privacy_rut(value text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE body text; d text; i integer; n integer:=0;
BEGIN
 IF value IS NULL OR length(value)>16 OR value !~ '^[0-9.]+-?[0-9Kk]$' THEN RAISE EXCEPTION 'PRIVACY_RUT'; END IF;
 value:=upper(translate(value,'.-','')); body:=left(value,-1);
 IF body !~ '^[1-9][0-9]{6,7}$' THEN RAISE EXCEPTION 'PRIVACY_RUT'; END IF;
 FOR i IN 1..length(body) LOOP n:=n+substring(reverse(body),i,1)::integer*(2+(i-1)%6); END LOOP;
 d:=CASE 11-n%11 WHEN 11 THEN '0' WHEN 10 THEN 'K' ELSE (11-n%11)::text END;
 IF right(value,1)<>d THEN RAISE EXCEPTION 'PRIVACY_RUT'; END IF;
 RETURN body||'-'||d;
END $$;
CREATE FUNCTION bt_selfreg_private.privacy_ready(w uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n
 JOIN bt_selfreg_private.privacy_templates t ON t.version=n.template_version AND t.approved_at IS NOT NULL
 JOIN bt_selfreg_private.privacy_terms ct USING(workshop_id,revision)
 JOIN bt_selfreg_private.control c ON c.workshop_id=n.workshop_id AND c.notice_version=n.version
 WHERE n.workshop_id=w AND n.status='approved' AND (ct.terms_ref,ct.terms_version,ct.terms_sha256)=(n.terms_ref,n.terms_version,n.terms_sha256) AND ct.authorized_at IS NOT NULL
 AND n.snapshot=bt_selfreg_private.privacy_snapshot(w))
$$;
CREATE FUNCTION bt_selfreg_private.bt_privacy_read(w uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p jsonb; n record; t record; template record; confirmed boolean; eligible boolean; may_review boolean; may_admit boolean;
BEGIN
 PERFORM bt_selfreg_private.reader(w);
 p:=bt_selfreg_private.privacy_snapshot(w);
 SELECT version,clauses,approved_at INTO template FROM bt_selfreg_private.privacy_templates ORDER BY approved_at DESC NULLS LAST,version DESC LIMIT 1;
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
 'notice',CASE WHEN coalesce(n.snapshot=p,false) AND (n.status='approved' OR n.template_version=template.version) THEN to_jsonb(n)-'snapshot' END,
 'history',coalesce((SELECT jsonb_agg(jsonb_build_object('version',h.version,'status',h.status,'sha256',h.sha256,
 'approvedAt',h.approved_at) ORDER BY h.revision DESC) FROM bt_selfreg_private.privacy_notices h WHERE h.workshop_id=w),'[]'),
 'termsAccepted',coalesce(n.snapshot=p AND (t.terms_ref,t.terms_version,t.terms_sha256)=(n.terms_ref,n.terms_version,n.terms_sha256),false),
 'technicalAuthorized',coalesce(n.snapshot=p AND t.authorized_at IS NOT NULL,false),
 'eligible',eligible,'operations',jsonb_build_object('canRead',true,'canReview',may_review,'canRevoke',eligible,
 'canIssue',may_admit,'canAdmit',may_admit));
END $$;
CREATE FUNCTION bt_selfreg_private.bt_privacy_save(w uuid, expected integer, p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; k text; e text; current_revision integer; kind text; same_email boolean; before jsonb;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_selfreg_private.reader(w);
 PERFORM 1 FROM bt_platform_private.workshop_profiles WHERE workshop_id=w FOR UPDATE;
 SELECT revision INTO current_revision FROM bt_selfreg_private.privacy_profile WHERE workshop_id=w;
 IF coalesce(current_revision,0) IS DISTINCT FROM expected THEN RAISE EXCEPTION 'PRIVACY_CONFLICT'; END IF;
 IF jsonb_typeof(p) IS DISTINCT FROM 'object' OR octet_length(p::text)>8192 OR jsonb_typeof(p->'useCommercial') IS DISTINCT FROM 'boolean'
 THEN RAISE EXCEPTION 'PRIVACY_FIELDS'; END IF;
 IF EXISTS(SELECT FROM jsonb_object_keys(p) key WHERE key NOT IN
 ('name','email','phone','address','kind','legalName','rut','trade','representative','commune','region','privacyEmail','useCommercial')) THEN RAISE EXCEPTION 'PRIVACY_FIELDS'; END IF;
 FOREACH k IN ARRAY ARRAY['name','email','phone','address','kind','legalName','rut','trade','representative','commune','region','privacyEmail'] LOOP
  e:=p->>k;
  IF jsonb_typeof(p->k) IS DISTINCT FROM 'string' OR e ~ '[[:cntrl:]]' OR length(e)>254 THEN RAISE EXCEPTION 'PRIVACY_FIELDS'; END IF;
  p:=jsonb_set(p,ARRAY[k],to_jsonb(btrim(e)));
 END LOOP;
 kind:=p->>'kind';same_email:=(p->>'useCommercial')::boolean;
 IF kind NOT IN('person','company') OR length(p->>'legalName')<2 OR length(p->>'trade')<2
 OR length(p->>'commune')<2 OR length(p->>'region')<2 OR (kind='company' AND length(p->>'representative')<2)
 OR length(p->>'address')<3 OR (p->>'phone') !~ '^\+?[0-9 ()-]{7,30}$'
 OR (p->>'email') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
 OR (NOT same_email AND (p->>'privacyEmail') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') THEN RAISE EXCEPTION 'PRIVACY_FIELDS';END IF;
 p:=p||jsonb_build_object('rut',bt_selfreg_private.privacy_rut(p->>'rut'),'email',lower(p->>'email'),
 'privacyEmail',CASE WHEN same_email THEN '' ELSE lower(p->>'privacyEmail') END,
 'representative',CASE WHEN kind='person' THEN '' ELSE p->>'representative' END);
 before:=bt_selfreg_private.privacy_snapshot(w)-'profileRevision';
 IF before=p THEN RETURN public.bt_privacy_read(w); END IF;
 PERFORM public.bt_plan04_update_profile(w,p->>'name',p->>'email',p->>'phone',p->>'address');
 INSERT INTO bt_selfreg_private.privacy_profile VALUES(w,p-ARRAY['name','email','phone','address'],u,coalesce(current_revision,0)+1)
 ON CONFLICT(workshop_id) DO UPDATE SET legal=excluded.legal,declared_by=excluded.declared_by,revision=excluded.revision;
 RETURN public.bt_privacy_read(w);
END $$;
CREATE FUNCTION bt_selfreg_private.bt_privacy_request(w uuid, expected integer, confirmed boolean, preview_hash text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; p jsonb; t record; rev integer; rendered text;
BEGIN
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
CREATE FUNCTION bt_selfreg_private.bt_privacy_accept_terms(w uuid, rev integer, ref text, document_version text, document_sha text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_selfreg_private.reader(w);
 PERFORM 1 FROM bt_platform_private.workshop_profiles WHERE workshop_id=w FOR SHARE;
 IF NOT EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n WHERE n.workshop_id=w AND n.revision=rev AND n.status='approved'
 AND (n.terms_ref,n.terms_version,n.terms_sha256)=(ref,document_version,document_sha) AND n.snapshot=bt_selfreg_private.privacy_snapshot(w)) THEN RAISE EXCEPTION 'PRIVACY_CONFLICT';END IF;
 INSERT INTO bt_selfreg_private.privacy_terms(workshop_id,revision,terms_ref,terms_version,terms_sha256,accepted_by)
 VALUES(w,rev,ref,document_version,document_sha,u)
 ON CONFLICT(workshop_id,revision) DO NOTHING;
 RETURN public.bt_privacy_read(w);
END $$;
CREATE FUNCTION bt_selfreg_private.privacy_creator() RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_platform_private.actor(); sid uuid:=(auth.jwt()->>'session_id')::uuid;
BEGIN
 PERFORM 1 FROM auth.users WHERE id=u FOR SHARE;
 PERFORM 1 FROM auth.sessions WHERE id=sid AND user_id=u AND (not_after IS NULL OR not_after>clock_timestamp()) FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'PRIVACY_DENIED' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM bt_platform_private.creators WHERE user_id=u FOR SHARE;
 IF NOT FOUND OR public.bt_creator_is_creator() IS DISTINCT FROM true OR (auth.jwt()->>'aal') IS DISTINCT FROM 'aal2'
 THEN RAISE EXCEPTION 'PRIVACY_DENIED' USING ERRCODE='42501'; END IF;
 RETURN u;
END $$;
CREATE FUNCTION bt_selfreg_private.bt_privacy_approve_template(v text, c jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid:=bt_selfreg_private.privacy_creator(); k text;
BEGIN
 IF v='draft-1' OR jsonb_typeof(c) IS DISTINCT FROM 'object' OR octet_length(c::text)>5200 THEN RAISE EXCEPTION 'PRIVACY_TEMPLATE';END IF;
 IF (SELECT count(*) FROM jsonb_object_keys(c))<>5 THEN RAISE EXCEPTION 'PRIVACY_TEMPLATE';END IF;
 FOREACH k IN ARRAY ARRAY['purpose','providers','transfers','retention','rights'] LOOP
 IF jsonb_typeof(c->k) IS DISTINCT FROM 'string' OR length(btrim(c->>k))<10 OR c->>k ~* '(pendiente de aprobación jurídica|por definir|\{\{)' THEN RAISE EXCEPTION 'PRIVACY_TEMPLATE';END IF;
 END LOOP;
 INSERT INTO bt_selfreg_private.privacy_templates VALUES(v,c,statement_timestamp(),u);
 PERFORM bt_selfreg_private.privacy_creator();
END $$;
CREATE FUNCTION bt_selfreg_private.bt_privacy_approve_notice(w uuid, rev integer, ref text, document_version text, document_sha text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid; v text;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_selfreg_private.privacy_creator();
 PERFORM 1 FROM bt_platform_private.workshop_profiles WHERE workshop_id=w FOR SHARE;
 IF ref IS NULL OR ref !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{0,179}$'
 OR document_version IS NULL OR document_version !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$'
 OR document_sha IS NULL OR document_sha !~ '^[a-f0-9]{64}$' OR NOT EXISTS(SELECT FROM bt_selfreg_private.privacy_notices n
 JOIN bt_selfreg_private.privacy_templates t ON t.version=n.template_version
 WHERE n.workshop_id=w AND n.revision=rev AND n.status='pending' AND n.snapshot=bt_selfreg_private.privacy_snapshot(w)
 AND t.approved_at IS NOT NULL AND NOT EXISTS(SELECT FROM bt_selfreg_private.privacy_notices h WHERE h.workshop_id=w AND h.revision>rev))
 THEN RAISE EXCEPTION 'PRIVACY_CONFLICT';END IF;
 UPDATE bt_selfreg_private.privacy_notices SET status='superseded' WHERE workshop_id=w AND status='approved';
 UPDATE bt_selfreg_private.privacy_notices SET status='approved',approved_at=statement_timestamp(),approved_by=u,terms_ref=ref,terms_version=document_version,terms_sha256=document_sha
 WHERE workshop_id=w AND revision=rev RETURNING version INTO v;
 UPDATE bt_selfreg_private.control SET notice_version=v WHERE workshop_id=w;
 PERFORM bt_selfreg_private.privacy_creator();
END $$;
CREATE FUNCTION bt_selfreg_private.bt_privacy_authorize(w uuid, rev integer, enable boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 u:=bt_selfreg_private.privacy_creator();
 PERFORM 1 FROM bt_platform_private.workshop_profiles WHERE workshop_id=w FOR SHARE;
 IF enable IS NULL THEN RAISE EXCEPTION 'PRIVACY_CONFLICT'; END IF;
 UPDATE bt_selfreg_private.privacy_terms ct
 SET authorized_at=CASE WHEN enable THEN coalesce(ct.authorized_at,statement_timestamp()) END,
 authorized_by=CASE WHEN enable THEN coalesce(ct.authorized_by,u) END
 FROM bt_selfreg_private.privacy_notices n WHERE n.workshop_id=w AND n.revision=rev AND
 ct.workshop_id=w AND ct.revision=rev AND (NOT enable OR
 (n.status='approved' AND n.snapshot=bt_selfreg_private.privacy_snapshot(w) AND (n.terms_ref,n.terms_version,n.terms_sha256)=(ct.terms_ref,ct.terms_version,ct.terms_sha256)));
 IF NOT FOUND THEN RAISE EXCEPTION 'PRIVACY_CONFLICT'; END IF;
 PERFORM bt_selfreg_private.privacy_creator();
END $$;
CREATE FUNCTION public.bt_privacy_read(w uuid) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_read($1)$$;
CREATE FUNCTION public.bt_privacy_save(w uuid, expected integer, p jsonb) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_save($1,$2,$3)$$;
CREATE FUNCTION public.bt_privacy_request(w uuid, expected integer, confirmed boolean, preview_hash text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_request($1,$2,$3,$4)$$;
CREATE FUNCTION public.bt_privacy_accept_terms(w uuid, rev integer, ref text, document_version text, document_sha text) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_accept_terms($1,$2,$3,$4,$5)$$;
CREATE FUNCTION public.bt_privacy_approve_template(v text, c jsonb) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_approve_template($1,$2)$$;
CREATE FUNCTION public.bt_privacy_approve_notice(w uuid, rev integer, ref text, document_version text, document_sha text) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_approve_notice($1,$2,$3,$4,$5)$$;
CREATE FUNCTION public.bt_privacy_authorize(w uuid, rev integer, enable boolean) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$SELECT bt_selfreg_private.bt_privacy_authorize($1,$2,$3)$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.bt_privacy_read(uuid),
 bt_selfreg_private.bt_privacy_save(uuid,integer,jsonb),
 bt_selfreg_private.bt_privacy_request(uuid,integer,boolean,text),
 bt_selfreg_private.bt_privacy_accept_terms(uuid,integer,text,text,text),
 bt_selfreg_private.bt_privacy_approve_template(text,jsonb),
 bt_selfreg_private.bt_privacy_approve_notice(uuid,integer,text,text,text),
 bt_selfreg_private.bt_privacy_authorize(uuid,integer,boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.bt_privacy_read(uuid),
 bt_selfreg_private.bt_privacy_save(uuid,integer,jsonb),
 bt_selfreg_private.bt_privacy_request(uuid,integer,boolean,text),
 bt_selfreg_private.bt_privacy_accept_terms(uuid,integer,text,text,text),
 bt_selfreg_private.bt_privacy_approve_template(text,jsonb),
 bt_selfreg_private.bt_privacy_approve_notice(uuid,integer,text,text,text),
 bt_selfreg_private.bt_privacy_authorize(uuid,integer,boolean) TO authenticated;
REVOKE ALL ON FUNCTION bt_selfreg_private.privacy_hash(text),bt_selfreg_private.privacy_snapshot(uuid),
 bt_selfreg_private.privacy_render(jsonb,jsonb),bt_selfreg_private.privacy_ready(uuid),bt_selfreg_private.privacy_rut(text),
 bt_selfreg_private.privacy_creator() FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.bt_privacy_read(uuid),public.bt_privacy_save(uuid,integer,jsonb),
 public.bt_privacy_request(uuid,integer,boolean,text), public.bt_privacy_accept_terms(uuid,integer,text,text,text),
 public.bt_privacy_approve_template(text,jsonb),public.bt_privacy_approve_notice(uuid,integer,text,text,text),
 public.bt_privacy_authorize(uuid,integer,boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_privacy_read(uuid),public.bt_privacy_save(uuid,integer,jsonb),
 public.bt_privacy_request(uuid,integer,boolean,text),public.bt_privacy_accept_terms(uuid,integer,text,text,text),
 public.bt_privacy_approve_template(text,jsonb),public.bt_privacy_approve_notice(uuid,integer,text,text,text),
 public.bt_privacy_authorize(uuid,integer,boolean) TO authenticated;
COMMIT;
