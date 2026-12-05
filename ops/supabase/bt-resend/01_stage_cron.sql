-- Run as the project database administrator only in the approved installation window.
-- Prerequisites: Supabase Cron, pg_net and Vault available. No secrets in this file.
BEGIN;
DO $stage$
DECLARE
  entry record;
  id bigint;
  origin_pattern constant text := '^https://[a-z0-9]{20}[.]supabase[.]co$';
  jwt_pattern constant text := '^eyJ[A-Za-z0-9_-]+[.]eyJ[A-Za-z0-9_-]+[.][A-Za-z0-9_-]+$';
  key_pattern constant text := '^[A-Za-z0-9_-]{43}$';
  contract_key text;
  email_key text;
  call_edge constant text := $command$
    WITH settings AS (
      SELECT
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'bt_resend_edge_origin') AS origin,
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'bt_resend_service_jwt') AS jwt,
        (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = %L) AS worker_key
    )
    SELECT net.http_post(
      url := origin || %L,
      headers := jsonb_build_object('Authorization', 'Bearer ' || jwt, 'Content-Type', 'application/json', %L, worker_key),
      body := '{}'::jsonb,
      timeout_milliseconds := 60000
    )
    FROM settings WHERE origin ~ %L AND jwt ~ %L AND worker_key ~ %L
  $command$;
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname IN ('bt-resend-email-v1','bt-resend-terms-v1')) THEN
    RAISE EXCEPTION 'BT_RESEND_CRON_ALREADY_EXISTS';
  END IF;

  SELECT decrypted_secret INTO STRICT email_key FROM vault.decrypted_secrets WHERE name = 'bt_resend_email_worker_key';
  SELECT decrypted_secret INTO STRICT contract_key FROM vault.decrypted_secrets WHERE name = 'bt_resend_terms_worker_key';
  IF NOT coalesce(email_key ~ key_pattern AND contract_key ~ key_pattern AND email_key <> contract_key, false)
    OR NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'bt_resend_edge_origin' AND decrypted_secret ~ origin_pattern)
    OR NOT EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'bt_resend_service_jwt' AND decrypted_secret ~ jwt_pattern)
  THEN
    RAISE EXCEPTION 'BT_RESEND_CRON_CONFIGURATION';
  END IF;

  FOR entry IN
    SELECT * FROM (VALUES
      ('bt-resend-email-v1','*/5 * * * *','bt_resend_email_worker_key','/functions/v1/bt-email-worker','x-bt-email-worker'),
      ('bt-resend-terms-v1','2-59/5 * * * *','bt_resend_terms_worker_key','/functions/v1/bt-pilot-terms-worker','x-bt-terms-worker')
    ) AS jobs(name, schedule, secret_name, path, header)
  LOOP
    id := cron.schedule(entry.name, entry.schedule,
      format(call_edge, entry.secret_name, entry.path, entry.header, origin_pattern, jwt_pattern, key_pattern));
    PERFORM cron.alter_job(id, active := false);
  END LOOP;
END
$stage$;
COMMIT;

SELECT jobid, jobname, schedule, active FROM cron.job
WHERE jobname IN ('bt-resend-email-v1','bt-resend-terms-v1') ORDER BY jobname;
