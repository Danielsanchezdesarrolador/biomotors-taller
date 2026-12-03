BEGIN;
-- Only the database custodian may ingest a record independently verified by both issuers.
-- These IDs are immutable proofs scoped to one original, never proof of Auth user email.
CREATE UNIQUE INDEX bt_email_mailbox_evidence_once ON bt_email_private.recipient_proof(mailbox_evidence_id);
CREATE UNIQUE INDEX bt_email_authorization_evidence_once ON bt_email_private.recipient_proof(authorization_evidence_id);
CREATE FUNCTION bt_email_private.attach_verified_evidence(p_id uuid,p_kind text,p_record jsonb)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE w uuid:=(p_record->>'workshopId')::uuid; r uuid:=(p_record->>'revisionId')::uuid;
 d uuid:=(p_record->>'documentId')::uuid; subject uuid:=(p_record->>'subjectId')::uuid;
 recipient text:=p_record->>'recipient'; notice text:=p_record->>'noticeVersion'; source_hash text:=p_record->>'sourceHash';
 a timestamptz:=(p_record->>'verifiedAt')::timestamptz; b timestamptz:=(p_record->>'authorizedAt')::timestamptz;
 expiry timestamptz:=(p_record->>'expiresAt')::timestamptz; intake jsonb; source_row bt_email_private.source%ROWTYPE;
BEGIN
 IF p_kind IS NULL OR p_kind NOT IN ('quote','report','handover','registration') OR
  p_record->>'purpose' IS DISTINCT FROM (CASE WHEN p_kind='registration' THEN 'registration' ELSE 'document' END)
  OR a>clock_timestamp() OR b>clock_timestamp() OR expiry<=clock_timestamp()
 THEN RAISE EXCEPTION 'EMAIL_EVIDENCE_SCOPE' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('bt_workshop:'||w::text,0));
 IF p_kind='registration' THEN
   intake:=public.bt_email_intake(w,d);
   IF intake IS NULL OR r<>d OR d<>subject OR intake->>'recipient' IS DISTINCT FROM recipient
    OR intake->>'noticeVersion' IS DISTINCT FROM notice THEN
     RAISE EXCEPTION 'EMAIL_RECEIPT_DENIED' USING ERRCODE='42501';
   END IF;
 ELSE
   IF NOT EXISTS (SELECT 1 FROM public.quote_revisions q JOIN public.quotes root
      ON root.workshop_id=q.workshop_id AND root.id=q.quote_id
      JOIN public.customers c ON c.workshop_id=root.workshop_id AND c.id=root.customer_id
      WHERE q.workshop_id=w AND q.id=r AND c.id=subject AND c.email=recipient
      AND c.archived_at IS NULL AND root.status<>'voided')
   THEN RAISE EXCEPTION 'EMAIL_CONTACT_CHANGED' USING ERRCODE='42501'; END IF;
 END IF;
 INSERT INTO bt_email_private.source(workshop_id,revision_id,document_id,kind,recipient,source_hash,verified,current_source)
 VALUES(w,r,d,p_kind,recipient,source_hash,true,true)
 ON CONFLICT(workshop_id,revision_id,document_id,kind) DO NOTHING;
 SELECT * INTO source_row FROM bt_email_private.source s
 WHERE (s.workshop_id,s.revision_id,s.document_id,s.kind)=(w,r,d,p_kind) FOR UPDATE;
 IF NOT source_row.verified OR NOT source_row.current_source OR source_row.recipient IS DISTINCT FROM recipient
 OR source_row.source_hash IS DISTINCT FROM source_hash THEN RAISE EXCEPTION 'EMAIL_SOURCE_CONFLICT' USING ERRCODE='23505'; END IF;
 INSERT INTO bt_email_private.recipient_proof(id,workshop_id,revision_id,document_id,kind,subject_id,
 recipient,source_hash,notice_version,mailbox_evidence_id,authorization_evidence_id,verified_at,authorized_at,expires_at)
 VALUES(p_id,w,r,d,p_kind,subject,recipient,source_hash,notice,(p_record->>'mailboxEvidenceId')::uuid,
 (p_record->>'authorizationEvidenceId')::uuid,a,b,expiry);
END $$;
REVOKE ALL ON FUNCTION bt_email_private.attach_verified_evidence(uuid,text,jsonb) FROM PUBLIC,anon,authenticated,service_role;
COMMIT;
