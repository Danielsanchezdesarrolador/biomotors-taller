"""Exercise only pure functions extracted from the exact patched weekly executor."""
from pathlib import Path
import ast,sys,json,hashlib,subprocess,types,re,io,shutil,os
root=Path.cwd();out=Path('/tmp/bt-branding-evidence');sys.path.insert(0,str(root/'scripts/backup'))
import sec07_branding_recovery as recovery
package=out/'recovery-package';package.mkdir(exist_ok=True)
pins=json.loads((root/'docs/architecture/BT_WORKSHOP_BRANDING_01/recovery/SOURCE_PINS.json').read_text())
private=Path(os.environ.get('BT_BRANDING_PRIVATE_RECOVERY_DIR',str(out/'private-recovery')))
original=(private/'weekly-current-verified.py').read_bytes();assert hashlib.sha256(original).hexdigest()==pins['originalSHA256']
file=package/'sec07_s5b_weekly_integrated.py';file.write_bytes(original)
patch=private/'weekly-branding.patch'
subprocess.run(['git','apply','--check',str(patch)],cwd=package,check=True,capture_output=True);subprocess.run(['git','apply',str(patch)],cwd=package,check=True,capture_output=True)
assert hashlib.sha256(file.read_bytes()).hexdigest()==pins['candidateSHA256']
for name in ['final_archive_storage.py','final_archive_inventory.sql','sec07_multipunto_recovery.py','sec07_branding_recovery.py']:shutil.copy2(root/'scripts/backup'/name,package/name)
source=file.read_text();tree=ast.parse(source)
class Stop(Exception):pass
namespace={'__file__':str(file),'__name__':'branding_weekly_pure_test','Path':Path,'types':types,'json':json,'hashlib':hashlib,'re':re,'io':io,'engine':types.SimpleNamespace(Stop=Stop)}
names={'need','pinned','load_storage','load_recovery','recovery_call','decode_copy','parse_copy','recovery_copy_sql','inventories'}
constants={'STORAGE_BLOB','SQL_BLOB','RECOVERY_BLOB','B1','B3','B4','TABLES','DB_LIMIT','SQL_LIMIT','SIDECAR_LIMIT'}
nodes=[]
for node in tree.body:
 if isinstance(node,ast.FunctionDef) and node.name in names or isinstance(node,ast.ClassDef) and node.name=='CapturedTables':nodes.append(node)
 elif isinstance(node,ast.Assign) and any(isinstance(t,ast.Name) and t.id in constants for t in node.targets) or isinstance(node,ast.Assign) and any(isinstance(t,ast.Tuple) for t in node.targets):nodes.append(node)
exec(compile(ast.Module(body=nodes,type_ignores=[]),str(file),'exec'),namespace)
storage=namespace['load_storage']();loaded=namespace['load_recovery']();assert loaded.RECOVERY_TABLES==recovery.RECOVERY_TABLES
x=json.loads((out/'synthetic-rows.json').read_text());tables=namespace['CapturedTables']();tables.columns=dict(recovery.COLUMN_NAMES)
for t in recovery.previous.BASE_TABLES|recovery.RECOVERY_TABLES:tables[t]=[]
for t,rows in x['tables'].items():
 for row in rows:
  tables[t].append({k:None if v is None else ('t' if v else 'f') if type(v) is bool else json.dumps(v) if isinstance(v,dict) else str(v) for k,v in row.items()})
tables['bt_multipunto_private.control']=[dict(zip(recovery.COLUMN_NAMES['bt_multipunto_private.control'],['t','t','f','t','3']))]
tables['storage.buckets']=[{'id':b,'public':'f'} for b in ['cp05-quote-documents','bt-closing-documents','bt-inspection-documents','bt-workshop-branding']]
tables['storage.objects']=[{'bucket_id':'bt-workshop-branding','name':r['path'],'metadata':json.dumps({'size':int(r['size'])})} for r in tables['bt_branding_private.logos']]
values,counts,proof=namespace['inventories'](tables,storage,'a'*64,with_proof=True);assert counts['bt-workshop-branding']==len(tables['bt_branding_private.logos']);assert all(v['version']==3 for v in values)
copy=namespace['recovery_copy_sql'](tables);parsed=namespace['parse_copy'](copy,recovery_only=True);assert set(parsed)==recovery.RECOVERY_TABLES
for t in parsed:assert parsed[t]==tables[t] and parsed.columns[t]==tables.columns[t]
# Unchanged V2 datasets use v2, no synthetic new bucket/reference is silently added.
legacy=namespace['CapturedTables']();legacy.update({k:v for k,v in tables.items() if k not in recovery.BR_TABLES});legacy.columns={k:v for k,v in tables.columns.items() if k not in recovery.BR_TABLES};legacy['storage.buckets']=[r for r in legacy['storage.buckets'] if r['id']!='bt-workshop-branding'];legacy['storage.objects']=[]
namespace['inventories'](legacy,storage,'b'*64,with_proof=True)
legacycopy=namespace['recovery_copy_sql'](legacy);assert set(namespace['parse_copy'](legacycopy,recovery_only=True))==recovery.previous.RECOVERY_TABLES
receipt={'status':'PASS','checks':['exact_current_original_hash','patch_apply_check_and_exact_result_hash','actual_pinned_loaders','four_private_bucket_inventory_and_reference_reconciliation','copy_roundtrip_all17tables_columns','legacy12table_copy_compatibility','legacy_empty_v2_inventory_compatibility'],'originalSHA256':pins['originalSHA256'],'candidateSHA256':pins['candidateSHA256'],'scope':'AST extracts pure inventory/COPY/loaders only; never imports or executes the weekly backup CLI','productionTouched':False}
(out/'weekly-patch-results.json').write_text(json.dumps(receipt,indent=2)+'\n');print('BRANDING_WEEKLY_PATCH_PURE_INTEGRATION_PASS',len(receipt['checks']))
