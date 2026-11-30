import {compactHandler} from '../../server/multipunto/compact/handler'
import {multipuntoTemplateItems} from '../../src/ordenes/cp04Multipunto'
/** Actual HTTP handlers -> actual PG17 RPC/RLS -> synthetic private Storage. */
import {spawn,spawnSync} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {randomUUID,createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import type {SupabaseClient} from '@supabase/supabase-js'
import {documentHandlerCandidate} from '../../server/cp05/documentHandlerCandidate'
import {finalArchiveHandler} from '../../server/com/finalArchiveHandler'
import {multipuntoHandler} from '../../server/multipunto/handler'
import {brandingHandler} from '../../server/branding/handler'
import {brandingPorts} from '../../server/branding/supabase'
import UPNG from '../../server/branding/pngCodec'
const lab=process.env.BT_MPF_LAB||'';assert.match(lab,/^bt-mpf-branding-delta-\d+$/)
const out=process.env.BT_BRANDING_DELTA_EVIDENCE||'/tmp/bt-branding-delta-evidence';await mkdir(out,{recursive:true})
const f=JSON.parse(await readFile('/tmp/bt-mpf-fixture.json','utf8')),b='00000000-0000-4000-8000-000000000005'
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),lit=(v:unknown)=>v==null?'NULL':typeof v==='boolean'||typeof v==='number'?String(v):"'"+String(typeof v==='object'?JSON.stringify(v):v).replaceAll("'","''")+"'"
const args=['exec','-i',lab,'psql','-X','-qAt','-P','null=__BT_NULL__','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-U','postgres','-d','bytetorque']
const claims=(role='postgres',uid:string|null=f.owner,sid=uid)=>`SET ROLE ${role};SET request.jwt.claim.sub=${lit(uid||'')};SET request.jwt.claims=${lit({session_id:sid,aal:uid===f.creator?'aal2':'aal1',exp:2000000000})};`
export function sql(q:string,role='postgres',uid:string|null=f.owner,sid=uid):any{const r=spawnSync('docker',args,{input:claims(role,uid,sid)+q,encoding:'utf8',maxBuffer:128*1024*1024});if(r.status||r.error)throw Error(r.stderr);const line=r.stdout.trim().split('\n').at(-1)||'null';if(line==='__BT_NULL__')return null;if(line==='t')return true;if(line==='f')return false;try{return JSON.parse(line)}catch{return line}}
const invoke=(name:string,values:unknown[],role='authenticated',uid:string|null=f.owner,sid=uid)=>sql(`SELECT public.${name}(${values.map(lit).join(',')});`,role,uid,sid)
const objects=new Map<string,Uint8Array>();let duringClosingAssets:(()=>Promise<void>)|null=null;let readHook:((bucket:string,path:string)=>void)|null=null,uploads=0
const rpcNames=new Set(['bt_cp05_completed_issue','bt_cp05_issue_status','bt_cp05_prepare_issue','bt_cp05_finish_issue','bt_plan04_operations_status','bt_cp05_can_download_pdf','bt_commercial_reserve','bt_commercial_cached','bt_commercial_finish','bt_commercial_status','bt_final_archive_source','bt_final_archive_document','bt_final_archive_commit','bt_mp_compact_info','bt_mp_compact_prepare','bt_mp_compact_renew','bt_mp_record','bt_mp_info','bt_mp_prepare','bt_mp_status','bt_mp_worker','bt_mp_complete','bt_mp_read','bt_mp_renew','bt_plan04_profile','bt_corporate_quote_preview','bt_branding_status','bt_branding_upload_authority','bt_branding_reserve_validated','bt_branding_begin_upload','bt_branding_attest','bt_branding_commit','bt_branding_read'])
const paramOrder=new Map<string,string[]>()
export function sdk(role:string,uid:string|null=null,sid=uid):SupabaseClient{
 return {auth:{getUser:async()=>({data:{user:uid&&sql(`SELECT EXISTS(SELECT 1 FROM auth.sessions WHERE user_id=${lit(uid)} AND id=${lit(sid)} AND (not_after IS NULL OR not_after>now()));`)?{id:uid,email_confirmed_at:'synthetic-confirmed'}:null},error:null})},rpc:async(name:string,p:Record<string,unknown>)=>{assert(rpcNames.has(name),'Unexpected RPC '+name);try{let order=paramOrder.get(name);if(!order){order=sql(`SELECT to_jsonb(proargnames[1:pronargs]) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=${lit(name)};`);assert(Array.isArray(order));paramOrder.set(name,order!)}return {data:invoke(name,order!.map(k=>p[k]??null),role,uid,sid),error:null}}catch(e){const message=String(e);console.error('SYNTHETIC_RPC_FAILURE',name,message);return {data:null,error:{message,code:/ERROR:\s+([A-Z0-9]{5}):/.exec(message)?.[1]||'XX000'}}}},
 from:(table:string)=>{assert(['quotes','quote_revisions','workshop_memberships','workshops','customers','vehicles','work_orders'].includes(table));const filters:{key:string;value:unknown}[]=[];const query:any={select:()=>query,eq:(key:string,value:unknown)=>{assert(['id','workshop_id','user_id','status'].includes(key));filters.push({key,value});return query},single:async()=>query.maybeSingle(),maybeSingle:async()=>{try{return {data:sql(`SELECT (SELECT to_jsonb(x) FROM public.${table} x WHERE ${filters.map(x=>x.key+'='+lit(x.value)).join(' AND ')});`,role,uid,sid),error:null}}catch(e){return {data:null,error:{message:String(e)}}}}};return query},
 storage:{from:(bucket:string)=>({upload:async(path:string,value:Uint8Array|Blob,options:{upsert:boolean;contentType:string})=>{assert.equal(role,'service_role');assert.equal(options.upsert,false);const key=bucket+'/'+path;if(objects.has(key))return {error:{statusCode:'409'}};const bytes=value instanceof Blob?new Uint8Array(await value.arrayBuffer()):value.slice();objects.set(key,bytes);uploads++;sql(`INSERT INTO storage.objects(bucket_id,name,metadata) VALUES(${lit(bucket)},${lit(path)},${lit({size:bytes.length,mimetype:options.contentType})});`);await writeFile(out+'/storage-synthetic.json',JSON.stringify([...objects].map(([k,v])=>[k,Buffer.from(v).toString('base64')])));return {error:null,data:{path}}},download:async(path:string)=>{assert.equal(role,'service_role');const bytes=objects.get(bucket+'/'+path);readHook?.(bucket,path);return bytes?{data:new Blob([bytes.slice().buffer]),error:null}:{data:null,error:{statusCode:'404'}}}})}} as unknown as SupabaseClient
}
const trusted=sdk('service_role'),user=(a:string)=>sdk('authenticated',a==='Bearer synthetic-B'?b:f.owner)
const font=new Uint8Array(await readFile('public/cp05/DejaVuSans.ttf')),icon=new Uint8Array(await readFile('assets/brand/generated/icon-192.png')),light=new Uint8Array(await readFile('apps/android/assets/brand/logo-horizontal.png')),dark=new Uint8Array(await readFile('apps/android/assets/brand/logo-horizontal-dark.png'))
export const quoteHandler=documentHandlerCandidate({archiveApproved:true,emailApproved:false,allowedOrigin:'https://synthetic.invalid',pilotWorkshopId:f.wid,serverWorkshopAccess:true},{userClient:user,trustedClient:()=>trusted,assets:async()=>({font,logo:icon}),provider:()=>{throw Error('EMAIL_OFF')}})
export const closeHandler=finalArchiveHandler({read:true,write:true,origin:'https://synthetic.invalid'},{userClient:user,trustedClient:()=>trusted,assets:async()=>{if(duringClosingAssets){const hook=duringClosingAssets;duringClosingAssets=null;await hook()}return {font,logo:icon}}})
const mpHandler=multipuntoHandler({user,trusted:()=>trusted,assets:async()=>({font,light,dark}),origin:'https://synthetic.invalid',readEnabled:true,writeEnabled:true})
const logoHandler=brandingHandler(brandingPorts(user,trusted),'https://synthetic.invalid')
const post=(handler:(r:Request)=>Promise<Response>,body:unknown,auth='A')=>handler(new Request('https://synthetic.invalid',{method:'POST',headers:{origin:'https://synthetic.invalid',authorization:'Bearer synthetic-'+auth,'content-type':'application/json'},body:JSON.stringify(body)}))
export async function ok(response:Response,name:string){const text=await response.text();assert.equal(response.status,200,name+': '+text);return JSON.parse(text)}
let results:{name:string;status:string}[]=[];let state:any={lab};try{const v=JSON.parse(await readFile(out+'/fixture-state.json','utf8'));if(v.lab===lab){state=v;{const saved=JSON.parse(await readFile(out+'/integration-results.json','utf8'));results=saved.results??saved.cases??[];}for(const [k,data] of JSON.parse(await readFile(out+'/storage-synthetic.json','utf8')))objects.set(k,new Uint8Array(Buffer.from(data,'base64')))}uploads=objects.size}catch{};
export async function save(){await writeFile(out+'/integration-results.json',JSON.stringify({status:'RUNNING',base:'911f6fe073b5d1bae4add5b7385e624ce515644e',results},null,2));await writeFile(out+'/fixture-state.json',JSON.stringify(state));await writeFile(out+'/storage-synthetic.json',JSON.stringify([...objects].map(([k,v])=>[k,Buffer.from(v).toString('base64')]))) }
export async function test(name:string,fn:()=>Promise<void>|void){if(results.some(x=>x.name===name)){console.log('REUSE_CURRENT_LAB_CASE',name);return}await fn();results.push({name,status:'PASS'});console.log('PASS',name);await save()}
const gates=()=>sql("SELECT jsonb_agg(jsonb_build_object('name',p.oid::regprocedure::text,'source',md5(p.prosrc),'acl',p.proacl::text) ORDER BY p.oid) FROM pg_proc p WHERE p.oid IN('public.bt_final_archive_source(uuid,uuid,uuid,uuid)'::regprocedure,'public.bt_final_archive_document(uuid,uuid)'::regprocedure,'public.bt_plan04_operations_status(uuid)'::regprocedure,'public.bt_commercial_status(uuid)'::regprocedure);")
const fresh=()=>{const vid=sql(`INSERT INTO public.vehicles(workshop_id,customer_id,make,model,model_year) VALUES(${lit(f.wid)},${lit(f.cid)},'Synthetic','Branding Delta',2026) RETURNING id;`);const oid=sql(`INSERT INTO public.work_orders(workshop_id,vehicle_id,complaint,status,intake_odometer) VALUES(${lit(f.wid)},${lit(vid)},'Synthetic branding validation','inspecting',120000) RETURNING id;`);sql(`INSERT INTO public.inspection_findings(workshop_id,order_id,vehicle_id,category,result,note,resolution) VALUES(${lit(f.wid)},${lit(oid)},${lit(vid)},'Multipunto · Luces bajas','ok','Synthetic checked item','not_applicable');`);return oid}
export const makeQuote=(oid:string)=>{const q=invoke('bt_cp05_open_quote',[f.wid,oid,randomUUID()]);const item=randomUUID(),saved=invoke('bt_cp05_save_quote',[f.wid,q.id,q.version,randomUUID(),{price_basis:'net',valid_days:15,terms:'Synthetic terms',comments:'Synthetic branding',items:[{id:item,type:'Servicio',description:'Synthetic confirmed work',quantity100:100,unit_price:10000}]}]);return {q:{...q,version:saved.version},item}}
export const issue=async(q:any,rid=randomUUID())=>{const r=await ok(await post(quoteHandler,{action:'issue',workshopId:f.wid,quoteId:q.id,version:q.version,requestId:rid}),'quote issue');return {revision:r.revision??r,request:rid}}
export const mpInfo=async(o:string)=>ok(await post(mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:o}),'MP info')
export async function mpPrepare(o:string,kind:string,credit:string|null=null,rid=randomUUID()){const i=await mpInfo(o);await ok(await post(mpHandler,{version:2,action:'prepare',workshopId:f.wid,orderId:o,requestId:rid,kind,sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:credit?0:1,partialAck:true,...(credit?{creditId:credit}:{})}),'MP prepare');return sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(rid)};`)}
export async function readMP(o:string,j:any){const doc=j.kind==='draft'?null:sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(j.credit_id)};`);const r=await post(mpHandler,{version:2,action:'read',workshopId:f.wid,orderId:o,...(doc?{documentId:doc}:{jobId:j.id})});assert.equal(r.status,200,await r.clone().text());return new Uint8Array(await r.arrayBuffer())}
export function logoInput(n:number){return new Uint8Array(UPNG.encode([new Uint8Array([n,80,255-n,255,255,255,255,255]).buffer],2,1,0))}
export async function uploadLogo(n:number){const status=invoke('bt_branding_status',[f.wid]),request=randomUUID();const r=await logoHandler(new Request('https://synthetic.invalid/?'+new URLSearchParams({workshopId:f.wid,requestId:request,expectedRevision:String(status.revision)}),{method:'PUT',headers:{authorization:'Bearer synthetic-A',origin:'https://synthetic.invalid','content-type':'image/png'},body:logoInput(n).slice().buffer}));return ok(r,'logo upload')}
export async function finishVisit(oid:string,q:any,revision:any,item:string,label:string){
 const approval=invoke('bt_flow_record_quote_approval',[f.wid,q.id,revision.id,randomUUID(),'phone','Synthetic authorization'])
 sql(`UPDATE public.work_orders SET status='in_service' WHERE id=${lit(oid)};`,'authenticated')
 const report=invoke('bt_flow_record_execution',[f.wid,q.id,revision.id,randomUUID(),{[item]:'performed'},'Synthetic checked work',true])
 sql(`UPDATE public.work_orders SET status='ready' WHERE id=${lit(oid)};`,'authenticated')
 const delivery=invoke('bt_flow_record_handover',[f.wid,report.id,randomUUID(),{vehicleChecked:true,workChecked:true,documentsChecked:true,pendingExplained:true},'in_person','Synthetic handover',true])
 const source=invoke('bt_final_archive_source',[f.wid,oid,revision.id,delivery.id]);assert(source.branding)
 const request=randomUUID(),body={action:'archive',workshopId:f.wid,orderId:oid,revisionId:revision.id,deliveryId:delivery.id,requestId:request}
 if(label==='with-logo')duringClosingAssets=async()=>{state.midRenderReplacement=await uploadLogo(210)}
 const result=await ok(await post(closeHandler,body),'closing archive');const manifest=result.manifest;assert.equal(manifest.documents.length,3)
 const original=objects.get('cp05-quote-documents/'+revision.pdf_object_path)!;assert.equal(manifest.documents.find((d:any)=>d.kind==='quote').sha256,hash(original))
 for(const kind of ['report','handover'] as const){const d=manifest.documents.find((d:any)=>d.kind===kind);const bytes=objects.get(d.bucket+'/'+d.path)!;assert.equal(hash(bytes),d.sha256);await writeFile(out+'/'+label+'-'+kind+'.pdf',bytes)}
 await writeFile(out+'/'+label+'-quote.pdf',original);await writeFile(out+'/'+label+'-quote-snapshot.json',JSON.stringify(revision.payload));await writeFile(out+'/'+label+'-closing-source.json',JSON.stringify(source))
 state[label]={oid,q,revision,item,delivery,approval,report,body,manifest,source}
 const before=uploads;await ok(await post(closeHandler,{...body,requestId:randomUUID()}),'completed closing retry');assert.equal(uploads,before)
 return state[label]
}

const compact=compactHandler({user,trusted:()=>trusted,assets:async()=>({font,light,dark}),origin:'https://synthetic.invalid',readEnabled:true,writeEnabled:true})
const nUnits=()=>sql("SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';")
async function emit(oid:string,kind:string,version=3,credit:string|null=null,rid=randomUUID()){
 const h=version===3?compact:mpHandler,i=await ok(await post(h,{version,action:'info',workshopId:f.wid,orderId:oid}),'info')
 const result=await ok(await post(h,{version,action:'prepare',workshopId:f.wid,orderId:oid,requestId:rid,kind,sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:credit?0:1,partialAck:true,...(credit?{creditId:credit}:{})}),'prepare')
 return {result,job:sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(result.jobId??rid)};`)}
}
async function readBytes(oid:string,job:any,version=3){const doc=job.kind==='final'?sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(job.credit_id)};`):null;const r=await post(version===3?compact:mpHandler,{version,action:'read',workshopId:f.wid,orderId:oid,...(doc?{documentId:doc}:{jobId:job.id})});assert.equal(r.status,200,await r.clone().text());return new Uint8Array(await r.arrayBuffer())}
async function record(oid:string,job:any,auth='A'){const doc=job.kind==='final'?sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(job.credit_id)};`):null;return post(compact,{version:3,action:'record',workshopId:f.wid,orderId:oid,...(doc?{documentId:doc}:{jobId:job.id})},auth)}
async function saveWork(job:any,label:string){const s=sql(`SELECT to_jsonb(s) FROM bt_multipunto_private.snapshots s WHERE id=${lit(job.snapshot_id)};`);await writeFile(out+'/'+label+'-worker.json',JSON.stringify({job,snapshot:s.payload,canonical:s.canonical,snapshotHash:s.snapshot_hash,artifact:null}));return s}
const historicalPolicies=sql("SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM bt_multipunto_private.policy p WHERE id<>'MP-V2-6-COMPACT';"),beforeGates=gates()
sql('UPDATE bt_branding_private.control SET enabled=true,recovery_ready=true,documents_enabled=true,corporate_enabled=true;UPDATE bt_multipunto_private.control SET read_enabled=true,write_enabled=true,recovery_ready=true;')
await test('OFF cohort and incomplete readiness keep both protocols on Corporate5',async()=>{
 const oid=fresh(),old=await ok(await post(mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:oid}),'N-1 info')
 const next=await ok(await post(compact,{version:3,action:'info',workshopId:f.wid,orderId:oid}),'N info');assert.equal(next.snapshotHash,old.snapshotHash)
 sql(`INSERT INTO bt_multipunto_private.compact_rollout(workshop_id,enabled) VALUES(${lit(f.wid)},true);`)
 assert.equal((await ok(await post(compact,{version:3,action:'info',workshopId:f.wid,orderId:oid}),'not ready')).snapshotHash,old.snapshotHash)
 const h=await emit(oid,'final',2);state.historical={oid,...h};state.historical.hash=hash(await readBytes(oid,h.job,2));await writeFile(out+'/historical5.pdf',await readBytes(oid,h.job,2));await saveWork(h.job,'historical5')
 sql(`UPDATE bt_multipunto_private.compact_rollout SET record_ready=true,recovery_ready=true WHERE workshop_id=${lit(f.wid)};`)
 const o=fresh();assert.notEqual((await ok(await post(compact,{version:3,action:'info',workshopId:f.wid,orderId:o}),'ready')).snapshotHash,(await ok(await post(mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:o}),'old')).snapshotHash)
})
for(const label of ['without-logo','with-logo'])await test('Real V3 draft/final and complete immutable record: one shared consumption '+label,async()=>{
 if(label==='with-logo')await uploadLogo(70)
 const oid=fresh();for(const [i,row]of multipuntoTemplateItems().entries()){
  const result=['ok','attention','attention','not_checked'][i%4],note=i%4===2?'PRIORIDAD INMEDIATA: Revisar elemento '+i:i===1?'OBS-LARGA '+('Detalle sintético completo. '.repeat(60))+' FIN-OBS-LARGA':i%4===1?'Atención sintética '+i:''
  sql(`INSERT INTO public.inspection_findings(workshop_id,order_id,vehicle_id,category,result,note,resolution) SELECT ${lit(f.wid)},${lit(oid)},vehicle_id,${lit('Multipunto · '+row.name)},${lit(result)},${lit(note)},${lit(result==='attention'?'pending':'not_applicable')} FROM public.work_orders WHERE id=${lit(oid)};`)
 }
 const n=nUnits(),draft=await emit(oid,'draft'),draftBytes=await readBytes(oid,draft.job),draftRecord=await ok(await record(oid,draft.job),'draft record')
 assert.equal(draftRecord.policyId,'MP-V2-6-COMPACT');assert.equal(draftRecord.items.length,34);assert(draftRecord.items.some((r:any)=>r.note.includes('FIN-OBS-LARGA')))
 // With-logo case promotes through the N-1 wire contract against the expanded reader/renderer.
 const final=await emit(oid,'final',label==='with-logo'?2:3,draft.job.credit_id);assert.equal(final.job.credit_id,draft.job.credit_id);assert.equal(nUnits(),n+1)
 const bytes=await readBytes(oid,final.job),r=await ok(await record(oid,final.job),'final record');assert.equal(r.snapshotHash,draftRecord.snapshotHash);assert.deepEqual(r.items,draftRecord.items)
 await writeFile(out+'/'+label+'-draft.pdf',draftBytes);await writeFile(out+'/'+label+'-final.pdf',bytes);await writeFile(out+'/'+label+'-record.json',JSON.stringify(r,null,2));await saveWork(draft.job,label+'-draft');await saveWork(final.job,label+'-final')
 state[label]={oid,draft,final,hash:hash(bytes),record:r}
 sql(`UPDATE public.inspection_findings SET note='CAMBIO POSTERIOR' WHERE order_id=${lit(oid)} AND note LIKE 'OBS-LARGA%';`)
 assert.deepEqual((await ok(await record(oid,final.job),'immutable record')).items,r.items)
})
await test('N-1 V2 reads MP6 and historical MP5 originals without rendering or consumption',async()=>{
 const v=state['with-logo'],n=nUnits();assert.equal(hash(await readBytes(v.oid,v.final.job,2)),v.hash);assert.equal(nUnits(),n)
 const old=state.historical;assert.equal(hash(await readBytes(old.oid,old.job,3)),old.hash)
})
await test('Rollback disables new compact captures but preserves originals and full records',async()=>{
 sql(`UPDATE bt_multipunto_private.compact_rollout SET enabled=false WHERE workshop_id=${lit(f.wid)};`)
 const v=state['without-logo'];assert.equal(hash(await readBytes(v.oid,v.final.job)),v.hash);assert.equal((await ok(await record(v.oid,v.final.job),'retained')).policyId,'MP-V2-6-COMPACT')
 const n=await emit(fresh(),'draft');assert.equal(sql(`SELECT policy_id FROM bt_multipunto_private.snapshots WHERE id=${lit(n.job.snapshot_id)};`),'MP-V2-5-CORPORATE')
 sql(`UPDATE bt_multipunto_private.compact_rollout SET enabled=true WHERE workshop_id=${lit(f.wid)};`)
})
await test('Foreign actor, revoked session and direct ACL barrier cannot read emission records',async()=>{
 const v=state['with-logo'];assert((await record(v.oid,v.final.job,'B')).status>=400)
 sql(`UPDATE auth.sessions SET not_after=clock_timestamp()-interval '1 second' WHERE id=${lit(f.owner)};`)
 try{assert.equal((await record(v.oid,v.final.job)).status,401)}finally{sql(`UPDATE auth.sessions SET not_after=NULL WHERE id=${lit(f.owner)};`)}
 sql('REVOKE EXECUTE ON FUNCTION public.bt_mp_read(uuid,uuid,uuid,uuid) FROM authenticated;')
 try{assert((await record(v.oid,v.final.job)).status>=400)}finally{sql('GRANT EXECUTE ON FUNCTION public.bt_mp_read(uuid,uuid,uuid,uuid) TO authenticated;')}
 assert.throws(()=>sql('SELECT * FROM bt_multipunto_private.compact_rollout;','authenticated'),/permission denied/)
})
await test('Observed PostgreSQL concurrent same-operation reservation returns one job and one consumption',async()=>{
 const oid=fresh(),rid=randomUUID(),i=await ok(await post(compact,{version:3,action:'info',workshopId:f.wid,orderId:oid}),'concurrent info'),before=nUnits()
 const controller=spawn('docker',['exec','-i',lab,'psql','-X','-qAt','-U','postgres','-d','bytetorque']);let output=''
 const ready=new Promise<void>((resolve,reject)=>{controller.stdout.on('data',v=>{output+=v;if(output.includes('CONTROLLER_READY'))resolve()});controller.on('error',reject)})
 // Same workshop lock used by the approved reservation contract.
 controller.stdin.write(`BEGIN;SELECT pg_advisory_xact_lock(hashtextextended('bt_workshop:'||${lit(f.wid)}::text,0));SELECT 'CONTROLLER_READY';\n`);await ready
 const names=['compact_a_'+rid,'compact_b_'+rid],query=`SELECT public.bt_mp_compact_prepare(${[f.wid,oid,rid,'final',i.sourceHash,i.snapshotHash,1,true,null].map(lit).join(',')});`
 const run=(name:string)=>new Promise<string>((resolve,reject)=>{const p=spawn('docker',args);let stdout='',stderr='';p.stdout.on('data',v=>stdout+=v);p.stderr.on('data',v=>stderr+=v);p.on('close',code=>code?reject(Error(stderr)):resolve(stdout.trim().split('\n').at(-1)!));p.stdin.end(claims('authenticated')+`SET application_name=${lit(name)};`+query)})
 const pending=names.map(run);let observed=0
 try{const deadline=Date.now()+10000;while(observed<2){observed=sql(`SELECT count(*)::int FROM pg_stat_activity WHERE application_name IN(${names.map(lit).join(',')}) AND cardinality(pg_blocking_pids(pid))>0;`);if(Date.now()>deadline)throw Error('CONCURRENCY_NOT_OBSERVED');if(observed<2)await new Promise(r=>setTimeout(r,10))}}finally{controller.stdin.end('COMMIT;\n')}
 const [a,b]=await Promise.all(pending);const left=JSON.parse(a),right=JSON.parse(b);assert.equal(left.id,right.id);assert.equal(left.credit_id,right.credit_id);assert.equal(left.snapshot_id,right.snapshot_id);assert.equal(left.document_id,right.document_id);assert.equal(sql(`SELECT count(*)::int FROM bt_multipunto_private.jobs WHERE id=${lit(rid)};`),1)
 await ok(await post(compact,{version:3,action:'resume',workshopId:f.wid,jobId:rid}),'concurrent resume')
 const job=sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(rid)};`),bytes=await readBytes(oid,job)
 await ok(await post(compact,{version:3,action:'resume',workshopId:f.wid,jobId:rid}),'idempotent retry');assert.equal(hash(await readBytes(oid,job)),hash(bytes));assert.equal(nUnits(),before+1)
 await writeFile(out+'/concurrency.json',JSON.stringify({observedBlockedConnections:observed,oneJob:true,oneConsumption:true,retrySHA256:hash(bytes)}))
})
await test('Strict record HTTP rejects unknown fields and invalid identifiers',async()=>{
 const v=state['with-logo'];for(const extra of [{unexpected:true},{documentId:'invalid'}, {documentId:v.final.job.document_id,jobId:v.final.job.id}]){const r=await post(compact,{version:3,action:'record',workshopId:f.wid,orderId:v.oid,documentId:v.final.job.document_id,...extra});assert.equal(r.status,400)}
})
await test('Partial one-page draft and Basic denial preserve counters and historical originals',async()=>{
 const oid=fresh();sql(`DELETE FROM public.inspection_findings WHERE order_id=${lit(oid)};`)
 const draft=await emit(oid,'draft');await writeFile(out+'/partial-draft.pdf',await readBytes(oid,draft.job));const r=await ok(await record(oid,draft.job),'partial record');assert.equal(r.items.filter((v:any)=>v.state==='unreviewed').length,34)
 const n=nUnits(),snapshots=sql('SELECT count(*)::int FROM bt_multipunto_private.snapshots;')
 sql(`UPDATE bt_platform_private.subscriptions SET plan='basic' WHERE workshop_id=${lit(f.wid)};`)
 try{const i=await ok(await post(compact,{version:3,action:'info',workshopId:f.wid,orderId:oid}),'basic info');assert.equal(i.plan,'basic');assert.equal((await post(compact,{version:3,action:'prepare',workshopId:f.wid,orderId:oid,requestId:randomUUID(),kind:'final',sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:1,partialAck:true})).status,403);assert((await record(oid,draft.job)).status>=400);assert.equal(nUnits(),n);assert.equal(sql('SELECT count(*)::int FROM bt_multipunto_private.snapshots;'),snapshots)}finally{sql(`UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id=${lit(f.wid)};`)}
 assert.equal(sql(`SELECT count(*)::int FROM bt_multipunto_private.documents WHERE id=${lit(state['with-logo'].final.job.document_id)};`),1)
})
assert.deepEqual(gates(),beforeGates);assert.deepEqual(sql("SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM bt_multipunto_private.policy p WHERE id<>'MP-V2-6-COMPACT';"),historicalPolicies)
await save();await writeFile(out+'/integration-results.json',JSON.stringify({status:'PASS',base:'911f6fe073b5d1bae4add5b7385e624ce515644e',cases:results,gate4:'UNCHANGED',historicalPolicies:'UNCHANGED',production:false},null,2)+'\n');console.log('COMPACT_INTEGRATION_PASS',results.length)
