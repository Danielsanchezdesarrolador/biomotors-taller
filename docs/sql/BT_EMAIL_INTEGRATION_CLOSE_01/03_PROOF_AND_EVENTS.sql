-- BT-EMAIL-INTEGRATION-01B; candidate only. Apply only to isolated PREP-02 fixture.
-- No hosted migration. No enablement. Existing shared quota/fence bodies unchanged.
BEGIN;

CREATE TABLE bt_email_private.recipient_proof (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 workshop_id uuid NOT NULL,
 revision_id uuid NOT NULL,
 document_id uuid NOT NULL,
 kind text NOT NULL CHECK (kind IN ('quote','report','handover','registration')),
 subject_id uuid NOT NULL,
 recipient text NOT NULL CHECK (length(recipient) BETWEEN 4 AND 254),
 source_hash text NOT NULL CHECK (source_hash ~ '^[a-f0-9]{64}$'),
 notice_version text NOT NULL CHECK (length(notice_version) BETWEEN 1 AND 128),
 mailbox_evidence_id uuid NOT NULL,
 authorization_evidence_id uuid NOT NULL,
 verified_at timestamptz NOT NULL,
 authorized_at timestamptz NOT NULL,
 expires_at timestamptz NOT NULL,
 revoked_at timestamptz,
 CHECK (expires_at > greatest(verified_at,authorized_at)),
 CHECK (mailbox_evidence_id <> authorization_evidence_id),
 FOREIGN KEY (workshop_id,revision_id,document_id,kind)
 REFERENCES bt_email_private.source(workshop_id,revision_id,document_id,kind)
);
ALTER TABLE bt_email_private.recipient_proof ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON bt_email_private.recipient_proof FROM PUBLIC,anon,authenticated,service_role;
-- No proof issuance RPC: trusted authority must be designed and verified separately.
-- A record must bind a verified mailbox and actual authorization to the source hash.
-- subject_id denotes customer for documents and durable intake identity for registration.

CREATE FUNCTION bt_email_private.require_recipient_proof()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE p bt_email_private.recipient_proof%ROWTYPE; t timestamptz;
BEGIN
 IF NEW.state IS DISTINCT FROM 'unknown' OR OLD.state='unknown' THEN RETURN NEW; END IF;
 IF OLD.state IS DISTINCT FROM 'leased' THEN
   RAISE EXCEPTION 'EMAIL_PROOF_TRANSITION_DENIED' USING ERRCODE='42501';
 END IF;
 SELECT * INTO p FROM bt_email_private.recipient_proof q
 WHERE q.id::text=NEW.payload->>'proofId'
 AND (q.workshop_id,q.revision_id,q.document_id,q.kind) =
     (NEW.workshop_id,NEW.revision_id,NEW.document_id,NEW.kind)
 FOR SHARE;
 t:=clock_timestamp();
 IF p.id IS NULL OR p.revoked_at IS NOT NULL OR p.verified_at>t
 OR p.authorized_at>t OR p.expires_at<=t
 OR p.subject_id::text IS DISTINCT FROM NEW.payload->>'subjectId'
 OR p.recipient IS DISTINCT FROM NEW.payload->>'recipient'
 OR p.source_hash IS DISTINCT FROM NEW.payload->>'sourceHash'
 OR p.notice_version IS DISTINCT FROM NEW.payload->>'noticeVersion'
 THEN RAISE EXCEPTION 'EMAIL_PROOF_DENIED' USING ERRCODE='42501'; END IF;
 IF NEW.kind='registration' THEN
  PERFORM 1 FROM bt_selfreg_private.inbox i
  WHERE i.workshop_id=NEW.workshop_id AND i.id=NEW.document_id AND i.id=p.subject_id
    AND i.status='pending' AND i.payload->'consent'='true'::jsonb
    AND i.payload->>'email'=p.recipient AND i.payload->>'noticeVersion'=p.notice_version FOR SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'EMAIL_RECEIPT_DENIED' USING ERRCODE='42501'; END IF;
 ELSE
  PERFORM 1 FROM public.quote_revisions q JOIN public.quotes root
    ON root.workshop_id=q.workshop_id AND root.id=q.quote_id
    JOIN public.customers c ON c.workshop_id=root.workshop_id AND c.id=root.customer_id
    WHERE q.workshop_id=NEW.workshop_id AND q.id=NEW.revision_id
    AND c.id=p.subject_id AND c.email=p.recipient AND c.archived_at IS NULL
    AND root.status<>'voided' FOR SHARE OF q,root,c;
  IF NOT FOUND THEN RAISE EXCEPTION 'EMAIL_CONTACT_CHANGED' USING ERRCODE='42501'; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION bt_email_private.require_recipient_proof() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER bt_email_proof_at_fence BEFORE UPDATE OF state ON bt_email_private.outbox
 FOR EACH ROW EXECUTE FUNCTION bt_email_private.require_recipient_proof();
-- Existing fence's debit/consumption INSERTs and this state UPDATE are one transaction.
-- Proof denial rolls back the entire fence call, not just the status. A revoked proof
-- row conflicts with FOR SHARE until commit. Post-commit/pre-I/O interval remains residual.
-- Worker must treat SQL exception as denied, never send, and resolve leased work safely.

-- Provider acknowledgement must be tied to the already committed fence and wire hash.
-- Keep the existing globally unique outbox.provider_id; no duplicate binding table.
CREATE FUNCTION bt_email_private.bind_resend_ack(p_job uuid,p_wire text,p_provider text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE w uuid; r bt_email_private.outbox%ROWTYPE;
BEGIN
 IF p_provider IS NULL OR length(p_provider) NOT BETWEEN 1 AND 256
 OR p_provider ~ '[[:space:][:cntrl:]]'
 OR coalesce(p_wire,'') !~ '^[a-f0-9]{64}$' THEN RETURN false; END IF;
 SELECT workshop_id INTO w FROM bt_email_private.outbox WHERE id=p_job;
 IF w IS NULL THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT * INTO r FROM bt_email_private.outbox WHERE id=p_job FOR UPDATE;
 IF r.id IS NULL OR r.state NOT IN ('unknown','sent')
 OR r.payload->>'wireHash' IS DISTINCT FROM p_wire
 OR NOT EXISTS (SELECT 1 FROM bt_email_private.debit d WHERE d.job_id=p_job
 AND d.workshop_id=w AND NOT d.released)
 OR (r.kind<>'registration' AND NOT EXISTS (SELECT 1 FROM bt_commercial_private.consumption c WHERE c.request_id=p_job
 AND c.workshop_id=w AND c.capability='email' AND c.state='confirmed'
 AND c.snapshot_hash=p_wire))
 THEN RETURN false; END IF;
 IF r.provider_id IS NOT NULL THEN RETURN r.provider_id=p_provider; END IF;
 UPDATE bt_email_private.outbox SET provider_id=p_provider,state='sent' WHERE id=p_job;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION bt_email_private.bind_resend_ack(uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;

-- Previous mail_events UUID contract preserved, real Svix IDs kept losslessly in a
-- separate append-only receipt relation. No provider event can release a debit or send.
CREATE TABLE bt_email_private.resend_events (
 event_id text PRIMARY KEY CHECK(length(event_id) BETWEEN 1 AND 256 AND event_id !~ '[[:space:][:cntrl:]]'),
 job_id uuid NOT NULL REFERENCES bt_email_private.outbox(id),
 provider_id text NOT NULL,
 wire_hash text NOT NULL CHECK(wire_hash ~ '^[a-f0-9]{64}$'),
 body_sha256 text NOT NULL CHECK(body_sha256 ~ '^[a-f0-9]{64}$'),
 outcome text NOT NULL CHECK(outcome IN ('accepted','delivered','delayed','bounced','complained','suppressed','failed_review')),
 occurred_at timestamptz NOT NULL,
 received_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX ON bt_email_private.resend_events(job_id,occurred_at);
ALTER TABLE bt_email_private.resend_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON bt_email_private.resend_events FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION bt_email_private.record_resend_event(p_event text,p_provider text,p_recipient text,
 p_outcome text,p_occurred timestamptz,p_body_sha text)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE r bt_email_private.outbox%ROWTYPE; prior bt_email_private.resend_events%ROWTYPE; w uuid;
BEGIN
 -- Only a future trusted raw-body signature verifier may call this function.
 IF p_event IS NULL OR length(p_event) NOT BETWEEN 1 AND 256 OR p_event ~ '[[:space:][:cntrl:]]'
 OR p_provider IS NULL OR p_recipient IS NULL OR p_occurred IS NULL
 OR NOT isfinite(p_occurred)
 OR coalesce(p_body_sha,'') !~ '^[a-f0-9]{64}$'
 OR p_outcome IS NULL OR p_outcome NOT IN ('accepted','delivered','delayed','bounced','complained','suppressed','failed_review')
 THEN RETURN 'denied'; END IF;
 SELECT workshop_id INTO w FROM bt_email_private.outbox WHERE provider_id=p_provider;
 IF w IS NULL THEN RETURN 'unbound'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 SELECT * INTO r FROM bt_email_private.outbox WHERE provider_id=p_provider FOR UPDATE;
 IF r.id IS NULL OR r.workshop_id IS DISTINCT FROM w OR r.state NOT IN ('unknown','sent')
 OR r.payload->>'recipient' IS DISTINCT FROM p_recipient
 OR coalesce(r.payload->>'wireHash','') !~ '^[a-f0-9]{64}$'
 OR NOT EXISTS (SELECT 1 FROM bt_email_private.debit d WHERE d.job_id=r.id AND d.workshop_id=w AND NOT d.released)
 THEN RETURN 'denied'; END IF;
 INSERT INTO bt_email_private.resend_events(event_id,job_id,provider_id,wire_hash,body_sha256,outcome,occurred_at)
 VALUES(p_event,r.id,p_provider,r.payload->>'wireHash',p_body_sha,p_outcome,p_occurred)
 ON CONFLICT(event_id) DO NOTHING;
 IF FOUND THEN RETURN 'recorded'; END IF;
 SELECT * INTO prior FROM bt_email_private.resend_events WHERE event_id=p_event;
 IF (prior.job_id,prior.provider_id,prior.wire_hash,prior.body_sha256,prior.outcome,prior.occurred_at)
 IS NOT DISTINCT FROM (r.id,p_provider,r.payload->>'wireHash',p_body_sha,p_outcome,p_occurred)
 THEN RETURN 'replay'; END IF;
 RAISE EXCEPTION 'EMAIL_EVENT_CONFLICT' USING ERRCODE='23505';
END $$;
REVOKE ALL ON FUNCTION bt_email_private.record_resend_event(text,text,text,text,timestamptz,text) FROM PUBLIC,anon,authenticated,service_role;

-- Close obsolete simulated settlement path in this candidate. No real worker privileges
-- granted yet. Preserve function definition and historical receipt; prevent bypass/refunds.
REVOKE EXECUTE ON FUNCTION bt_email_private.settle(uuid,uuid,text,text,text) FROM service_role;
-- All new functions are internal only. Do not expose schema or enable flags.
COMMIT;
