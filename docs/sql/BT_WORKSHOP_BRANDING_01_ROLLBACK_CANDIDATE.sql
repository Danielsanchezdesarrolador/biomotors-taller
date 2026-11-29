-- CANDIDATE ONLY. Close new access; retain every reference, object and audit row.
-- Coordinate in-flight requests and pins using the reviewed installation runbook.
BEGIN;
UPDATE bt_branding_private.control SET enabled=false,recovery_ready=false WHERE id;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM bt_branding_private.control WHERE id AND NOT enabled AND NOT recovery_ready) THEN RAISE EXCEPTION 'BR_ROLLBACK_NOT_CLOSED';END IF;END $$;
COMMIT;
-- No DROP, DELETE, overwrite, historical rerender or rollback of old document policies.
