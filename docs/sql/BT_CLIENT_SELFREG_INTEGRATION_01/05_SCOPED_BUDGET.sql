-- Candidate only. Keep the existing budgets schema and historical rows.
BEGIN;
SET LOCAL lock_timeout='2s';
ALTER TABLE bt_selfreg_private.budgets
 DROP CONSTRAINT budgets_purpose_check, DROP CONSTRAINT budgets_attempts_check,
 ADD CHECK (purpose IN ('client','link','workshop')),
 ADD CHECK (attempts BETWEEN 1 AND CASE WHEN purpose='workshop' THEN 100 ELSE 10 END);
CREATE FUNCTION bt_selfreg_private.scoped_budget(token_hash text)
RETURNS text LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path='' AS $$
DECLARE target bt_selfreg_private.links; slot timestamptz; used integer;
BEGIN
 IF token_hash IS NULL OR token_hash !~ '^[0-9a-f]{64}$' THEN RETURN 'unavailable'; END IF;
 SELECT * INTO target FROM bt_selfreg_private.links WHERE token_sha256=token_hash;
 IF NOT FOUND OR target.revoked_at IS NOT NULL OR target.expires_at<=clock_timestamp() THEN
  RETURN 'unavailable';
 END IF;
 -- Authorize a known link before creating budget rows. Hold no workshop business lock.
 IF NOT bt_selfreg_private.rate_slot(token_hash,'link') THEN RETURN 'limited'; END IF;
 slot := date_trunc('hour',clock_timestamp(),'UTC');
 INSERT INTO bt_selfreg_private.budgets AS b(bucket,purpose,window_start,attempts)
 VALUES(bt_selfreg_private.digest(to_jsonb('workshop-v2:'||target.workshop_id::text)), 'workshop',slot,1)
 ON CONFLICT(bucket,purpose,window_start) DO UPDATE SET attempts=b.attempts+1 WHERE b.attempts<100
 RETURNING attempts INTO used;
 IF used IS NULL THEN RETURN 'limited'; END IF;
 RETURN 'allowed';
END$$;
CREATE FUNCTION public.bt_selfreg_scoped_budget(token_hash text)
RETURNS text LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path='' AS $$
 SELECT bt_selfreg_private.scoped_budget(token_hash)
$$;
REVOKE ALL ON FUNCTION bt_selfreg_private.scoped_budget(text), public.bt_selfreg_scoped_budget(text)
 FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION bt_selfreg_private.scoped_budget(text), public.bt_selfreg_scoped_budget(text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.bt_selfreg_budget(text,text),bt_selfreg_private.budget(text,text) FROM service_role;
COMMIT;
