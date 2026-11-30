"""Actual DELTA HTTP laboratory -> PG dump/restore + synthetic private Storage; no hosted access."""
import sys,os,json,subprocess,hashlib,copy,io
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import sec07_corporate_branding_recovery as r
import final_archive_storage as storage
out=Path(os.environ.get('BT_BRANDING_DELTA_EVIDENCE','/tmp/bt-corporate-evidence'));lab=(out/'lab-name.txt').read_text().strip()
assert __import__('re').fullmatch(r'bt-mpf-branding-delta-\d+',lab)
def query(sql,db='bytetorque'):
 p=subprocess.run(['docker','exec','-i',lab,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d',db],input=sql,text=True,capture_output=True,check=True)
 return json.loads(p.stdout.strip().splitlines()[-1])
# All columns are extracted as PostgreSQL COPY-decoded text, not a lossy JSON numeric roundtrip.
def capture(db):
 t={};columns={}
 for name in r.RECOVERY_TABLES|r.previous.BASE_TABLES:
  cols=query("SELECT jsonb_agg(column_name ORDER BY ordinal_position) FROM information_schema.columns WHERE table_schema='%s' AND table_name='%s';"%tuple(name.split('.')),db)
  columns[name]=cols
  booleans=query("SELECT coalesce(jsonb_agg(column_name),'[]') FROM information_schema.columns WHERE table_schema='%s' AND table_name='%s' AND data_type='boolean';"%tuple(name.split('.')),db)
  pairs=','.join("'%s',"%c+("CASE WHEN \"%s\" THEN 't' WHEN \"%s\" IS FALSE THEN 'f' ELSE NULL END"%(c,c) if c in booleans else '"'+c+'"::text') for c in cols)
  t[name]=query("SELECT coalesce(jsonb_agg(jsonb_build_object(%s)),'[]') FROM %s;"%(pairs,name),db)
 return t,columns
expected,cols=capture('bytetorque');db='corporate_restored_'+__import__('uuid').uuid4().hex[:6]
subprocess.run(['docker','exec',lab,'createdb','-U','postgres',db],check=True,capture_output=True)
dump=subprocess.run(['docker','exec',lab,'pg_dump','-U','postgres','-d','bytetorque','-Fc','--no-owner'],check=True,capture_output=True).stdout
subprocess.run(['docker','exec','-i',lab,'pg_restore','-U','postgres','-d',db,'--no-owner','--exit-on-error'],input=dump,check=True,capture_output=True)
actual,actualcols=capture(db);digest=hashlib.sha256(dump).hexdigest();proof=r.compare_restored(expected,actual,digest,expected_columns=cols,actual_columns=actualcols)
refs={}
def add(w,d):
 key=d['bucket'],d['path'];assert key not in refs or refs[key]==(w,d);refs[key]=(w,d)
counts=r.augment_references(expected,add,refs)
raw={k:__import__('base64').b64decode(v) for k,v in json.loads((out/'storage-synthetic.json').read_text())}
# Include unchanged quote + ZIP3 originals through the existing sidecar validator.
for revision in expected['public.quote_revisions']:
 if revision.get('pdf_object_path'):
  p='cp05-quote-documents/'+revision['pdf_object_path'];b=raw[p];add(revision['workshop_id'],{'bucket':'cp05-quote-documents','path':revision['pdf_object_path'],'sha256':hashlib.sha256(b).hexdigest(),'byteLength':len(b)})
for manifest in expected['bt_com_private.closing_manifests']:
 m=json.loads(manifest['documents'])
 for d in m:
  if (d['bucket'],d['path']) not in refs:add(manifest['workshop_id'],d)
# Per-tenant sidecar uses production version3 serializer and verifier unchanged.
receipts=[]
for wid in sorted({w for w,d in refs.values()}):
 documents=[d for w,d in refs.values() if w==wid];inventory={'version':3,'workshopId':wid,'recoverySetId':'synthetic-branding-delta','documents':documents};buf=io.BytesIO()
 storage.write_snapshot(inventory,lambda d:raw[d['bucket']+'/'+d['path']],buf);restored={}
 result=storage.verify_snapshot(io.BytesIO(buf.getvalue()),inventory,lambda d,b:restored.setdefault((d['bucket'],d['path']),b),lambda d:restored[d['bucket'],d['path']],isolated=True)
 receipts.append({'objects':len(documents),'sha256':hashlib.sha256(buf.getvalue()).hexdigest(),'result':result})
checks=['actual_all_18_recovery_tables_all_columns_restore','four_document_routes_and_private_logo_originals','MP4_and_MP5_header_capture_policy_hash_binding','retired_uploading_and_confirmed_registry_retained','actual_sidecars_per_tenant_readback']
for label,change in [('capture_hash',lambda t:t['bt_branding_private.document_refs'][0].update(snapshot_hash='f'*64)),('foreign_head',lambda t:t['bt_branding_private.heads'][0].update(workshop_id='00000000-0000-4000-8000-000000000099')),('policy_hash',lambda t:t['bt_branding_private.policies'][0].update(sha256='f'*64)),('partial_schema',lambda t:t.pop('bt_branding_private.heads')),('missing_objects',lambda t:t['storage.objects'].clear())]:
 t=copy.deepcopy(expected);change(t)
 try:r.recovery_summary(t,digest,columns=cols);r.augment_references(t,lambda *a:None,{})
 except r.RecoveryError:checks.append('reject_'+label)
 else:raise AssertionError('accepted '+label)
# Legacy17 and MP12 contexts remain supported; synthetic empty contexts isolate format compatibility.
for version in (12,17):
 t={k:[] for k in r.previous.RECOVERY_TABLES|r.previous.BASE_TABLES};c=dict(r.previous.COLUMN_NAMES)
 t[r.previous.MP_PREFIX+'control']=[{'id':'t','read_enabled':'t','write_enabled':'f','recovery_ready':'t','epoch':'3'}]
 if version==17:
  t.update({r.BR_PREFIX+k:[] for k in r.LEGACY_COLUMNS});c.update({r.BR_PREFIX+k:v.split() for k,v in r.LEGACY_COLUMNS.items()})
 r.recovery_summary(t,digest,columns=c);checks.append('legacy_'+str(version)+'_tables')
(out/'recovery-corporate-results.json').write_text(json.dumps({'status':'PASS','cases':checks,'counts':counts,'sidecars':receipts,'databaseDumpSHA256':digest,'proof':proof,'productionWrites':False,'fullDR':False},indent=2)+'\n');print('CORPORATE_RECOVERY_PASS',len(checks),len(refs))
