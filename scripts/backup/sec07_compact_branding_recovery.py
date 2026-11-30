"""Corporate recovery: same 18 tables/four buckets, one additional control column."""
"""Incremental pure S5B composition; never opens a network or executes backups."""
import hashlib,json,re
# Verify the versioned source BEFORE executing its module. Historical MP source is retained.
from pathlib import Path
import types
_source=Path(__file__).with_name('sec07_multipunto_compact_recovery.py')
_raw=_source.read_bytes().replace(b'\r\n',b'\n')
if hashlib.sha256(_raw).hexdigest()!='15683a37f0c516ce70ac68c09f6e1b7fcf40f40f5cdbc6a07f4f2a7669c67072':raise RuntimeError('BR_RECOVERY_SOURCE_PIN')
previous=types.ModuleType('bt_branding_mp_recovery');previous.__file__=str(_source)
exec(compile(_raw,str(_source),'exec'),previous.__dict__)
BR_BUCKET='bt-workshop-branding'
BR_PREFIX='bt_branding_private.'
BR_COLUMNS={
 'control':'id enabled recovery_ready budget_bytes',
 'logos':'id workshop_id request_id actor_id session_id expected_revision revision path sha256 size width height state created_at expires_at',
 'heads':'workshop_id revision logo_id',
 'events':'id workshop_id logo_id actor_id action at',
 'document_refs':'workshop_id family operation_id logo_id profile contract'}
LEGACY_COLUMNS=dict(BR_COLUMNS)
BR_COLUMNS.update(control=BR_COLUMNS['control']+' documents_enabled',logos=BR_COLUMNS['logos']+' upload_started_at',document_refs=BR_COLUMNS['document_refs']+' snapshot snapshot_hash',policies='id definition sha256')
PRE_CORPORATE_COLUMNS=dict(BR_COLUMNS)
BR_COLUMNS['control']+=' corporate_enabled'
def branding_columns(tables):
    if BR_PREFIX+'policies' not in tables:return LEGACY_COLUMNS
    control=tables.get(BR_PREFIX+'control',[])
    return BR_COLUMNS if control and 'corporate_enabled' in control[0] else PRE_CORPORATE_COLUMNS

LEGACY_TABLES=frozenset(BR_PREFIX+k for k in LEGACY_COLUMNS)
BR_TABLES=frozenset(BR_PREFIX+k for k in BR_COLUMNS)
MP_TABLES=previous.MP_TABLES
LEDGER=previous.LEDGER
COLUMN_NAMES=dict(previous.COLUMN_NAMES)
COLUMN_NAMES.update({BR_PREFIX+k:tuple(v.split()) for k,v in BR_COLUMNS.items()})
RECOVERY_TABLES=previous.RECOVERY_TABLES|BR_TABLES
RecoveryError=previous.RecoveryError
need=previous._need

def old(tables):
    return {k:v for k,v in tables.items() if k not in BR_TABLES and k!='bt_multipunto_private.compact_rollout'}

def validate_capture_tables(tables):
    present=set(tables)&BR_TABLES
    need(not present or present in (BR_TABLES,LEGACY_TABLES),'BR_RECOVERY_SCHEMA_PARTIAL')
    need(present or not any(r.get('id')==BR_BUCKET for r in tables['storage.buckets']),'BR_BUCKET_WITHOUT_SCHEMA')
    return previous.validate_capture_tables(old(tables))

def analyze(tables):
    current=branding_columns(tables)
    need({BR_PREFIX+k for k in current}<=set(tables),'BR_RECOVERY_TABLES_MISSING')
    indexes={}
    for short,columns in current.items():
        table=BR_PREFIX+short;rows=tables[table];need(isinstance(rows,list),'BR_RECOVERY_ROWS')
        index={}
        for row in rows:
            need(set(row)==set(columns.split()),'BR_RECOVERY_COLUMNS')
            keys=('workshop_id','family','operation_id') if short=='document_refs' else ('workshop_id',) if short=='heads' else ('id',)
            key=tuple(row[k] for k in keys);need(key not in index,'BR_RECOVERY_DUPLICATE');index[key]=row
        indexes[short]=index
    logos={(r['workshop_id'],r['id']):r for r in indexes['logos'].values()}
    need(len(logos)==len(indexes['logos']),'BR_RECOVERY_DUPLICATE')
    for (wid,lid),l in logos.items():
        need(re.fullmatch(previous.UUID,wid or '') and re.fullmatch(previous.UUID,lid or '') and l['path']==wid+'/logos/'+lid+'.png' and re.fullmatch(previous.HASH,l['sha256'] or '') and l['state'] in ('reserved','uploading','verified','confirmed','retired'),'BR_RECOVERY_LOGO')
        need(1<=int(l['size'])<=2097152 and 1<=int(l['width'])<=1024 and 1<=int(l['height'])<=1024,'BR_RECOVERY_LOGO')
    for name in ('heads','document_refs','events'):
        for r in indexes[name].values():
            lid=r['logo_id']
            if lid is not None:
                l=logos.get((r['workshop_id'],lid));need(l and (name=='events' or l['state']=='confirmed'),'BR_RECOVERY_REFERENCE')
    if BR_PREFIX+'policies' in tables:
        policies={r['id']:r for r in indexes['policies'].values()}
        for p in policies.values():
            need(hashlib.sha256(p['definition'].encode()).hexdigest()==p['sha256'],'BR_RECOVERY_POLICY_HASH')
        for r in indexes['document_refs'].values():
            if r['contract']=='BT-BRANDING-CAPTURE-1':
                need(r['snapshot'] is None and r['snapshot_hash'] is None,'BR_LEGACY_REWRITTEN');continue
            need(r['contract']=='BT-BRANDING-CAPTURE-2' and isinstance(r['snapshot'],str) and hashlib.sha256(r['snapshot'].encode()).hexdigest()==r['snapshot_hash'],'BR_RECOVERY_CAPTURE_HASH')
            c=previous._json(r['snapshot']);p=policies.get(c['policy']['renderer'])
            need(c['contract']==r['contract'] and c['workshopId']==r['workshop_id'] and c['family']==r['family'] and c['operationId']==r['operation_id'] and previous._same_json(c['profile'],previous._json(r['profile'])),'BR_RECOVERY_CAPTURE_SCOPE')
            need(p and c['policyCanonical']==p['definition'] and c['policyHash']==p['sha256'] and previous._same_json(c['policy'],previous._json(p['definition'])),'BR_RECOVERY_CAPTURE_POLICY')
            logo=c.get('logo')
            if r['logo_id'] is None:need(logo is None,'BR_RECOVERY_CAPTURE_LOGO')
            else:
                l=logos[r['workshop_id'],r['logo_id']]
                need(logo and logo['id']==l['id'] and logo['workshopId']==l['workshop_id'] and logo['path']==l['path'] and logo['sha256']==l['sha256'] and logo['size']==int(l['size']) and logo['width']==int(l['width']) and logo['height']==int(l['height']),'BR_RECOVERY_CAPTURE_LOGO')
        refs={(r['workshop_id'],r['family'],r['operation_id']):r for r in indexes['document_refs'].values()}
        for s in tables[previous.MP_PREFIX+'snapshots']:
            if s['policy_id'] not in ('MP-V2-4-BRANDING','MP-V2-5-CORPORATE','MP-V2-6-COMPACT'):continue
            payload=previous._json(s['payload']);env=payload.get('branding',{});c=previous._json(env.get('canonical'));r=refs.get((s['workshop_id'],'multipunto',c.get('operationId')))
            need(r and r['snapshot']==env.get('canonical') and r['snapshot_hash']==env.get('hash') and c['policy']['rendererSource']==payload['policy']['brandingHeaderSource'] and c['policy']['renderer']==payload['policy']['brandingPolicy'],'BR_MP_CAPTURE_BINDING')
    return logos

def augment_references(tables,add_callback,refs):
    result=previous.augment_references(old(tables),add_callback,refs)
    if not (set(tables)&BR_TABLES):return result
    logos=analyze(tables);objects={r['name']:r for r in tables['storage.objects'] if r['bucket_id']==BR_BUCKET}
    need(len(objects)==sum(r['bucket_id']==BR_BUCKET for r in tables['storage.objects']),'BR_RECOVERY_DUPLICATE')
    counts={'confirmed':0,'staged':0,'database_only':0}
    for (wid,lid),l in logos.items():
        present=l['path'] in objects
        need(present or l['state'] in ('reserved','uploading','retired'),'BR_RECOVERY_OBJECT_MISSING')
        if not present:counts['database_only']+=1;continue
        counts['confirmed' if l['state']=='confirmed' else 'staged']+=1
        add_callback(wid,{'bucket':BR_BUCKET,'path':l['path'],'sha256':l['sha256'],'byteLength':int(l['size']),'width':int(l['width']),'height':int(l['height']),'logoId':lid,'state':'confirmed' if l['state']=='confirmed' else 'staged'})
    need({p for b,p in refs if b==BR_BUCKET}==set(objects),'BR_RECOVERY_ORPHAN')
    return dict(result,branding=counts)

def recovery_summary(tables,digest,*,columns=None):
    validate_capture_tables(tables)
    columns=columns if columns is not None else getattr(tables,'columns',None)
    result=previous.recovery_summary(old(tables),digest,columns=columns)
    if not set(tables)&BR_TABLES:return result
    analyze(tables);active=set(tables)&BR_TABLES;need(isinstance(columns,dict) and active<=set(columns),'BR_RECOVERY_COLUMN_EVIDENCE')
    summaries={}
    for table in sorted(active):
        names=tuple(columns[table]);need(len(set(names))==len(names) and set(names)==set(branding_columns(tables)[table.removeprefix(BR_PREFIX)].split()),'BR_RECOVERY_COLUMNS')
        names=tuple(sorted(names));normalized=[]
        for row in tables[table]:
            values=[]
            for c in names:
                v=row[c]
                if v is not None and c in ('profile','definition'):v=previous._json(v)
                elif v is not None and c in ('created_at','expires_at','at','upload_started_at'):v=previous._timestamp(v)
                elif v is not None and c in ('size','width','height','revision','expected_revision','budget_bytes') or v is not None and c=='id' and table.endswith('.events'):v=previous._integer(v)
                values.append(v)
            normalized.append(previous._canonical(values))
        summaries[table]={'rows':len(normalized),'columns':list(names),'sha256':hashlib.sha256(('\n'.join(sorted(normalized))).encode()).hexdigest()}
    return dict(result,branding=summaries,branding_contract='BT-BRANDING-RECOVERY-2' if BR_PREFIX+'policies' in tables else 'BT-BRANDING-RECOVERY-1')

def compare_restored(expected_tables,actual_tables,digest,*,expected_columns=None,actual_columns=None):
    a=recovery_summary(expected_tables,digest,columns=expected_columns);b=recovery_summary(actual_tables,digest,columns=actual_columns)
    need(a==b,'BR_RECOVERY_RESTORED_MISMATCH');return dict(a,status='EXACT',production_writes=False)

# Additive cohort scope. Preserve all original validators and all historical formats.
ROL=previous.MP_PREFIX+'compact_rollout'
COLUMN_NAMES[ROL]=('workshop_id','enabled','record_ready','recovery_ready')
RECOVERY_TABLES=RECOVERY_TABLES|{ROL}
_base_validate=validate_capture_tables
_base_summary=recovery_summary

def validate_capture_tables(tables):
    policies=tables.get(previous.MP_PREFIX+'policy',[])
    need(not any(r.get('id')=='MP-V2-6-COMPACT' for r in policies) or ROL in tables,'MP_COMPACT_ROLLOUT_MISSING')
    if ROL in tables:
        seen=set()
        for r in tables[ROL]:
            need(set(r)==set(COLUMN_NAMES[ROL]) and re.fullmatch(previous.UUID,r.get('workshop_id') or '') and r['workshop_id'] not in seen,'MP_COMPACT_ROLLOUT_INVALID')
            seen.add(r['workshop_id'])
            need(all(r[k] in ('t','f') for k in ('enabled','record_ready','recovery_ready')),'MP_COMPACT_ROLLOUT_INVALID')
            need(r['enabled']!='t' or r['record_ready']=='t' and r['recovery_ready']=='t','MP_COMPACT_ROLLOUT_NOT_READY')
    return _base_validate(tables)

def recovery_summary(tables,digest,*,columns=None):
    validate_capture_tables(tables)
    result=_base_summary(tables,digest,columns=columns)
    if ROL not in tables:return result
    columns=columns if columns is not None else getattr(tables,'columns',None)
    need(columns and set(columns.get(ROL,()))==set(COLUMN_NAMES[ROL]),'MP_COMPACT_ROLLOUT_COLUMNS')
    rows=sorted(previous._canonical([r[k] for k in COLUMN_NAMES[ROL]]) for r in tables[ROL])
    return dict(result,compact={'table':ROL,'rows':len(rows),'sha256':hashlib.sha256(('\n'.join(rows)).encode()).hexdigest()})
