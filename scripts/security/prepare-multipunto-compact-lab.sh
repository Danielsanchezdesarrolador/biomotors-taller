#!/usr/bin/env bash
set -euo pipefail
export BT_MPF_LAB=${BT_MPF_LAB:-bt-mpf-branding-delta-47001}
if docker inspect "$BT_MPF_LAB" >/dev/null 2>&1; then echo "Refusing to replace an existing synthetic lab" >&2; exit 1; fi
export BT_PLAN04BC_EVIDENCE_DIR=${BT_PLAN04BC_EVIDENCE_DIR:-/tmp/bt-compact-evidence/current-setup}
bash scripts/security/prepare-multipunto-final-lab.sh
python - <<'PY'
from pathlib import Path
import subprocess,os
files=['BT_MULTIPUNTO_FINAL_01B_POLICY_CANDIDATE.sql','BT_MULTIPUNTO_FINAL_01B_DELTA_01_POLICY_CANDIDATE.sql','BT_MULTIPUNTO_FINAL_01B_DELTA_01_CANDIDATE.sql','BT_MULTIPUNTO_PDF_FIX_01_CI_FIX_01_POLICY_CANDIDATE.sql','BT_MULTIPUNTO_PDF_FIX_01_CANDIDATE.sql','BT_WORKSHOP_BRANDING_01_CANDIDATE.sql',*['BT_WORKSHOP_BRANDING_01_DELTA_01_'+n+'_CANDIDATE.sql'for n in ['CORE','POLICY','DOCUMENTS','SESSION']],'BT_WORKSHOP_BRANDING_03_POLICY_CANDIDATE.sql','BT_WORKSHOP_BRANDING_03_CANDIDATE.sql']
for name in files:
 prefix="SET bt_multipunto_pdf.external_barrier='verified';"if name=='BT_MULTIPUNTO_PDF_FIX_01_CANDIDATE.sql'else''
 if name=='BT_WORKSHOP_BRANDING_03_CANDIDATE.sql':prefix+='REVOKE EXECUTE ON FUNCTION public.bt_plan04_operations_status(uuid),public.bt_final_archive_document(uuid,uuid),public.bt_final_archive_source(uuid,uuid,uuid,uuid),public.bt_commercial_status(uuid) FROM authenticated;'
 r=subprocess.run(['docker','exec','-i',os.environ['BT_MPF_LAB'],'psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','bytetorque'],input=(prefix+Path('docs/sql',name).read_text()).encode(),capture_output=True)
 print(name, r.returncode,flush=True)
 if r.returncode:print(r.stderr.decode());raise SystemExit(r.returncode)
subprocess.run(['docker','exec',os.environ['BT_MPF_LAB'],'psql','-X','-U','postgres','-d','bytetorque','-c','GRANT EXECUTE ON FUNCTION public.bt_plan04_operations_status(uuid),public.bt_final_archive_document(uuid,uuid),public.bt_final_archive_source(uuid,uuid,uuid,uuid),public.bt_commercial_status(uuid) TO authenticated;'],check=True,capture_output=True)
PY
python scripts/security/seed-multipunto-final-lab.py
# Ephemeral synthetic baseline, no backup file and no real data.
docker exec "$BT_MPF_LAB" createdb -U postgres --template=bytetorque compact_baseline
for file in docs/sql/MP_PDF_COMPACT_01_POLICY_CANDIDATE.sql docs/sql/MP_PDF_COMPACT_01_CANDIDATE.sql; do
 docker exec -i "$BT_MPF_LAB" psql -X -v ON_ERROR_STOP=1 -U postgres -d bytetorque < "$file"
done
