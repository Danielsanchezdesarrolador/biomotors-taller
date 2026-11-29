"""Incremental pure S5B composition; never opens a network or executes backups."""
import hashlib,json,re
import sec07_multipunto_recovery as previous
BR_BUCKET='bt-workshop-branding'
BR_PREFIX='bt_branding_private.'
BR_COLUMNS={
 'control':'id enabled recovery_ready budget_bytes',
 'logos':'id workshop_id request_id actor_id session_id expected_revision revision path sha256 size width height state created_at expires_at',
 'heads':'workshop_id revision logo_id',
 'events':'id workshop_id logo_id actor_id action at',
 'document_refs':'workshop_id family operation_id logo_id profile contract'}
BR_TABLES=frozenset(BR_PREFIX+k for k in BR_COLUMNS)
MP_TABLES=previous.MP_TABLES
LEDGER=previous.LEDGER
COLUMN_NAMES=dict(previous.COLUMN_NAMES)
COLUMN_NAMES.update({BR_PREFIX+k:tuple(v.split()) for k,v in BR_COLUMNS.items()})
RECOVERY_TABLES=previous.RECOVERY_TABLES|BR_TABLES
RecoveryError=previous.RecoveryError
need=previous._need

def old(tables):
    return {k:v for k,v in tables.items() if k not in BR_TABLES}

def validate_capture_tables(tables):
    present=set(tables)&BR_TABLES
    need(not present or present==BR_TABLES,'BR_RECOVERY_SCHEMA_PARTIAL')
    need(present or not any(r.get('id')==BR_BUCKET for r in tables['storage.buckets']),'BR_BUCKET_WITHOUT_SCHEMA')
    return previous.validate_capture_tables(old(tables))

def analyze(tables):
    need(BR_TABLES<=set(tables),'BR_RECOVERY_TABLES_MISSING')
    indexes={}
    for short,columns in BR_COLUMNS.items():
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
        need(re.fullmatch(previous.UUID,wid or '') and re.fullmatch(previous.UUID,lid or '') and l['path']==wid+'/logos/'+lid+'.png' and re.fullmatch(previous.HASH,l['sha256'] or '') and l['state'] in ('reserved','verified','confirmed'),'BR_RECOVERY_LOGO')
        need(1<=int(l['size'])<=2097152 and 1<=int(l['width'])<=1024 and 1<=int(l['height'])<=1024,'BR_RECOVERY_LOGO')
    for name in ('heads','document_refs','events'):
        for r in indexes[name].values():
            lid=r['logo_id']
            if lid is not None:
                l=logos.get((r['workshop_id'],lid));need(l and l['state']=='confirmed','BR_RECOVERY_REFERENCE')
    return logos

def augment_references(tables,add_callback,refs):
    result=previous.augment_references(old(tables),add_callback,refs)
    if not (set(tables)&BR_TABLES):return result
    logos=analyze(tables);objects={r['name']:r for r in tables['storage.objects'] if r['bucket_id']==BR_BUCKET}
    need(len(objects)==sum(r['bucket_id']==BR_BUCKET for r in tables['storage.objects']),'BR_RECOVERY_DUPLICATE')
    counts={'confirmed':0,'staged':0,'database_only':0}
    for (wid,lid),l in logos.items():
        present=l['path'] in objects
        need(present or l['state']=='reserved','BR_RECOVERY_OBJECT_MISSING')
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
    analyze(tables);need(isinstance(columns,dict) and BR_TABLES<=set(columns),'BR_RECOVERY_COLUMN_EVIDENCE')
    summaries={}
    for table in sorted(BR_TABLES):
        names=tuple(columns[table]);need(len(set(names))==len(names) and set(names)==set(COLUMN_NAMES[table]),'BR_RECOVERY_COLUMNS')
        names=tuple(sorted(names));normalized=[]
        for row in tables[table]:
            values=[]
            for c in names:
                v=row[c]
                if v is not None and c=='profile':v=previous._json(v)
                elif v is not None and c in ('created_at','expires_at','at'):v=previous._timestamp(v)
                elif v is not None and c in ('size','width','height','revision','expected_revision','budget_bytes') or v is not None and c=='id' and table.endswith('.events'):v=previous._integer(v)
                values.append(v)
            normalized.append(previous._canonical(values))
        summaries[table]={'rows':len(normalized),'columns':list(names),'sha256':hashlib.sha256(('\n'.join(sorted(normalized))).encode()).hexdigest()}
    return dict(result,branding=summaries,branding_contract='BT-BRANDING-RECOVERY-1')

def compare_restored(expected_tables,actual_tables,digest,*,expected_columns=None,actual_columns=None):
    a=recovery_summary(expected_tables,digest,columns=expected_columns);b=recovery_summary(actual_tables,digest,columns=actual_columns)
    need(a==b,'BR_RECOVERY_RESTORED_MISMATCH');return dict(a,status='EXACT',production_writes=False)
