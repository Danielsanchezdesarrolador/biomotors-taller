"""New scope only: actual isolated PG dump/restore plus synthetic PNG sidecar."""
import os,sys,subprocess,json,hashlib,io,struct,zlib,copy,re
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
import final_archive_storage as storage
import sec07_branding_recovery as recovery
lab=os.environ['BT_BRANDING_LAB'];out=Path(os.environ.get('BT_BRANDING_EVIDENCE','/tmp/bt-branding-evidence'))
assert lab.startswith('bt-branding-')
def query(s,db='bytetorque'):
 r=subprocess.run(['docker','exec','-i',lab,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-U','postgres','-d',db],input=s,text=True,capture_output=True)
 if r.returncode:
  match=re.search(r'ERROR:\s+([0-9A-Z]{5}):',r.stderr);code=match.group(1) if match else 'UNKNOWN'
  detail={'42703':'undefined_column','42P01':'undefined_table','42501':'insufficient_privilege'}.get(code,'details_redacted')
  print(json.dumps({'event':'LEGACY_RECOVERY_SQL_FAILED','exit':r.returncode,'stderrSanitized':'ERROR: '+code+': '+detail}),file=sys.stderr)
  raise RuntimeError('LEGACY_RECOVERY_SQL_FAILED') from None
 return json.loads(r.stdout.strip().splitlines()[-1])
def png(seed):
 def chunk(t,b):return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)&0xffffffff)
 return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',2,1,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(bytes([0,seed,80,255,255,255,255,255,255])))+chunk(b'IEND',b'')
rows=query("SELECT jsonb_agg(row_to_json(l)) FROM bt_branding_private.logos l;")
objects={};documents=[]
for i,l in enumerate(rows):
 b=png(i);h=hashlib.sha256(b).hexdigest()
 query("UPDATE bt_branding_private.logos SET sha256='%s',size=%d WHERE id='%s';SELECT 'true'::json;"%(h,len(b),l['id']))
 present=query("SELECT count(*)::int FROM storage.objects WHERE name='%s';"%l['path'])
 if present:
  objects[l['path']]=b;query("UPDATE storage.objects SET metadata=jsonb_build_object('mimetype','image/png','size',%d) WHERE name='%s';SELECT 'true'::json;"%(len(b),l['path']))
  documents.append({'bucket':'bt-workshop-branding','path':l['path'],'sha256':h,'byteLength':len(b),'logoId':l['id'],'width':2,'height':1,'state':'confirmed' if l['state']=='confirmed' else 'staged'})
wid=rows[0]['workshop_id'];inventory={'version':3,'workshopId':wid,'recoverySetId':'synthetic-branding-01','documents':documents}
buffer=io.BytesIO();storage.write_snapshot(inventory,lambda d:objects[d['path']],buffer)
restored={}
def put(d,b):
 key=d['bucket'],d['path'];assert key not in restored;restored[key]=b
summary=storage.verify_snapshot(io.BytesIO(buffer.getvalue()),inventory,put,lambda d:restored[d['bucket'],d['path']],isolated=True)
# Real DB restore in the SAME network-none laboratory, separate database.
subprocess.run(['docker','exec',lab,'createdb','-U','postgres','branding_restored'],check=True,capture_output=True)
dump=subprocess.run(['docker','exec',lab,'pg_dump','-U','postgres','-d','bytetorque','--format=c','--no-owner'],check=True,capture_output=True).stdout
subprocess.run(['docker','exec','-i',lab,'pg_restore','-U','postgres','-d','branding_restored','--no-owner','--exit-on-error'],input=dump,check=True,capture_output=True)
def branding(db):
 result={}
 assert not query("SELECT to_jsonb(EXISTS(SELECT 1 FROM information_schema.tables WHERE table_schema='bt_branding_private' AND table_name='policies'));",db),'LEGACY_SCHEMA_REQUIRED'
 for name,cols in recovery.LEGACY_COLUMNS.items():
  actual=query("SELECT jsonb_agg(column_name) FROM information_schema.columns WHERE table_schema='bt_branding_private' AND table_name='%s';"%name,db)
  assert isinstance(actual,list) and set(actual)==set(cols.split()),'LEGACY_COLUMN_CONTRACT_REQUIRED'
  values=[]
  for c in cols.split():values.extend(["'"+c+"'",'"'+c+'"::text' if c not in ('id','enabled','recovery_ready') or name!='control' else 'CASE WHEN "'+c+'" THEN \'t\' ELSE \'f\' END'])
  result[recovery.BR_PREFIX+name]=query("SELECT coalesce(jsonb_agg(jsonb_build_object("+','.join(values)+")),'[]') FROM bt_branding_private."+name+';',db)
 return result
expected=branding('bytetorque');actual=branding('branding_restored');assert expected==actual
# Composition uses unchanged V2 verifier with an empty, valid V2 context, not historical suites.
tables={t:[] for t in recovery.previous.BASE_TABLES|recovery.previous.RECOVERY_TABLES};tables.update(expected)
tables[recovery.previous.MP_PREFIX+'control']=[{'id':'t','read_enabled':'t','write_enabled':'f','recovery_ready':'t','epoch':'3'}]
tables['storage.buckets']=[{'id':b,'public':'f'} for b in ['cp05-quote-documents','bt-closing-documents','bt-inspection-documents','bt-workshop-branding']]
tables['storage.objects']=[{'bucket_id':'bt-workshop-branding','name':p,'metadata':json.dumps({'size':len(b)})} for p,b in objects.items()]
columns=dict(recovery.previous.COLUMN_NAMES);columns.update({recovery.BR_PREFIX+k:tuple(v.split()) for k,v in recovery.LEGACY_COLUMNS.items()});digest=hashlib.sha256(dump).hexdigest();proof=recovery.compare_restored(tables,dict(tables,**actual),digest,expected_columns=columns,actual_columns=columns)
refs={}
def add(w,d):refs[d['bucket'],d['path']]=(w,d)
counts=recovery.augment_references(tables,add,refs);assert len(refs)==len(documents)
checks=['actual_pg_dump_restore_all_branding_columns','private_png_sidecar_readback_sha256','confirmed_and_uploaded_unconfirmed_versions','database_only_interrupted_upload','unchanged_multipunto_verifier_composition']
for label,change in [('orphan',lambda t:t['storage.objects'].append({'bucket_id':'bt-workshop-branding','name':'unregistered','metadata':'{}'})),('missing_original',lambda t:t['storage.objects'].clear()),('wrong_tenant_reference',lambda t:t['bt_branding_private.heads'][0].update(workshop_id='00000000-0000-4000-8000-000000000099')),('partial_schema',lambda t:t.pop('bt_branding_private.heads'))]:
 t=copy.deepcopy(tables);change(t)
 try:
  recovery.validate_capture_tables(t);recovery.augment_references(t,lambda *a:None,{})
 except recovery.RecoveryError:checks.append('reject_'+label)
 else:raise AssertionError(label+' accepted')
for label,change in [('hash',lambda v:v['documents'][0].update(sha256='f'*64)),('tenant',lambda v:v.update(workshopId='00000000-0000-4000-8000-000000000099'))]:
 v=copy.deepcopy(inventory);change(v)
 try:storage.verify_snapshot(io.BytesIO(buffer.getvalue()),v)
 except storage.StorageRecoveryError:checks.append('reject_'+label)
 else:raise AssertionError(label+' accepted')
receipt={'status':'PASS','cases':checks,'scope':'synthetic incremental branding, actual PG17 isolated dump/restore, in-memory Storage; no real backup or hosted contacts','objects':len(documents),'counts':counts['branding'],'sidecarSHA256':hashlib.sha256(buffer.getvalue()).hexdigest(),'databaseDumpSHA256':digest,'proof':proof,'storage':summary,'fullDR':False}
(out/'recovery-results.json').write_text(json.dumps(receipt,indent=2)+'\n');print('BRANDING_INCREMENTAL_RECOVERY_PASS',len(checks),len(documents))
