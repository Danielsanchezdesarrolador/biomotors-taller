-- Stop future launches without deleting job definitions or in-flight evidence.
BEGIN;
SELECT cron.alter_job(jobid, active := false) FROM cron.job
WHERE jobname IN ('bt-resend-email-v1','bt-resend-terms-v1') AND active;
COMMIT;

SELECT jobid, jobname, schedule, active FROM cron.job
WHERE jobname IN ('bt-resend-email-v1','bt-resend-terms-v1') ORDER BY jobname;
