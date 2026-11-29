#!/usr/bin/env bash
# Reuse the exact schema-only MP preparation. Run only the affected legacy recovery fixture, not its 29 historical SQL assertions.
set -euo pipefail
cd "$(dirname "$0")/.."
lab="bt-branding-ci-fix-$$"
export BT_MPF_LAB="$lab" BT_BRANDING_LAB="$lab"
export BT_BRANDING_EVIDENCE="${BT_BRANDING_EVIDENCE:-/tmp/bt-branding-ci-fix-evidence}"
export BT_PLAN04BC_EVIDENCE_DIR="$BT_BRANDING_EVIDENCE"
mkdir -p "$BT_BRANDING_EVIDENCE"
trap 'docker rm -f "$lab" >/dev/null 2>&1 || true' EXIT
bash scripts/security/prepare-multipunto-final-lab.sh
docker exec -i "$lab" psql -X -q -v ON_ERROR_STOP=1 -U postgres -d bytetorque < docs/sql/BT_WORKSHOP_BRANDING_01_CANDIDATE.sql >> "$BT_BRANDING_EVIDENCE/schema.log" 2>&1
docker exec -i "$lab" psql -X -q -v ON_ERROR_STOP=1 -U postgres -d bytetorque <<'SQL' >> "$BT_BRANDING_EVIDENCE/schema.log" 2>&1
INSERT INTO public.workshops(id,name) VALUES('00000000-0000-4000-8000-000000000001','Synthetic legacy recovery');
INSERT INTO bt_branding_private.logos(id,workshop_id,request_id,actor_id,session_id,expected_revision,revision,path,sha256,size,width,height,state)
SELECT ('00000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,'00000000-0000-4000-8000-000000000001',('00000000-0000-4000-8000-'||lpad((n+100)::text,12,'0'))::uuid,'00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000002',0,n-9,'00000000-0000-4000-8000-000000000001/logos/00000000-0000-4000-8000-'||lpad(n::text,12,'0')||'.png',repeat('a',64),100,2,1,CASE WHEN n<=11 THEN 'confirmed' WHEN n=12 THEN 'verified' ELSE 'reserved' END FROM generate_series(10,13) n;
INSERT INTO bt_branding_private.heads(workshop_id,revision,logo_id) VALUES('00000000-0000-4000-8000-000000000001',2,'00000000-0000-4000-8000-000000000011');
INSERT INTO bt_branding_private.document_refs(workshop_id,family,operation_id,logo_id,profile,contract) VALUES('00000000-0000-4000-8000-000000000001','quote','00000000-0000-4000-8000-000000000090','00000000-0000-4000-8000-000000000010','{}','BT-BRANDED-DOCUMENT-1');
INSERT INTO storage.objects(bucket_id,name,metadata) SELECT 'bt-workshop-branding',path,'{"size":100,"mimetype":"image/png"}' FROM bt_branding_private.logos WHERE state<>'reserved';
SQL
python - <<'PY'
import ast,subprocess,json,os,re,sys,io,contextlib
from pathlib import Path
source=Path('scripts/backup/test_branding_recovery.py');ns={'subprocess':subprocess,'json':json,'re':re,'sys':sys,'lab':os.environ['BT_BRANDING_LAB']}
node=next(n for n in ast.parse(source.read_text()).body if isinstance(n,ast.FunctionDef) and n.name=='query');exec(compile(ast.Module(body=[node],type_ignores=[]),str(source),'exec'),ns)
err=io.StringIO()
try:
 with contextlib.redirect_stderr(err):ns['query']('SELECT documents_enabled FROM bt_branding_private.control;')
except RuntimeError as e:assert str(e)=='LEGACY_RECOVERY_SQL_FAILED'
else:raise AssertionError('legacy schema unexpectedly contains DELTA column')
event=json.loads(err.getvalue());assert event['exit']==3 and event['stderrSanitized']=='ERROR: 42703: undefined_column'
Path(os.environ['BT_BRANDING_EVIDENCE'],'legacy-failure-reproduction.json').write_text(json.dumps({'status':'PASS_EXPECTED_NEGATIVE','causeConfirmed':'DELTA columns are absent in the exact BASE schema','sanitizedSQLError':event,'newVerifier18TableTest':'Unchanged and still executed by the independent delta-document-routes workflow'},indent=2)+'\n')
print('LEGACY_SCHEMA_42703_REPRODUCED_SANITIZED_PASS')
PY
python scripts/backup/test_branding_recovery.py
