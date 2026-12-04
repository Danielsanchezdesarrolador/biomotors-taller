-- BT-MOBILE-02B-CP04-01: candidato aislado. Activa cero OTs.
BEGIN;
LOCK TABLE public.work_orders, public.inspection_findings IN SHARE ROW EXCLUSIVE MODE;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_policies WHERE schemaname='public'
      AND tablename='inspection_findings' AND policyname='cp04_findings_insert')
    OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_constraint WHERE conrelid='public.inspection_findings'::regclass
      AND conname='cp04_finding_resolution' AND pg_get_constraintdef(oid) LIKE '%>= 1%')
    OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_attribute WHERE attrelid='public.work_orders'::regclass
      AND attname='cancelled_at' AND NOT attisdropped)
    OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_attribute WHERE attrelid='public.work_orders'::regclass
      AND attname='intake_phase' AND NOT attisdropped)
  THEN RAISE EXCEPTION 'BT_CP04_DEPENDENCY_DRIFT'; END IF;
END $$;
CREATE ROLE bt_cp04_write_executor NOLOGIN INHERIT NOBYPASSRLS;
GRANT authenticated TO bt_cp04_write_executor;
GRANT INSERT (created_at) ON public.inspection_findings TO bt_cp04_write_executor;
CREATE SCHEMA bt_cp04_write_private;
REVOKE ALL ON SCHEMA bt_cp04_write_private FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA bt_cp04_write_private TO authenticated, service_role, bt_cp04_write_executor;
CREATE TABLE bt_cp04_write_private.orders (
  workshop_id uuid NOT NULL,
  order_id uuid NOT NULL,
  enabled boolean NOT NULL DEFAULT false,
  epoch uuid NOT NULL DEFAULT gen_random_uuid(),
  PRIMARY KEY (workshop_id, order_id)
);
CREATE TABLE bt_cp04_write_private.components (
  id text PRIMARY KEY,
  category text NOT NULL UNIQUE
);
CREATE TABLE bt_cp04_write_private.revisions (
  workshop_id uuid NOT NULL,
  order_id uuid NOT NULL,
  component text NOT NULL REFERENCES bt_cp04_write_private.components(id),
  sequence bigint NOT NULL CHECK (sequence > 0),
  PRIMARY KEY (workshop_id, order_id, component),
  FOREIGN KEY (workshop_id, order_id) REFERENCES bt_cp04_write_private.orders
);
CREATE TABLE bt_cp04_write_private.receipts (
  workshop_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  order_id uuid NOT NULL,
  vehicle_id uuid NOT NULL,
  component text NOT NULL REFERENCES bt_cp04_write_private.components(id),
  digest bytea NOT NULL CHECK (octet_length(digest)=32),
  result jsonb NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (workshop_id, actor_id, operation_id),
  FOREIGN KEY (workshop_id, order_id) REFERENCES bt_cp04_write_private.orders
);
REVOKE ALL ON ALL TABLES IN SCHEMA bt_cp04_write_private FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON bt_cp04_write_private.orders, bt_cp04_write_private.components TO bt_cp04_write_executor;
-- PostgreSQL requires UPDATE privilege for SELECT FOR UPDATE; limit it to the key.
GRANT UPDATE (order_id) ON bt_cp04_write_private.orders TO bt_cp04_write_executor;
GRANT SELECT,INSERT,UPDATE ON bt_cp04_write_private.revisions TO bt_cp04_write_executor;
GRANT SELECT,INSERT ON bt_cp04_write_private.receipts TO bt_cp04_write_executor;
INSERT INTO bt_cp04_write_private.orders (workshop_id, order_id)
  SELECT workshop_id,id FROM public.work_orders;
INSERT INTO bt_cp04_write_private.components VALUES
  ('general/neblina','Multipunto · Luces de neblina'),
  ('general/bajas','Multipunto · Luces bajas'),
  ('general/intermitentes','Multipunto · Luces intermitentes'),
  ('general/altas','Multipunto · Luces altas'),
  ('general/freno-luces','Multipunto · Luces de freno'),
  ('general/reversa','Multipunto · Luz de marcha atrás'),
  ('general/posicion','Multipunto · Luces de posición'),
  ('general/bocina','Multipunto · Bocina'),
  ('general/herramientas','Multipunto · Kit de herramientas'),
  ('general/extintor','Multipunto · Extintor'),
  ('capo/liquido-frenos','Multipunto · Líquido de frenos'),
  ('capo/aceite-motor','Multipunto · Nivel de aceite de motor'),
  ('capo/aceite-transmision','Multipunto · Aceite de transmisión'),
  ('capo/liquido-direccion','Multipunto · Líquido de dirección'),
  ('capo/refrigerante','Multipunto · Líquido refrigerante'),
  ('capo/accesorios','Multipunto · Correas de accesorios'),
  ('capo/distribucion','Multipunto · Distribución'),
  ('capo/embrague','Multipunto · Funcionamiento del embrague'),
  ('bajo/bandejas','Multipunto · Bandejas'),
  ('bajo/bieletas','Multipunto · Bieletas'),
  ('bajo/axiales','Multipunto · Axiales y terminales'),
  ('bajo/amortiguadores','Multipunto · Amortiguadores'),
  ('bajo/fuga-aceite','Multipunto · Fugas de aceite'),
  ('bajo/fuga-refrigerante','Multipunto · Fugas de refrigerante'),
  ('bajo/homocineticas','Multipunto · Homocinéticas'),
  ('bajo/cremallera','Multipunto · Cremallera de dirección'),
  ('frenos/discos','Multipunto · Discos de freno'),
  ('frenos/tambores','Multipunto · Tambores'),
  ('frenos/estacionamiento','Multipunto · Freno de estacionamiento'),
  ('frenos/pastillas','Multipunto · Pastillas de freno'),
  ('neumaticos/delanteras','Multipunto · Ruedas delanteras'),
  ('neumaticos/traseras','Multipunto · Ruedas traseras'),
  ('neumaticos/repuesto','Multipunto · Rueda de repuesto'),
  ('neumaticos/presion','Multipunto · Presión de neumáticos'),
  ('general-diagnosis','@general-diagnosis'),('finding-history','@finding-history');

-- Role-sensitive outer trigger preserves legacy RLS and other installed guards.
-- NOWAIT avoids waiting on the gate after a legacy UPDATE owns a finding row.
CREATE FUNCTION bt_cp04_write_private.legacy_lock(w uuid, o uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE live boolean;
BEGIN
  SELECT enabled INTO STRICT live FROM bt_cp04_write_private.orders
    WHERE workshop_id=w AND order_id=o FOR SHARE NOWAIT;
  IF live THEN RAISE EXCEPTION 'BT_CP04_VERSIONED_REQUIRED' USING ERRCODE='42501'; END IF;
EXCEPTION WHEN no_data_found THEN
  RAISE EXCEPTION 'BT_CP04_ORDER_UNAVAILABLE' USING ERRCODE='42501';
END $$;
CREATE FUNCTION bt_cp04_write_private.guard_finding() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF current_user <> 'bt_cp04_write_executor' THEN
    IF TG_OP='INSERT' THEN
      PERFORM bt_cp04_write_private.legacy_lock(NEW.workshop_id,NEW.order_id);
    ELSE
      PERFORM bt_cp04_write_private.legacy_lock(OLD.workshop_id,OLD.order_id);
      IF TG_OP='UPDATE' AND (NEW.workshop_id,NEW.order_id) IS DISTINCT FROM (OLD.workshop_id,OLD.order_id) THEN
        PERFORM bt_cp04_write_private.legacy_lock(NEW.workshop_id,NEW.order_id);
      END IF;
    END IF;
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER a_bt_cp04_write_finding BEFORE INSERT OR UPDATE OR DELETE ON public.inspection_findings
  FOR EACH ROW EXECUTE FUNCTION bt_cp04_write_private.guard_finding();

-- No gate lock on lifecycle UPDATE/DELETE. Its existing OT row lock and
-- updated_at participate in the versioned precondition. Keep identity/receipts.
CREATE FUNCTION bt_cp04_write_private.guard_order() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  INSERT INTO bt_cp04_write_private.orders(workshop_id,order_id) VALUES(NEW.workshop_id,NEW.id);
  RETURN NEW;
END $$;
CREATE TRIGGER a_bt_cp04_write_new_order AFTER INSERT ON public.work_orders
  FOR EACH ROW EXECUTE FUNCTION bt_cp04_write_private.guard_order();

-- Only the RLS-constrained RPC role can use this helper after scope and
-- authority checks. It gives inspection roles no direct OT UPDATE permission.
CREATE FUNCTION bt_cp04_write_private.lock_order(w uuid,o uuid,v uuid) RETURNS public.work_orders
LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$
  SELECT x FROM public.work_orders x WHERE (x.workshop_id,x.id,x.vehicle_id)=(w,o,v) FOR NO KEY UPDATE;
$$;

-- Only database operations can change mode. Holding the gate through commit
-- drains any legacy mutation that already passed the trigger.
CREATE FUNCTION bt_cp04_write_private.set_mode(w uuid,o uuid, new_mode boolean) RETURNS void
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
  IF new_mode IS NULL THEN RAISE EXCEPTION 'BT_CP04_INPUT' USING ERRCODE='22023'; END IF;
  PERFORM 1 FROM bt_cp04_write_private.orders WHERE workshop_id=w AND order_id=o FOR UPDATE;
  IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM public.work_orders x WHERE x.workshop_id=w AND x.id=o)
  THEN RAISE EXCEPTION 'BT_CP04_ORDER_UNAVAILABLE' USING ERRCODE='42501'; END IF;
  UPDATE bt_cp04_write_private.orders SET enabled=new_mode,epoch=pg_catalog.gen_random_uuid()
    WHERE workshop_id=w AND order_id=o AND enabled<>new_mode;
END $$;

-- This helper locks authority against membership, workshop and session removal.
-- Caller still executes the actual CP04 mutation under the existing RLS.
CREATE FUNCTION bt_cp04_write_private.authorize(w uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE actor uuid:=auth.uid(); sid uuid; allowed text;
BEGIN
  sid:=nullif(pg_catalog.current_setting('request.jwt.claims',true),'')::jsonb->>'session_id';
  IF actor IS NULL OR sid IS NULL THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM auth.users u WHERE u.id=actor AND u.email_confirmed_at IS NOT NULL
    AND (u.banned_until IS NULL OR u.banned_until<=clock_timestamp()) FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM auth.sessions s WHERE s.id=sid AND s.user_id=actor
    AND (s.not_after IS NULL OR s.not_after>clock_timestamp()) FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.workshops t WHERE t.id=w AND t.status='active' FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  SELECT m.role INTO allowed FROM public.workshop_memberships m
    WHERE m.workshop_id=w AND m.user_id=actor AND m.status='active' FOR SHARE;
  IF allowed IS NULL OR allowed NOT IN ('owner','admin','mechanic','reception')
  THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  IF EXISTS (SELECT 1 FROM auth.sessions s WHERE s.id=sid AND s.not_after<=clock_timestamp())
  THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  RETURN allowed;
EXCEPTION WHEN invalid_text_representation THEN
  RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501';
END $$;

CREATE FUNCTION bt_cp04_write_private.finding(w uuid,o uuid,v uuid,c text) RETURNS public.inspection_findings
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
  SELECT f FROM public.inspection_findings f WHERE f.workshop_id=w AND f.order_id=o AND f.vehicle_id=v AND f.category=c
    ORDER BY f.created_at DESC,f.id DESC LIMIT 1;
$$;
CREATE FUNCTION bt_cp04_write_private.revision(w uuid,o uuid,i text, epoch uuid, touched timestamptz) RETURNS text
LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
  SELECT md5(epoch::text || ':' || extract(epoch FROM touched)::text)::uuid::text || '.' || coalesce((SELECT r.sequence FROM bt_cp04_write_private.revisions r
    WHERE r.workshop_id=w AND r.order_id=o AND r.component=i),0)::text;
$$;

CREATE FUNCTION bt_cp04_write_private.capabilities(w uuid,o uuid,v uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE gate bt_cp04_write_private.orders; points jsonb; touched timestamptz;
BEGIN
  SELECT * INTO gate FROM bt_cp04_write_private.orders WHERE workshop_id=w AND order_id=o FOR SHARE;
  PERFORM bt_cp04_write_private.authorize(w);
  SELECT x.updated_at INTO touched FROM public.work_orders x WHERE (x.workshop_id,x.id,x.vehicle_id)=(w,o,v);
  IF gate.order_id IS NULL OR touched IS NULL THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  IF NOT gate.enabled THEN RETURN jsonb_build_object('mode','legacy'); END IF;
  SELECT jsonb_object_agg(c.id,jsonb_build_object(
    'revision',bt_cp04_write_private.revision(w,o,c.id,gate.epoch,touched),'findingId',f.id,'updatedAt',f.updated_at))
      INTO points FROM bt_cp04_write_private.components c
      LEFT JOIN LATERAL bt_cp04_write_private.finding(w,o,v,c.category) f ON true
      WHERE c.id NOT IN ('general-diagnosis','finding-history');
  RETURN jsonb_build_object('mode','cp04-write-v1','points',points,
    'generalRevision',bt_cp04_write_private.revision(w,o,'general-diagnosis',gate.epoch,touched),
    'historyRevision',bt_cp04_write_private.revision(w,o,'finding-history',gate.epoch,touched));
END $$;

CREATE FUNCTION bt_cp04_write_private.operation(w uuid,o uuid,v uuid,i text, op uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE answer jsonb;
BEGIN
  -- Same lock order as apply. Read the receipt only after current authorization.
  PERFORM 1 FROM bt_cp04_write_private.orders WHERE workshop_id=w AND order_id=o FOR SHARE;
  PERFORM bt_cp04_write_private.authorize(w);
  IF NOT EXISTS(SELECT 1 FROM public.work_orders x WHERE (x.workshop_id,x.id,x.vehicle_id)=(w,o,v))
  THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  SELECT r.result INTO answer FROM bt_cp04_write_private.receipts r WHERE r.workshop_id=w AND r.actor_id=auth.uid()
    AND (r.order_id,r.vehicle_id,r.component,r.operation_id)=(o,v,i,op);
  RETURN coalesce(answer,jsonb_build_object('status','unknown','operationId',op));
END $$;

CREATE FUNCTION bt_cp04_write_private.apply(w uuid,o uuid,v uuid,i text,op uuid,expected text,change jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE g bt_cp04_write_private.orders; ord public.work_orders; old public.inspection_findings;
  prior bt_cp04_write_private.receipts; kind text:=change->>'kind'; normalized_note text; state text:=change->>'state';
  category_name text; hash bytea; answer jsonb; revision text; actor uuid; gid uuid; role_name text; done text; before_enabled boolean; target_at timestamptz; history_point text;
  trim_chars text:=U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF';
BEGIN
  SELECT enabled INTO before_enabled FROM bt_cp04_write_private.orders WHERE workshop_id=w AND order_id=o;
  IF before_enabled THEN
    SELECT * INTO g FROM bt_cp04_write_private.orders WHERE workshop_id=w AND order_id=o FOR UPDATE;
  ELSE
    SELECT * INTO g FROM bt_cp04_write_private.orders WHERE workshop_id=w AND order_id=o FOR SHARE;
    IF g.enabled THEN
      RAISE EXCEPTION 'BT_CP04_RETRY_MODE_CHANGE' USING ERRCODE='40001';
    END IF;
  END IF;
  role_name:=bt_cp04_write_private.authorize(w);
  actor:=auth.uid();
  SELECT * INTO ord FROM public.work_orders x WHERE (x.workshop_id,x.id,x.vehicle_id)=(w,o,v);
  IF ord.id IS NULL OR g.order_id IS NULL THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  SELECT c.category INTO category_name FROM bt_cp04_write_private.components c WHERE c.id=i;
  IF category_name IS NULL OR op IS NULL OR op::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    OR expected IS NULL OR expected !~ '^[a-f0-9-]{36}\.[0-9]{1,19}$'
    OR kind IS NULL OR pg_catalog.jsonb_typeof(change)<>'object'
    OR length(change::text)>24000
  THEN RAISE EXCEPTION 'BT_CP04_INPUT' USING ERRCODE='22023'; END IF;
  IF kind='general' AND i='general-diagnosis' AND state IN ('ok','attention','not_checked')
      AND jsonb_typeof(change->'category')='string' AND jsonb_typeof(change->'note')='string'
      AND change - ARRAY['kind','state','category','note'] = '{}'::jsonb THEN
    category_name:=btrim(change->>'category',trim_chars);
    normalized_note:=nullif(btrim(change->>'note',trim_chars),'');
    IF length(category_name) NOT BETWEEN 2 AND 80 OR category_name LIKE 'Multipunto · %'
       OR (state='attention' AND normalized_note IS NULL)
    THEN RAISE EXCEPTION 'BT_CP04_INPUT' USING ERRCODE='22023'; END IF;
  ELSIF kind='mark' AND i NOT IN ('general-diagnosis','finding-history') AND state IN ('ok','attention','immediate','unreviewed')
    AND jsonb_typeof(change->'note')='string' AND change - ARRAY['kind','state','note'] = '{}'::jsonb
  THEN
    normalized_note:=nullif(btrim(change->>'note',trim_chars),'');
    IF state='ok' AND normalized_note='Detalle técnico pendiente de completar' THEN normalized_note:=NULL; END IF;
    IF state='unreviewed' THEN normalized_note:=NULL; END IF;
    IF state IN ('attention','immediate') AND normalized_note IS NULL THEN RAISE EXCEPTION 'BT_CP04_NOTE' USING ERRCODE='22023'; END IF;
    IF state='immediate' THEN normalized_note:='PRIORIDAD INMEDIATA: '||normalized_note; END IF;
  ELSIF kind='note' AND jsonb_typeof(change->'note')='string'
      AND i<>'general-diagnosis' AND change - ARRAY['kind','findingId','note','expectedFindingUpdatedAt'] = '{}'::jsonb
  THEN
    normalized_note:=nullif(btrim(change->>'note',trim_chars),''); gid:=(change->>'findingId')::uuid;
  ELSIF kind='resolve' AND jsonb_typeof(change->'resolved')='boolean'
      AND i<>'general-diagnosis' AND change - ARRAY['kind','findingId','resolved','expectedFindingUpdatedAt'] = '{}'::jsonb
  THEN
    gid:=(change->>'findingId')::uuid;
    done:=CASE WHEN (change->>'resolved')::boolean THEN 'resolved' ELSE 'pending' END;
  ELSE RAISE EXCEPTION 'BT_CP04_INPUT' USING ERRCODE='22023'; END IF;
  IF i='finding-history' THEN
    target_at:=(change->>'expectedFindingUpdatedAt')::timestamptz;
  END IF;
  IF (kind IN ('note','resolve') AND gid IS NULL) OR length(normalized_note)>2000
    OR (i='finding-history' AND (target_at IS NULL OR NOT isfinite(target_at)))
    OR (i<>'finding-history' AND change ? 'expectedFindingUpdatedAt')
  THEN RAISE EXCEPTION 'BT_CP04_INPUT' USING ERRCODE='22023'; END IF;
  IF i IN ('general-diagnosis','finding-history') THEN
    hash:=sha256(convert_to(jsonb_build_array('cp04-write-v1',w,o,v,i,expected,kind,state,category_name,normalized_note,gid,done,extract(epoch FROM target_at))::text,'UTF8'));
  ELSE
    hash:=sha256(convert_to(jsonb_build_array('cp04-write-v1',w,o,v,i,expected,kind,state,normalized_note,gid,done)::text,'UTF8'));
  END IF;
  -- Scope-level ID lock also serializes attempts reusing the same ID on other OTs.
  PERFORM pg_advisory_xact_lock(hashtextextended('bt-cp04-op:'||w||':'||actor||':'||op,0));
  SELECT * INTO prior FROM bt_cp04_write_private.receipts r WHERE r.workshop_id=w AND r.actor_id=actor AND r.operation_id=op;
  IF FOUND THEN
    IF prior.digest<>hash THEN RAISE EXCEPTION 'BT_CP04_OPERATION_CONFLICT' USING ERRCODE='23505'; END IF;
    RETURN prior.result;
  END IF;
  IF NOT g.enabled THEN RETURN jsonb_build_object('status','unavailable','operationId',op); END IF;
  ord:=bt_cp04_write_private.lock_order(w,o,v);
  -- The live session may reach its time limit while waiting for lifecycle.
  role_name:=bt_cp04_write_private.authorize(w);
  IF ord.id IS NULL OR NOT EXISTS(SELECT 1 FROM public.work_orders x WHERE (x.workshop_id,x.id,x.vehicle_id)=(w,o,v))
    THEN RAISE EXCEPTION 'BT_CP04_DENIED' USING ERRCODE='42501'; END IF;
  revision:=bt_cp04_write_private.revision(w,o,i,g.epoch,ord.updated_at);
  IF revision<>expected THEN
    answer:=jsonb_build_object('status','conflict','operationId',op,'revision',revision);
  ELSE
    IF i='finding-history' THEN
      SELECT * INTO old FROM public.inspection_findings f WHERE (f.workshop_id,f.order_id,f.vehicle_id,f.id)=(w,o,v,gid);
    ELSE
      old:=bt_cp04_write_private.finding(w,o,v,category_name);
    END IF;
    IF i='finding-history' AND old.id IS NOT NULL AND old.updated_at<>target_at THEN
      answer:=jsonb_build_object('status','conflict','operationId',op,'revision',revision);
    ELSIF ord.cancelled_at IS NOT NULL OR coalesce(ord.intake_phase,'received')<>'received'
      OR (ord.status IN ('ready','closed') AND (kind<>'resolve' OR role_name NOT IN ('owner','admin')))
      OR (kind IN ('note','resolve') AND old.id IS DISTINCT FROM gid)
      OR (kind='note' AND (old.resolution='resolved' OR (old.result='attention' AND normalized_note IS NULL)))
      OR (kind='resolve' AND (old.result IS DISTINCT FROM 'attention' OR old.resolution=done))
    THEN answer:=jsonb_build_object('status','rejected','operationId',op,'revision',revision);
    ELSE
      -- The enclosing transaction owns all effects. Any original trigger/RLS
      -- denial aborts the mutation and receipt together; no guessed terminal outcome.
      IF kind IN ('mark','general') THEN
        INSERT INTO public.inspection_findings(workshop_id,order_id,vehicle_id,category,result,note,resolution,created_at)
          VALUES (w,o,v,category_name,CASE state WHEN 'unreviewed' THEN 'not_checked' WHEN 'immediate' THEN 'attention' ELSE state END,
            normalized_note,CASE WHEN state IN ('ok','unreviewed','not_checked') THEN 'not_applicable' ELSE 'pending' END,
            greatest(clock_timestamp(),old.created_at+interval '1 microsecond'))
          RETURNING id INTO gid;
      ELSIF kind='note' THEN
        UPDATE public.inspection_findings f SET note=normalized_note WHERE f.workshop_id=w AND f.id=gid RETURNING id INTO STRICT gid;
      ELSE
        UPDATE public.inspection_findings f SET resolution=done WHERE f.workshop_id=w AND f.id=gid RETURNING id INTO STRICT gid;
      END IF;
      INSERT INTO bt_cp04_write_private.revisions AS r (workshop_id,order_id,component,sequence)
        VALUES (w,o,i,1) ON CONFLICT (workshop_id,order_id,component) DO UPDATE SET sequence=r.sequence+1;
      IF i='finding-history' THEN
        SELECT c.id INTO history_point FROM bt_cp04_write_private.components c
          WHERE c.category=old.category AND c.id NOT IN ('general-diagnosis','finding-history');
        IF history_point IS NOT NULL THEN
          INSERT INTO bt_cp04_write_private.revisions AS r (workshop_id,order_id,component,sequence)
            VALUES (w,o,history_point,1) ON CONFLICT (workshop_id,order_id,component) DO UPDATE SET sequence=r.sequence+1;
        END IF;
      END IF;
      answer:=jsonb_build_object('status','applied','operationId',op,'findingId',gid,
        'revision',bt_cp04_write_private.revision(w,o,i,g.epoch,ord.updated_at));
    END IF;
  END IF;
  INSERT INTO bt_cp04_write_private.receipts(workshop_id,actor_id,operation_id,order_id,vehicle_id,component,digest,result)
    VALUES(w,actor,op,o,v,i,hash,answer);
  RETURN answer;
END $$;

-- Dedicated executor inherits authenticated RLS. Its role is never granted
-- to API callers. Private helpers stay outside PostgREST's exposed schemas.
GRANT bt_cp04_write_executor TO postgres WITH SET TRUE GRANTED BY postgres;
GRANT bt_cp04_write_executor TO postgres WITH INHERIT TRUE GRANTED BY postgres;
GRANT CREATE ON SCHEMA bt_cp04_write_private TO bt_cp04_write_executor;
ALTER FUNCTION bt_cp04_write_private.capabilities(uuid,uuid,uuid) OWNER TO bt_cp04_write_executor;
ALTER FUNCTION bt_cp04_write_private.operation(uuid,uuid,uuid,text,uuid) OWNER TO bt_cp04_write_executor;
ALTER FUNCTION bt_cp04_write_private.apply(uuid,uuid,uuid,text,uuid,text,jsonb) OWNER TO bt_cp04_write_executor;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA bt_cp04_write_private FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_cp04_write_private.legacy_lock(uuid,uuid) TO authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_cp04_write_private.authorize(uuid),
  bt_cp04_write_private.finding(uuid,uuid,uuid,text),bt_cp04_write_private.revision(uuid,uuid,text,uuid,timestamptz),
  bt_cp04_write_private.lock_order(uuid,uuid,uuid)
  TO bt_cp04_write_executor;
GRANT EXECUTE ON FUNCTION bt_cp04_write_private.capabilities(uuid,uuid,uuid),
  bt_cp04_write_private.operation(uuid,uuid,uuid,text,uuid),
  bt_cp04_write_private.apply(uuid,uuid,uuid,text,uuid,text,jsonb) TO authenticated;

CREATE FUNCTION public.bt_cp04_write_capabilities_v1(p_workshop uuid,p_order uuid,p_vehicle uuid) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
  SELECT bt_cp04_write_private.capabilities(p_workshop,p_order,p_vehicle)
$$;
CREATE FUNCTION public.bt_cp04_write_operation_v1(p_workshop uuid,p_order uuid,p_vehicle uuid,p_component text,p_operation uuid) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
  SELECT bt_cp04_write_private.operation(p_workshop,p_order,p_vehicle,p_component,p_operation)
$$;
CREATE FUNCTION public.bt_cp04_write_apply_v1(p_workshop uuid,p_order uuid,p_vehicle uuid,p_component text,p_operation uuid,p_expected text,p_change jsonb) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
  SELECT bt_cp04_write_private.apply(p_workshop,p_order,p_vehicle,p_component,p_operation,p_expected,p_change)
$$;
REVOKE ALL ON FUNCTION public.bt_cp04_write_capabilities_v1(uuid,uuid,uuid),
  public.bt_cp04_write_operation_v1(uuid,uuid,uuid,text,uuid),
  public.bt_cp04_write_apply_v1(uuid,uuid,uuid,text,uuid,text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.bt_cp04_write_capabilities_v1(uuid,uuid,uuid),
  public.bt_cp04_write_operation_v1(uuid,uuid,uuid,text,uuid),
  public.bt_cp04_write_apply_v1(uuid,uuid,uuid,text,uuid,text,jsonb) TO authenticated;
REVOKE CREATE ON SCHEMA bt_cp04_write_private FROM bt_cp04_write_executor;
REVOKE bt_cp04_write_executor FROM postgres GRANTED BY postgres;
COMMIT;
