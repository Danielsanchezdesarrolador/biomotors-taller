import {requireReadiness,type Reader} from '../zero-downtime/readiness'
import {compactHandler} from '../../server/multipunto/compact/handler'
/** Actual HTTP handlers -> actual PG17 RPC/RLS -> synthetic private Storage. */
import {spawnSync} from 'node:child_process'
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
const out=process.env.BT_BRANDING_DELTA_EVIDENCE||'/tmp/bt-zdb-evidence';await mkdir(out,{recursive:true})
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
export const gates=()=>sql("SELECT jsonb_agg(jsonb_build_object('name',p.oid::regprocedure::text,'source',md5(p.prosrc),'acl',p.proacl::text) ORDER BY p.oid) FROM pg_proc p WHERE p.oid IN('public.bt_final_archive_source(uuid,uuid,uuid,uuid)'::regprocedure,'public.bt_final_archive_document(uuid,uuid)'::regprocedure,'public.bt_plan04_operations_status(uuid)'::regprocedure,'public.bt_commercial_status(uuid)'::regprocedure);")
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
export async function emit(oid:string,kind:string,version=3,credit:string|null=null,rid=randomUUID()){
 const h=version===3?compact:mpHandler,i=await ok(await post(h,{version,action:'info',workshopId:f.wid,orderId:oid}),'info')
 const result=await ok(await post(h,{version,action:'prepare',workshopId:f.wid,orderId:oid,requestId:rid,kind,sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:credit?0:1,partialAck:true,...(credit?{creditId:credit}:{})}),'prepare')
 return {result,job:sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(result.jobId??rid)};`)}
}
export async function readBytes(oid:string,job:any,version=3){const doc=job.kind==='final'?sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(job.credit_id)};`):null;const r=await post(version===3?compact:mpHandler,{version,action:'read',workshopId:f.wid,orderId:oid,...(doc?{documentId:doc}:{jobId:job.id})});assert.equal(r.status,200,await r.clone().text());return new Uint8Array(await r.arrayBuffer())}
export async function record(oid:string,job:any,auth='A'){const doc=job.kind==='final'?sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(job.credit_id)};`):null;return post(compact,{version:3,action:'record',workshopId:f.wid,orderId:oid,...(doc?{documentId:doc}:{jobId:job.id})},auth)}
export async function saveWork(job:any,label:string){const s=sql(`SELECT to_jsonb(s) FROM bt_multipunto_private.snapshots s WHERE id=${lit(job.snapshot_id)};`);await writeFile(out+'/'+label+'-worker.json',JSON.stringify({job,snapshot:s.payload,canonical:s.canonical,snapshotHash:s.snapshot_hash,artifact:null}));return s}
const frozen=await import(out+'/old-handler.mjs'),old=frozen.multipuntoHandler({user,trusted:()=>trusted,assets:async()=>({font,light,dark}),origin:'https://synthetic.invalid',readEnabled:true,writeEnabled:true})
const policies=()=>sql('SELECT jsonb_agg(to_jsonb(p)ORDER BY id) FROM bt_multipunto_private.policy p;'),initialPolicies=policies(),initialGates=gates(),matrix:any[]=[],activation:any[]=[],start=Date.now()
let generation=1
const oldReader=():Reader=>({id:'N-1',source:'911f6fe073b5d1bae4add5b7385e624ce515644e',generation,checkedAt:Date.now(),renderPolicies:['MP-V2-5-CORPORATE'],readProtocols:[2]})
const newReader=():Reader=>({id:'N',source:'03278f8cd9791e1ae5d0640e3edf87f0b472dc09',generation,checkedAt:Date.now(),renderPolicies:['MP-V2-5-CORPORATE','MP-V2-6-COMPACT'],readProtocols:[2,3]})
function cohort(on:boolean,readers:Reader[]=[newReader()]){
 if(on)requireReadiness({generation,now:Date.now(),readers,recordReady:true,recoveryTables:19,policy:'MP-V2-6-COMPACT'})
 sql(`INSERT INTO bt_multipunto_private.compact_rollout(workshop_id,enabled,record_ready,recovery_ready)VALUES(${lit(f.wid)},${lit(on)},true,true) ON CONFLICT(workshop_id)DO UPDATE SET enabled=excluded.enabled,record_ready=true,recovery_ready=true;`)
 activation.push({on,generation,readers:readers.map(r=>r.id),at:Date.now()-start})
}
function prepareOnly(oid:string,kind:string,version=3,credit:string|null=null,rid=randomUUID()){
 const name=version===3?'bt_mp_compact_info':'bt_mp_info',i=invoke(name,[f.wid,oid]);return invoke(version===3?'bt_mp_compact_prepare':'bt_mp_prepare',[f.wid,oid,rid,kind,i.sourceHash,i.snapshotHash,credit?0:1,true,credit])
}
const dispatch=(server:string,version:number)=>server==='N'?version===3?compact:mpHandler:version===2?old:async()=>Response.json({error:'ENDPOINT_NOT_INSTALLED'},{status:404})
const policyOf=(job:any)=>sql(`SELECT policy_id FROM bt_multipunto_private.snapshots WHERE id=${lit(job.snapshot_id)};`)
sql('UPDATE bt_branding_private.control SET enabled=true,recovery_ready=true,documents_enabled=true,corporate_enabled=true;UPDATE bt_multipunto_private.control SET read_enabled=true,write_enabled=true,recovery_ready=true;')
await test('ZD-B readiness rejects old, absent, duplicate, stale and unacknowledged readers before activation',()=>{
 for(const readers of [[],[oldReader()],[newReader(),oldReader()],[newReader(),newReader()],[{...newReader(),checkedAt:Date.now()-31000}],[{...newReader(),generation:0}]])assert.throws(()=>cohort(true,readers),/ZD_/)
 for(const bad of [{recordReady:false},{recoveryTables:18}])assert.throws(()=>requireReadiness({generation,now:Date.now(),readers:[newReader()],recordReady:true,recoveryTables:19,policy:'MP-V2-6-COMPACT',...bad}),/ZD_/)
 assert.equal(sql('SELECT count(*)::int FROM bt_multipunto_private.compact_rollout;'),0)
})
await test('ZD-B real protocol matrix N-1/N x V2/V3 x OFF/ON, no implicit fallback',async()=>{
 for(const server of ['N-1','N'])for(const on of [false,true])for(const version of [2,3]){
  if(server==='N-1'&&on){assert.throws(()=>cohort(true,[oldReader()]),/ZD_/);cohort(false);matrix.push({server,version,requestedCohort:'ON',status:'BLOCKED_BEFORE_ACTIVATION'});continue}
  cohort(on);const oid=fresh(),h=dispatch(server,version),before=nUnits(),response=await post(h,{version,action:'info',workshopId:f.wid,orderId:oid})
  if(server==='N-1'&&version===3){assert.equal(response.status,404);assert.equal(nUnits(),before);matrix.push({server,version,cohort:'OFF',status:404,fallback:false});continue}
  const i=await ok(response,'matrix info'),rid=randomUUID();await ok(await post(h,{version,action:'prepare',workshopId:f.wid,orderId:oid,requestId:rid,kind:'draft',sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:1,partialAck:true}),'matrix emit')
  const job=sql(`SELECT to_jsonb(j)FROM bt_multipunto_private.jobs j WHERE id=${lit(rid)};`);assert.equal(policyOf(job),server==='N'&&on&&version===3?'MP-V2-6-COMPACT':'MP-V2-5-CORPORATE');assert.equal(nUnits(),before+1)
  matrix.push({server,version,cohort:on?'ON':'OFF',policy:policyOf(job),state:job.state,consumption:1})
 }
 await writeFile(out+'/matrix.json',JSON.stringify(matrix,null,2))
})
await test('ZD-B pre-expansion MP5 pending job and credit survive V3 activation and promotion',async()=>{
 cohort(false);const oid=fresh(),j=prepareOnly(oid,'draft',2),n=nUnits();assert.equal(policyOf(j),'MP-V2-5-CORPORATE');cohort(true)
 await ok(await post(compact,{version:3,action:'resume',workshopId:f.wid,jobId:j.id}),'resume old job on new');const current=sql(`SELECT to_jsonb(j)FROM bt_multipunto_private.jobs j WHERE id=${lit(j.id)};`)
 const final=await emit(oid,'final',3,j.credit_id);assert.equal(final.job.credit_id,j.credit_id);assert.equal(policyOf(final.job),'MP-V2-5-CORPORATE');assert.equal(nUnits(),n+1)
 state.credit5={oid,job:final.job,hash:hash(await readBytes(oid,final.job))};assert(current.state==='PREPARED'||current.state==='DRAFT_CONFIRMED')
})
await test('ZD-B compact pending job survives simulated old isolate without losing credit, expanded reader recovers',async()=>{
 cohort(true);const oid=fresh(),j=prepareOnly(oid,'draft'),n=nUnits();assert.equal(policyOf(j),'MP-V2-6-COMPACT')
 // Deliberately violate inventory in this negative test only: no clean or fallback bytes may escape.
 const bad=await post(old,{version:2,action:'resume',workshopId:f.wid,jobId:j.id});assert(bad.status>=400);assert.equal(nUnits(),n);assert.equal(objects.size,uploads)
 await writeFile(out+'/old-isolate-denial.json',JSON.stringify({status:bad.status,error:await bad.json(),consumption:0,scope:'diagnostic invalid rollout; not an approved activation'}))
 await ok(await post(compact,{version:3,action:'resume',workshopId:f.wid,jobId:j.id}),'recover same MP6 job');const final=await emit(oid,'final',2,j.credit_id);assert.equal(final.job.credit_id,j.credit_id);assert.equal(nUnits(),n+1)
 state.credit6={oid,job:final.job,hash:hash(await readBytes(oid,final.job))}
 const viaOld=await post(old,{version:2,action:'read',workshopId:f.wid,orderId:oid,documentId:final.job.document_id});assert.equal(viaOld.status,200);assert.equal(hash(new Uint8Array(await viaOld.arrayBuffer())),state.credit6.hash)
})
await test('ZD-B old isolate arrival stops new compact admissions; rollback retains MP6 pending work and originals',async()=>{
 cohort(true);const oid=fresh(),j=prepareOnly(oid,'final');generation++;assert.throws(()=>cohort(true,[newReader(),oldReader()]),/ZD_/);cohort(false)
 const i=invoke('bt_mp_compact_info',[f.wid,fresh()]);assert(i)
 await ok(await post(mpHandler,{version:2,action:'resume',workshopId:f.wid,jobId:j.id}),'rollback pending resume');assert.equal(policyOf(j),'MP-V2-6-COMPACT')
 for(const key of ['credit5','credit6']){const v=state[key];assert.equal(hash(await readBytes(v.oid,v.job)),v.hash);assert.equal((await ok(await record(v.oid,v.job),'rollback record')).items.length,34)}
 const next=prepareOnly(fresh(),'draft');assert.equal(policyOf(next),'MP-V2-5-CORPORATE');state.rollbackPending=next
})
await test('ZD-B revocation during Storage read fences bytes, not only request entry',async()=>{
 const v=state.credit6;readHook=()=>{sql(`UPDATE auth.sessions SET not_after=clock_timestamp()-interval '1second' WHERE id=${lit(f.owner)};`);readHook=null}
 try{assert.equal((await post(compact,{version:3,action:'read',workshopId:f.wid,orderId:v.oid,documentId:v.job.document_id})).status,401)}finally{readHook=null;sql(`UPDATE auth.sessions SET not_after=NULL WHERE id=${lit(f.owner)};`)}
 assert.equal(hash(await readBytes(v.oid,v.job)),v.hash)
})
await test('ZD-B deterministic concurrent rollout during archive preserves pinned MP6 and admits next MP5',async()=>{
 cohort(true);const oid=fresh(),n=nUnits(),draft=await emit(oid,'draft'),before=sql(`SELECT to_jsonb(s)FROM bt_multipunto_private.snapshots s WHERE id=${lit(draft.job.snapshot_id)};`);let overlap=false
 readHook=(bucket)=>{if(bucket!=='bt-inspection-documents')return;readHook=null;cohort(false);const newcomer=prepareOnly(fresh(),'draft');assert.equal(policyOf(newcomer),'MP-V2-5-CORPORATE');overlap=true}
 try{const final=await emit(oid,'final',3,draft.job.credit_id);assert(overlap);assert.equal(final.job.credit_id,draft.job.credit_id);assert.equal(nUnits(),n+1);assert.equal(policyOf(final.job),'MP-V2-6-COMPACT');assert.deepEqual(sql(`SELECT to_jsonb(s)FROM bt_multipunto_private.snapshots s WHERE id=${lit(draft.job.snapshot_id)};`),before);state.overlap={oid,job:final.job,hash:hash(await readBytes(oid,final.job))}}finally{readHook=null}
})
await test('ZD-B stale displayed policy during cohort switch fails closed before reserve, explicit refreshed retry',async()=>{
 cohort(false);const oid=fresh(),i=invoke('bt_mp_compact_info',[f.wid,oid]),n=nUnits();cohort(true)
 const r=await post(compact,{version:3,action:'prepare',workshopId:f.wid,orderId:oid,requestId:randomUUID(),kind:'draft',sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:1,partialAck:true});assert.equal(r.status,409);assert.equal(nUnits(),n)
 assert((await r.json()).error==='MP_SOURCE_CHANGED');const updated=await emit(oid,'draft');assert.equal(policyOf(updated.job),'MP-V2-6-COMPACT');assert.equal(nUnits(),n+1)
})
assert.deepEqual(gates(),initialGates);assert.deepEqual(policies(),initialPolicies)
await writeFile(out+'/coexistence-results.json',JSON.stringify({status:'PASS',base:'03278f8cd9791e1ae5d0640e3edf87f0b472dc09',cases:results,matrix,activation,elapsedMs:Date.now()-start,gate4:'UNCHANGED',policies:'UNCHANGED',readinessScope:'Lab orchestrator only; no production isolate discovery or hosted rollout proof',availabilitySLO:'NOT_MEASURED_ZD_D_PENDING',historicalNineGroups:'REUSED_PRIOR_EVIDENCE_NOT_RERUN',production:false,backup:false},null,2));console.log('ZD_B_COEXISTENCE_PASS',results.length)
