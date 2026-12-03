-- Read-only verification. Call only inside the newly restored, network-none database.
BEGIN READ ONLY;
DO $email$
BEGIN
 IF to_regnamespace('bt_email_private') IS NULL THEN RETURN; END IF;
 IF 7<>(SELECT count(*) FROM pg_catalog.pg_class WHERE relnamespace='bt_email_private'::regnamespace
  AND relname IN ('control','source','outbox','debit','mail_events','recipient_proof','resend_events')
  AND relkind='r' AND relrowsecurity AND relforcerowsecurity)
 THEN RAISE EXCEPTION 'EMAIL_RESTORE_SCHEMA'; END IF;
 IF EXISTS (SELECT 1 FROM bt_email_private.outbox o LEFT JOIN bt_email_private.debit d ON d.job_id=o.id
   LEFT JOIN bt_commercial_private.consumption c ON c.request_id=o.id
   WHERE (o.state IN ('unknown','sent') AND (d.job_id IS NULL OR d.released))
   OR (d.job_id IS NOT NULL AND d.workshop_id IS DISTINCT FROM o.workshop_id)
   OR (d.job_id IS NOT NULL AND o.kind<>'registration' AND
       (c.request_id IS NULL OR c.capability<>'email' OR c.workshop_id<>o.workshop_id OR
        c.resource_id<>o.revision_id OR c.snapshot_hash IS DISTINCT FROM o.payload->>'wireHash'
        OR d.released IS DISTINCT FROM (c.state='failed')))
   OR (d.job_id IS NOT NULL AND o.kind='registration' AND c.request_id IS NOT NULL)
   OR (o.state='sent' AND o.provider_id IS NULL))
 THEN RAISE EXCEPTION 'EMAIL_RESTORE_LEDGER'; END IF;
 IF EXISTS (SELECT 1 FROM bt_email_private.outbox o LEFT JOIN bt_email_private.recipient_proof p
   ON p.id::text=o.payload->>'proofId'
   WHERE o.state IN ('unknown','sent') AND (
     p.id IS NULL OR (o.workshop_id,o.revision_id,o.document_id,o.kind) IS DISTINCT FROM
       (p.workshop_id,p.revision_id,p.document_id,p.kind) OR p.recipient IS DISTINCT FROM o.payload->>'recipient'
       OR p.source_hash IS DISTINCT FROM o.payload->>'sourceHash' OR p.subject_id::text IS DISTINCT FROM o.payload->>'subjectId'
       OR p.notice_version IS DISTINCT FROM o.payload->>'noticeVersion'))
 THEN RAISE EXCEPTION 'EMAIL_RESTORE_PROOF'; END IF;
 IF EXISTS (SELECT 1 FROM bt_email_private.resend_events e JOIN bt_email_private.outbox o ON o.id=e.job_id
   WHERE e.provider_id IS DISTINCT FROM o.provider_id OR e.wire_hash IS DISTINCT FROM o.payload->>'wireHash')
 THEN RAISE EXCEPTION 'EMAIL_RESTORE_EVENT'; END IF;
 IF to_regprocedure('public.bt_email_challenge_work(text)') IS NOT NULL THEN
  IF to_regclass('bt_email_private.recipient_challenge') IS NULL OR NOT EXISTS(
    SELECT 1 FROM pg_catalog.pg_class WHERE oid=to_regclass('bt_email_private.recipient_challenge')
    AND relrowsecurity AND relforcerowsecurity) THEN RAISE EXCEPTION 'EMAIL_RESTORE_CHALLENGE_SCHEMA'; END IF;
  IF EXISTS (SELECT 1 FROM bt_email_private.recipient_challenge c
    LEFT JOIN bt_email_private.recipient_proof p ON p.id=c.consent_id
    LEFT JOIN bt_selfreg_private.privacy_acceptances a ON a.workshop_id=c.workshop_id AND a.submission_id=c.document_id
    WHERE (c.state IN ('authorized','complete') AND (p.id IS NULL
      OR p.mailbox_evidence_id IS DISTINCT FROM c.mailbox_id OR p.authorization_evidence_id IS DISTINCT FROM c.consent_id
      OR p.verified_at IS DISTINCT FROM c.mailbox_at OR p.authorized_at IS DISTINCT FROM c.consent_at
      OR c.consent_terms IS DISTINCT FROM 'BT-EMAIL-COMMUNICATION-1'
      OR (p.workshop_id,p.revision_id,p.document_id,p.kind,p.subject_id,p.recipient,p.source_hash,p.notice_version)
         IS DISTINCT FROM (c.workshop_id,c.revision_id,c.document_id,c.kind,c.subject_id,c.recipient,c.source_hash,c.notice_version)))
     OR (c.kind='registration' AND (a.submission_id IS NULL OR a.version IS DISTINCT FROM c.notice_version)))
  THEN RAISE EXCEPTION 'EMAIL_RESTORE_CHALLENGE_SCOPE'; END IF;
 END IF;
END
$email$;
ROLLBACK;
