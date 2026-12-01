-- DESIGN CANDIDATE / synthetic persistence only, NOT installation-ready.
-- No existing table/function/RLS changed. No API or role gets access.
-- Atomic CP03 admission binding and ZD acceptance are separate integration gates.
BEGIN;
SET LOCAL lock_timeout='2s';
CREATE SCHEMA bt_selfreg_private;
REVOKE ALL ON SCHEMA bt_selfreg_private FROM PUBLIC,anon,authenticated;
CREATE TABLE bt_selfreg_private.links(
 workshop_id uuid NOT NULL REFERENCES public.workshops(id) ON DELETE RESTRICT,
 id uuid NOT NULL DEFAULT gen_random_uuid(),token_sha256 text NOT NULL UNIQUE CHECK(token_sha256 ~ '^[a-f0-9]{64}$'),
 contract_version integer NOT NULL DEFAULT 1 CHECK(contract_version=1),
 expires_at timestamptz NOT NULL,revoked_at timestamptz,max_uses integer NOT NULL CHECK(max_uses BETWEEN 1 AND 100),
 uses integer NOT NULL DEFAULT 0 CHECK(uses>=0 AND uses<=max_uses),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(workshop_id,id),CHECK(expires_at>created_at AND expires_at<=created_at+interval '7 days')
);
CREATE TABLE bt_selfreg_private.inbox(
 workshop_id uuid NOT NULL,id uuid NOT NULL DEFAULT gen_random_uuid(),link_id uuid NOT NULL,request_id uuid NOT NULL,
 payload_sha256 text NOT NULL CHECK(payload_sha256 ~ '^[a-f0-9]{64}$'),
 payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object' AND octet_length(payload::text)<=8192),
 contract_version integer NOT NULL DEFAULT 1 CHECK(contract_version=1),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN('pending','accepted','rejected')),
 revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 customer_id uuid,vehicle_id uuid,created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(workshop_id,id),UNIQUE(workshop_id,link_id,request_id),
 FOREIGN KEY(workshop_id,link_id) REFERENCES bt_selfreg_private.links(workshop_id,id) ON DELETE RESTRICT,
 FOREIGN KEY(workshop_id,customer_id) REFERENCES public.customers(workshop_id,id) ON DELETE RESTRICT,
 FOREIGN KEY(workshop_id,vehicle_id) REFERENCES public.vehicles(workshop_id,id) ON DELETE RESTRICT,
 CHECK((status='accepted' AND customer_id IS NOT NULL AND vehicle_id IS NOT NULL) OR (status<>'accepted' AND customer_id IS NULL AND vehicle_id IS NULL))
);
CREATE INDEX bt_selfreg_review_queue ON bt_selfreg_private.inbox(workshop_id,created_at,id) WHERE status='pending';
-- Proposed identity sidecar; old CP03 record shape is unchanged. Never public lookup.
CREATE TABLE bt_selfreg_private.customer_identity(
 workshop_id uuid NOT NULL,customer_id uuid NOT NULL,rut_key text NOT NULL CHECK(rut_key ~ '^[1-9][0-9]{6,7}-[0-9K]$'),
 reviewed_by uuid NOT NULL,reviewed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(workshop_id,customer_id),UNIQUE(workshop_id,rut_key),
 FOREIGN KEY(workshop_id,customer_id) REFERENCES public.customers(workshop_id,id) ON DELETE RESTRICT
);
CREATE TABLE bt_selfreg_private.events(
 workshop_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(),submission_id uuid NOT NULL,
 actor_id uuid NOT NULL,kind text NOT NULL CHECK(kind IN('corrected','accepted','rejected')),
 command_id uuid NOT NULL,at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(workshop_id,id),UNIQUE(workshop_id,command_id),
 FOREIGN KEY(workshop_id,submission_id) REFERENCES bt_selfreg_private.inbox(workshop_id,id) ON DELETE RESTRICT
);
ALTER TABLE bt_selfreg_private.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.customer_identity ENABLE ROW LEVEL SECURITY;
ALTER TABLE bt_selfreg_private.events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA bt_selfreg_private FROM PUBLIC,anon,authenticated;
-- No policies/grants until reviewed gateway and authoritative session/plan binding.
-- NOT a public RPC. Called only in this proposal's owner-only isolated tests.
CREATE FUNCTION bt_selfreg_private.enqueue_validated(token_hash text,rid uuid,body jsonb,body_hash text)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE l bt_selfreg_private.links; prior bt_selfreg_private.inbox; result uuid;
BEGIN
 SELECT * INTO l FROM bt_selfreg_private.links WHERE token_sha256=token_hash FOR UPDATE;
 -- Recheck clock after lock wait, not a pre-wait statement timestamp.
 IF l.id IS NULL OR l.revoked_at IS NOT NULL OR l.expires_at<=clock_timestamp() THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 SELECT * INTO prior FROM bt_selfreg_private.inbox WHERE workshop_id=l.workshop_id AND link_id=l.id AND request_id=rid;
 IF FOUND THEN
  IF prior.payload_sha256 IS DISTINCT FROM body_hash OR prior.payload IS DISTINCT FROM body THEN RAISE EXCEPTION 'SELFREG_CONFLICT';END IF;
  RETURN prior.id;
 END IF;
 IF l.uses>=l.max_uses THEN RAISE EXCEPTION 'SELFREG_UNAVAILABLE';END IF;
 INSERT INTO bt_selfreg_private.inbox(workshop_id,link_id,request_id,payload,payload_sha256) VALUES(l.workshop_id,l.id,rid,body,body_hash) RETURNING id INTO result;
 UPDATE bt_selfreg_private.links SET uses=uses+1 WHERE workshop_id=l.workshop_id AND id=l.id;
 RETURN result;
END$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.enqueue_validated(text,uuid,jsonb,text) FROM PUBLIC,anon,authenticated;
COMMIT;
