#!/usr/bin/env bash
# Exact existing baseline preparation, only new delta assertions. No hosted calls.
set -euo pipefail
cd "$(dirname "$0")/.."
export BT_MPF_LAB="${BT_MPF_LAB:-bt-mpf-branding-delta-$$}"
export BT_BRANDING_DELTA_EVIDENCE="${BT_BRANDING_DELTA_EVIDENCE:-/tmp/bt-branding-delta-evidence}"
export BT_PLAN04BC_EVIDENCE_DIR="$BT_BRANDING_DELTA_EVIDENCE"
mkdir -p "$BT_BRANDING_DELTA_EVIDENCE"
if [[ "${BT_BRANDING_DELTA_REUSE_LAB:-}" != true ]];then
 bash scripts/security/prepare-multipunto-final-lab.sh
 run_sql(){ docker exec -i "$BT_MPF_LAB" psql -X -q -v ON_ERROR_STOP=1 -U postgres -d bytetorque; }
 for file in docs/sql/BT_MULTIPUNTO_FINAL_01B_POLICY_CANDIDATE.sql docs/sql/BT_MULTIPUNTO_FINAL_01B_DELTA_01_POLICY_CANDIDATE.sql docs/sql/BT_MULTIPUNTO_FINAL_01B_DELTA_01_CANDIDATE.sql docs/sql/BT_MULTIPUNTO_PDF_FIX_01_CI_FIX_01_POLICY_CANDIDATE.sql;do run_sql < "$file" >> "$BT_BRANDING_DELTA_EVIDENCE/schema.log" 2>&1;done
 { printf '%s\n' "SET bt_multipunto_pdf.external_barrier='verified';";cat docs/sql/BT_MULTIPUNTO_PDF_FIX_01_CANDIDATE.sql; } | run_sql >> "$BT_BRANDING_DELTA_EVIDENCE/schema.log" 2>&1
 run_sql < docs/sql/BT_WORKSHOP_BRANDING_01_CANDIDATE.sql >> "$BT_BRANDING_DELTA_EVIDENCE/schema.log" 2>&1
 python scripts/security/seed-multipunto-final-lab.py > "$BT_BRANDING_DELTA_EVIDENCE/seed.log"
fi
node --input-type=module - <<'JS'
import {build} from 'rolldown';await build({input:'tests/branding/deltaIntegration.ts',platform:'node',output:{file:process.env.BT_BRANDING_DELTA_EVIDENCE+'/integration.mjs',format:'es'}})
JS
if [[ "${BT_BRANDING_DELTA_RUNTIME:-node}" == deno ]];then
 "${DENO_BIN:-deno}" run --no-remote --cached-only --no-npm --allow-read="$PWD,$BT_BRANDING_DELTA_EVIDENCE,/tmp/bt-mpf-fixture.json" --allow-write="$BT_BRANDING_DELTA_EVIDENCE" --allow-run=docker --allow-env "$BT_BRANDING_DELTA_EVIDENCE/integration.mjs"
else
 node "$BT_BRANDING_DELTA_EVIDENCE/integration.mjs"
fi
