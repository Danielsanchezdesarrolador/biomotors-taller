#!/usr/bin/env bash
# Reuse PLAN04BC schema preparation; do not execute its historical assertions.
set -euo pipefail
cd "$(dirname "$0")/.."
evidence="${BT_BRANDING_EVIDENCE:-/tmp/bt-branding-evidence}"
mkdir -p "$evidence"
setup="$evidence/schema-setup.sh"
python - "$setup" <<'PY'
import sys
s=open('scripts/security/verify-plan04bc-pilot-local.sh').read().split('node scripts/build-plan04bc-lab.mjs')[0]
s=s.replace('cd "$(dirname "$0")/../.."','cd '+repr(__import__('os').getcwd())).replace('lab="bt-plan04bc-$$"','lab="bt-branding-$$"').replace('${BT_PLAN04BC_EVIDENCE_DIR:-/tmp/bt-plan04bc-evidence}','${BT_BRANDING_EVIDENCE:-/tmp/bt-branding-evidence}')
s+='\npsql_lab < docs/sql/BT_WORKSHOP_BRANDING_01_CANDIDATE.sql >> "$evidence/schema.log" 2>&1\nBT_BRANDING_LAB="$lab" BT_BRANDING_EVIDENCE="$evidence" node "$evidence/branding-lab.mjs"\nBT_BRANDING_LAB="$lab" BT_BRANDING_EVIDENCE="$evidence" python scripts/backup/test_branding_recovery.py\n'
open(sys.argv[1],'w').write(s)
PY
node --input-type=module - "$evidence/branding-lab.mjs" <<'JS'
import {build} from 'rolldown';await build({input:'tests/branding/sqlLab.ts',platform:'node',output:{file:process.argv[2],format:'es'}})
JS
bash "$setup"
