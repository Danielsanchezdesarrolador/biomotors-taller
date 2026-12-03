-- Run after restoring an exact backup into a PostgreSQL instance without network.
BEGIN READ ONLY;
DO $pilot$
BEGIN
 IF to_regnamespace('bt_pilot_terms_private') IS NOT NULL THEN
  IF 7<>(SELECT count(*) FROM pg_catalog.pg_class WHERE relnamespace='bt_pilot_terms_private'::regnamespace
   AND relname IN ('offers','controls','acceptances','deliveries','dispatch_channels','remittances','remittance_events')
   AND relkind='r' AND relrowsecurity) THEN RAISE EXCEPTION 'PILOT_RESTORE_TERMS_SCOPE'; END IF;
  IF EXISTS (SELECT 1 FROM bt_pilot_terms_private.acceptances a
    JOIN bt_pilot_terms_private.offers o ON (o.workshop_id,o.id)=(a.workshop_id,a.offer_id)
    LEFT JOIN bt_pilot_terms_private.remittances q ON q.receipt_id=a.id
    LEFT JOIN bt_pilot_terms_private.deliveries d ON d.acceptance_id=a.id
    WHERE a.actor IS DISTINCT FROM o.representative OR
     a.confirmation_sha IS DISTINCT FROM bt_pilot_terms_private.sha(a.confirmation) OR
     (q.receipt_id IS NULL AND d.acceptance_id IS NULL) OR
     (d.acceptance_id IS NOT NULL AND d.confirmation_sha IS DISTINCT FROM a.confirmation_sha) OR
     (q.state='delivered' AND (d.acceptance_id IS NULL OR q.provider_id IS NULL)) OR
     (d.recorded_by IS NULL AND d.acceptance_id IS NOT NULL AND NOT EXISTS (
       SELECT 1 FROM bt_pilot_terms_private.remittance_events e
       WHERE e.channel=q.channel AND e.receipt_id=q.receipt_id AND e.outcome='delivered'
       AND d.evidence_ref='contract-event:'||bt_pilot_terms_private.sha(jsonb_build_array(e.channel,e.event_id,e.evidence_sha)::text))))
  THEN RAISE EXCEPTION 'PILOT_RESTORE_TERMS_PROOF'; END IF;
  IF EXISTS (SELECT 1 FROM bt_pilot_terms_private.remittances q
    JOIN bt_pilot_terms_private.acceptances a ON a.id=q.receipt_id
    WHERE q.state<>'queued' AND (
     q.wire_hash IS DISTINCT FROM bt_pilot_terms_private.sha(jsonb_build_object('purpose','contract_confirmation',
      'workshopId',a.workshop_id,'receiptId',a.id,'confirmationSha',a.confirmation_sha,'recipient',a.recipient_email,
      'channel',q.channel,'idempotencyKey','bt-contract-'||a.id::text)::text)
     OR (q.state IN ('accepted','delivered') AND q.provider_id IS NULL)))
  THEN RAISE EXCEPTION 'PILOT_RESTORE_TERMS_WIRE'; END IF;
  IF EXISTS (SELECT 1 FROM bt_pilot_terms_private.remittance_events e
    JOIN bt_pilot_terms_private.remittances q ON q.receipt_id=e.receipt_id
    WHERE q.channel IS DISTINCT FROM e.channel OR q.provider_id IS NULL)
  THEN RAISE EXCEPTION 'PILOT_RESTORE_TERMS_EVENT'; END IF;
 END IF;

 IF to_regnamespace('bt_cp04_write_private') IS NOT NULL THEN
  IF 4<>(SELECT count(*) FROM pg_catalog.pg_class WHERE relnamespace='bt_cp04_write_private'::regnamespace
   AND relname IN ('orders','components','revisions','receipts') AND relkind='r')
  THEN RAISE EXCEPTION 'PILOT_RESTORE_MOBILE_SCOPE'; END IF;
  IF EXISTS (SELECT 1 FROM bt_cp04_write_private.receipts r LEFT JOIN public.work_orders o
   ON (o.workshop_id,o.id,o.vehicle_id)=(r.workshop_id,r.order_id,r.vehicle_id)
   WHERE o.id IS NULL OR r.result->>'operationId' IS DISTINCT FROM r.operation_id::text
   OR coalesce(r.result->>'status','') NOT IN ('applied','conflict','rejected'))
  THEN RAISE EXCEPTION 'PILOT_RESTORE_MOBILE_RECEIPT'; END IF;
 END IF;
END
$pilot$;
ROLLBACK;
