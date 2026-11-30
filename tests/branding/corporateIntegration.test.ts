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
import {commercialDocumentHandler} from '../../server/commercial/documentHandler'
import type {Draft} from '../../src/cp05/contracts'
const lab=process.env.BT_MPF_LAB||'';assert.match(lab,/^bt-mpf-branding-delta-\d+$/)
const out=process.env.BT_BRANDING_DELTA_EVIDENCE||'/tmp/bt-branding-delta-evidence';await mkdir(out,{recursive:true})
const f=JSON.parse(await readFile('/tmp/bt-mpf-fixture.json','utf8')),b='00000000-0000-4000-8000-000000000005'
const hash=(v:Uint8Array)=>createHash('sha256').update(v).digest('hex'),lit=(v:unknown)=>v==null?'NULL':typeof v==='boolean'||typeof v==='number'?String(v):"'"+String(typeof v==='object'?JSON.stringify(v):v).replaceAll("'","''")+"'"
const args=['exec','-i',lab,'psql','-X','-qAt','-P','null=__BT_NULL__','-v','ON_ERROR_STOP=1','-v','VERBOSITY=verbose','-U','postgres','-d','bytetorque']
const claims=(role='postgres',uid:string|null=f.owner,sid=uid)=>`SET ROLE ${role};SET request.jwt.claim.sub=${lit(uid||'')};SET request.jwt.claims=${lit({session_id:sid,aal:uid===f.creator?'aal2':'aal1',exp:2000000000})};`
function sql(q:string,role='postgres',uid:string|null=f.owner,sid=uid):any{const r=spawnSync('docker',args,{input:claims(role,uid,sid)+q,encoding:'utf8',maxBuffer:128*1024*1024});if(r.status||r.error)throw Error(r.stderr);const line=r.stdout.trim().split('\n').at(-1)||'null';if(line==='__BT_NULL__')return null;if(line==='t')return true;if(line==='f')return false;try{return JSON.parse(line)}catch{return line}}
const invoke=(name:string,values:unknown[],role='authenticated',uid:string|null=f.owner,sid=uid)=>sql(`SELECT public.${name}(${values.map(lit).join(',')});`,role,uid,sid)
const objects=new Map<string,Uint8Array>();let duringClosingAssets:(()=>Promise<void>)|null=null;let readHook:((bucket:string,path:string)=>void)|null=null,uploads=0
const rpcNames=new Set(['bt_cp05_completed_issue','bt_cp05_issue_status','bt_cp05_prepare_issue','bt_cp05_finish_issue','bt_plan04_operations_status','bt_cp05_can_download_pdf','bt_commercial_reserve','bt_commercial_cached','bt_commercial_finish','bt_commercial_status','bt_final_archive_source','bt_final_archive_document','bt_final_archive_commit','bt_mp_info','bt_mp_prepare','bt_mp_status','bt_mp_worker','bt_mp_complete','bt_mp_read','bt_mp_renew','bt_plan04_profile','bt_corporate_quote_preview','bt_branding_status','bt_branding_upload_authority','bt_branding_reserve_validated','bt_branding_begin_upload','bt_branding_attest','bt_branding_commit','bt_branding_read'])
const paramOrder=new Map<string,string[]>()
function sdk(role:string,uid:string|null=null,sid=uid):SupabaseClient{
 return {auth:{getUser:async()=>({data:{user:uid&&sql(`SELECT EXISTS(SELECT 1 FROM auth.sessions WHERE user_id=${lit(uid)} AND id=${lit(sid)} AND (not_after IS NULL OR not_after>now()));`)?{id:uid,email_confirmed_at:'synthetic-confirmed'}:null},error:null})},rpc:async(name:string,p:Record<string,unknown>)=>{assert(rpcNames.has(name),'Unexpected RPC '+name);try{let order=paramOrder.get(name);if(!order){order=sql(`SELECT to_jsonb(proargnames[1:pronargs]) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=${lit(name)};`);assert(Array.isArray(order));paramOrder.set(name,order!)}return {data:invoke(name,order!.map(k=>p[k]??null),role,uid,sid),error:null}}catch(e){const message=String(e);console.error('SYNTHETIC_RPC_FAILURE',name,message);return {data:null,error:{message,code:/ERROR:\s+([A-Z0-9]{5}):/.exec(message)?.[1]||'XX000'}}}},
 from:(table:string)=>{assert(['quotes','quote_revisions','workshop_memberships','workshops','customers','vehicles','work_orders'].includes(table));const filters:{key:string;value:unknown}[]=[];const query:any={select:()=>query,eq:(key:string,value:unknown)=>{assert(['id','workshop_id','user_id','status'].includes(key));filters.push({key,value});return query},single:async()=>query.maybeSingle(),maybeSingle:async()=>{try{return {data:sql(`SELECT (SELECT to_jsonb(x) FROM public.${table} x WHERE ${filters.map(x=>x.key+'='+lit(x.value)).join(' AND ')});`,role,uid,sid),error:null}}catch(e){return {data:null,error:{message:String(e)}}}}};return query},
 storage:{from:(bucket:string)=>({upload:async(path:string,value:Uint8Array|Blob,options:{upsert:boolean;contentType:string})=>{assert.equal(role,'service_role');assert.equal(options.upsert,false);const key=bucket+'/'+path;if(objects.has(key))return {error:{statusCode:'409'}};const bytes=value instanceof Blob?new Uint8Array(await value.arrayBuffer()):value.slice();objects.set(key,bytes);uploads++;sql(`INSERT INTO storage.objects(bucket_id,name,metadata) VALUES(${lit(bucket)},${lit(path)},${lit({size:bytes.length,mimetype:options.contentType})});`);await writeFile(out+'/storage-synthetic.json',JSON.stringify([...objects].map(([k,v])=>[k,Buffer.from(v).toString('base64')])));return {error:null,data:{path}}},download:async(path:string)=>{assert.equal(role,'service_role');const bytes=objects.get(bucket+'/'+path);readHook?.(bucket,path);return bytes?{data:new Blob([bytes.slice().buffer]),error:null}:{data:null,error:{statusCode:'404'}}}})}} as unknown as SupabaseClient
}
const trusted=sdk('service_role'),user=(a:string)=>sdk('authenticated',a==='Bearer synthetic-B'?b:f.owner)
const font=new Uint8Array(await readFile('public/cp05/DejaVuSans.ttf')),icon=new Uint8Array(await readFile('assets/brand/generated/icon-192.png')),light=new Uint8Array(await readFile('apps/android/assets/brand/logo-horizontal.png')),dark=new Uint8Array(await readFile('apps/android/assets/brand/logo-horizontal-dark.png'))
const quoteHandler=documentHandlerCandidate({archiveApproved:true,emailApproved:false,allowedOrigin:'https://synthetic.invalid',pilotWorkshopId:f.wid,serverWorkshopAccess:true},{userClient:user,trustedClient:()=>trusted,assets:async()=>({font,logo:icon}),provider:()=>{throw Error('EMAIL_OFF')}})
const closeHandler=finalArchiveHandler({read:true,write:true,origin:'https://synthetic.invalid'},{userClient:user,trustedClient:()=>trusted,assets:async()=>{if(duringClosingAssets){const hook=duringClosingAssets;duringClosingAssets=null;await hook()}return {font,logo:icon}}})
const mpHandler=multipuntoHandler({user,trusted:()=>trusted,assets:async()=>({font,light,dark}),origin:'https://synthetic.invalid',readEnabled:true,writeEnabled:true})
const logoHandler=brandingHandler(brandingPorts(user,trusted),'https://synthetic.invalid')
const post=(handler:(r:Request)=>Promise<Response>,body:unknown,auth='A')=>handler(new Request('https://synthetic.invalid',{method:'POST',headers:{origin:'https://synthetic.invalid',authorization:'Bearer synthetic-'+auth,'content-type':'application/json'},body:JSON.stringify(body)}))
async function ok(response:Response,name:string){const text=await response.text();assert.equal(response.status,200,name+': '+text);return JSON.parse(text)}
let results:{name:string;status:string}[]=[];let state:any={lab};try{const v=JSON.parse(await readFile(out+'/fixture-state.json','utf8'));if(v.lab===lab){state=v;results=JSON.parse(await readFile(out+'/integration-results.json','utf8')).results;for(const [k,data] of JSON.parse(await readFile(out+'/storage-synthetic.json','utf8')))objects.set(k,new Uint8Array(Buffer.from(data,'base64')))}uploads=objects.size}catch{};
async function save(){await writeFile(out+'/integration-results.json',JSON.stringify({status:'RUNNING',base:'451250b40b8022feb0e4c4849277c272b78a8fc8',results},null,2));await writeFile(out+'/fixture-state.json',JSON.stringify(state));await writeFile(out+'/storage-synthetic.json',JSON.stringify([...objects].map(([k,v])=>[k,Buffer.from(v).toString('base64')]))) }
async function test(name:string,fn:()=>Promise<void>|void){if(results.some(x=>x.name===name)){console.log('REUSE_CURRENT_LAB_CASE',name);return}await fn();results.push({name,status:'PASS'});console.log('PASS',name);await save()}
const gates=()=>sql("SELECT jsonb_agg(jsonb_build_object('name',p.oid::regprocedure::text,'source',md5(p.prosrc),'acl',p.proacl::text) ORDER BY p.oid) FROM pg_proc p WHERE p.oid IN('public.bt_final_archive_source(uuid,uuid,uuid,uuid)'::regprocedure,'public.bt_final_archive_document(uuid,uuid)'::regprocedure,'public.bt_plan04_operations_status(uuid)'::regprocedure,'public.bt_commercial_status(uuid)'::regprocedure);")
const fresh=()=>{const vid=sql(`INSERT INTO public.vehicles(workshop_id,customer_id,make,model,model_year) VALUES(${lit(f.wid)},${lit(f.cid)},'Synthetic','Branding Delta',2026) RETURNING id;`);const oid=sql(`INSERT INTO public.work_orders(workshop_id,vehicle_id,complaint,status,intake_odometer) VALUES(${lit(f.wid)},${lit(vid)},'Synthetic branding validation','inspecting',120000) RETURNING id;`);sql(`INSERT INTO public.inspection_findings(workshop_id,order_id,vehicle_id,category,result,note,resolution) VALUES(${lit(f.wid)},${lit(oid)},${lit(vid)},'Multipunto · Luces bajas','ok','Synthetic checked item','not_applicable');`);return oid}
const makeQuote=(oid:string)=>{const q=invoke('bt_cp05_open_quote',[f.wid,oid,randomUUID()]);const item=randomUUID(),saved=invoke('bt_cp05_save_quote',[f.wid,q.id,q.version,randomUUID(),{price_basis:'net',valid_days:15,terms:'Synthetic terms',comments:'Synthetic branding',items:[{id:item,type:'Servicio',description:'Synthetic confirmed work',quantity100:100,unit_price:10000}]}]);return {q:{...q,version:saved.version},item}}
const issue=async(q:any,rid=randomUUID())=>{const r=await ok(await post(quoteHandler,{action:'issue',workshopId:f.wid,quoteId:q.id,version:q.version,requestId:rid}),'quote issue');return {revision:r.revision??r,request:rid}}
const mpInfo=async(o:string)=>ok(await post(mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:o}),'MP info')
async function mpPrepare(o:string,kind:string,credit:string|null=null,rid=randomUUID()){const i=await mpInfo(o);await ok(await post(mpHandler,{version:2,action:'prepare',workshopId:f.wid,orderId:o,requestId:rid,kind,sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:credit?0:1,partialAck:true,...(credit?{creditId:credit}:{})}),'MP prepare');return sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(rid)};`)}
async function readMP(o:string,j:any){const doc=j.kind==='draft'?null:sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(j.credit_id)};`);const r=await post(mpHandler,{version:2,action:'read',workshopId:f.wid,orderId:o,...(doc?{documentId:doc}:{jobId:j.id})});assert.equal(r.status,200,await r.clone().text());return new Uint8Array(await r.arrayBuffer())}
function logoInput(n:number){return new Uint8Array(UPNG.encode([new Uint8Array([n,80,255-n,255,255,255,255,255]).buffer],2,1,0))}
async function uploadLogo(n:number){const status=invoke('bt_branding_status',[f.wid]),request=randomUUID();const r=await logoHandler(new Request('https://synthetic.invalid/?'+new URLSearchParams({workshopId:f.wid,requestId:request,expectedRevision:String(status.revision)}),{method:'PUT',headers:{authorization:'Bearer synthetic-A',origin:'https://synthetic.invalid','content-type':'image/png'},body:logoInput(n).slice().buffer}));return ok(r,'logo upload')}
async function finishVisit(oid:string,q:any,revision:any,item:string,label:string){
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

const commercialHandler=commercialDocumentHandler({user,trusted:()=>trusted,assets:async()=>({font,logo:icon,light,dark})},'https://synthetic.invalid')
sql('UPDATE bt_multipunto_private.control SET read_enabled=true,write_enabled=true,recovery_ready=true;UPDATE bt_branding_private.control SET enabled=true,recovery_ready=true,documents_enabled=true;')
if(!results.length){
const beforeGates=gates(),oldPolicies=sql('SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM bt_multipunto_private.policy p;')
const historicOrder=fresh(),historicQuote=makeQuote(historicOrder),historicIssue=await issue(historicQuote.q)
const historicPDF=objects.get('cp05-quote-documents/'+historicIssue.revision.pdf_object_path)!,historicHash=hash(historicPDF)
// Apply only new SQL to an isolated current baseline, with the existing barrier method.
const gateList='public.bt_plan04_operations_status(uuid),public.bt_final_archive_document(uuid,uuid),public.bt_final_archive_source(uuid,uuid,uuid,uuid),public.bt_commercial_status(uuid)'
sql(await readFile('docs/sql/BT_WORKSHOP_BRANDING_03_POLICY_CANDIDATE.sql','utf8'))
sql('REVOKE EXECUTE ON FUNCTION '+gateList+' FROM authenticated;')
sql(await readFile('docs/sql/BT_WORKSHOP_BRANDING_03_CANDIDATE.sql','utf8'))
sql('GRANT EXECUTE ON FUNCTION '+gateList+' TO authenticated;')
await test('Corporate install stays OFF, preserves public GATE4 and all historical policies',()=>{
 assert.equal(sql('SELECT corporate_enabled FROM bt_branding_private.control;'),false)
 assert.deepEqual(gates(),beforeGates)
 assert.deepEqual(sql("SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM bt_multipunto_private.policy p WHERE id<>'MP-V2-5-CORPORATE';"),oldPolicies)
})
await test('Preexisting quote retry remains byte-identical with the new selector installed',async()=>{
 const again=await issue(historicQuote.q,historicIssue.request);assert.equal(again.revision.pdf_sha256,historicHash)
 assert.equal(hash(objects.get('cp05-quote-documents/'+again.revision.pdf_object_path)!),historicHash)
})

}
sql('UPDATE bt_branding_private.control SET corporate_enabled=true;')
for(const label of ['without-logo','with-logo']){
 await test('Corporate four real HTTP routes '+label,async()=>{
  if(label==='with-logo')state.logo=await uploadLogo(30)
  const oid=fresh(),n=sql("SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';"),draft=await mpPrepare(oid,'draft'),draftBytes=await readMP(oid,draft)
  const snapshot=sql(`SELECT to_jsonb(s) FROM bt_multipunto_private.snapshots s JOIN bt_multipunto_private.jobs j ON j.snapshot_id=s.id WHERE j.id=${lit(draft.id)};`)
  assert.equal(snapshot.policy_id,'MP-V2-5-CORPORATE');assert.equal(JSON.parse(snapshot.payload.branding.canonical).policy.renderer,'BT-BRANDING-CORPORATE-2')
  const final=await mpPrepare(oid,'final',draft.credit_id);assert.equal(final.credit_id,draft.credit_id)
  const finalBytes=await readMP(oid,final);assert.equal(sql("SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';"),n+1)
  await writeFile(out+'/'+label+'-multipunto.pdf',finalBytes);await writeFile(out+'/'+label+'-multipunto-draft.pdf',draftBytes)
  await writeFile(out+'/'+label+'-mp-worker.json',JSON.stringify({job:sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE j.id=${lit(final.id)};`),snapshot:snapshot.payload,canonical:snapshot.canonical,snapshotHash:snapshot.snapshot_hash,artifact:null}))
  const{q,item}=makeQuote(oid),request=randomUUID(),pair=await Promise.all([issue(q,request),issue(q,request)]);assert.equal(pair[0].revision.id,pair[1].revision.id)
  const revision=pair[0].revision;assert.equal(JSON.parse(revision.payload.workshop.branding.canonical).policy.renderer,'BT-BRANDING-CORPORATE-2')
  const visit=await finishVisit(oid,q,revision,item,label);assert.equal(JSON.parse(visit.source.branding.canonical).policy.renderer,'BT-BRANDING-CORPORATE-2')
  state[label]={...visit,draft,final};assert.equal(hash(await readMP(oid,final)),hash(finalBytes))
 })
}
await test('Real quote draft HTTP is branded and watermarked without commercial consumption',async()=>{
 const oid=fresh(),{q,item}=makeQuote(oid),draft:Draft={price_basis:'net',valid_days:15,terms:'Synthetic terms',comments:'Synthetic preview',items:[{id:item,type:'Servicio',description:'Synthetic confirmed work',quantity:1,price:10000,performed:false}]}
 const before=sql('SELECT count(*) FROM bt_commercial_private.consumption;')
 const r=await post(commercialHandler,{action:'draft',workshopId:f.wid,quoteId:q.id,draft});assert.equal(r.status,200,await r.clone().text())
 const bytes=new Uint8Array(await r.arrayBuffer());assert(bytes.length>10000);await writeFile(out+'/with-logo-quote-draft.pdf',bytes)
 assert.equal(sql('SELECT count(*) FROM bt_commercial_private.consumption;'),before)
 const fullQuote=sql(`SELECT to_jsonb(x) FROM public.quotes x WHERE id=${lit(q.id)};`)
 const [c,v,o]=['customers','vehicles','work_orders'].map((table,i)=>sql(`SELECT to_jsonb(x) FROM public.${table} x WHERE id=${lit([fullQuote.customer_id,fullQuote.vehicle_id,fullQuote.order_id][i])};`))
 const profile=invoke('bt_plan04_profile',[f.wid]),capture=invoke('bt_corporate_quote_preview',[f.wid,q.id])
 await writeFile(out+'/quote-draft-source.json',JSON.stringify({bundle:{quote:fullQuote,source:{workshop:{id:f.wid,name:sql(`SELECT name FROM public.workshops WHERE id=${lit(f.wid)};`),contactEmail:profile.email,phone:profile.phone,address:profile.address},customer:c,vehicle:v,order:o},items:[],revisions:[],deliveries:[],events:[]},draft,capture}))
 state.draftQuote=q;assert.equal(JSON.parse(capture.canonical).policy.renderer,'BT-BRANDING-CORPORATE-2')
})
await test('Captured logo and original quote survive replacement and rollout OFF',async()=>{
 const visit=state['with-logo'],captured=visit.source.branding,old=visit.revision.pdf_sha256
 await uploadLogo(170)
 assert.deepEqual(sql(`SELECT bt_branding_private.capture_header_selected(${lit(f.wid)},'execution',${lit(visit.delivery.id)});`),captured)
 sql('UPDATE bt_branding_private.control SET corporate_enabled=false;')
 const retry=await issue(visit.q,visit.body.requestId);assert.equal(retry.revision.pdf_sha256,old)
 const bytes=await readMP(visit.oid,visit.final);assert(bytes.length>1000)
 sql('UPDATE bt_branding_private.control SET corporate_enabled=true;')
})
await test('A/B isolation and revoked session deny all changed documentary routes',async()=>{
 const visit=state['with-logo'];for(const [handler,body]of [[quoteHandler,{action:'download',workshopId:f.wid,revisionId:visit.revision.id,requestId:randomUUID()}],[mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:visit.oid}],[closeHandler,{action:'download',workshopId:f.wid,revisionId:visit.revision.id,kind:'report'}]]as const){const r=await post(handler,body,'B');assert(r.status>=400)}
 sql(`UPDATE auth.sessions SET not_after=clock_timestamp()-interval '1 second' WHERE id=${lit(f.owner)};`)
 try{const r=await post(mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:visit.oid});assert(r.status>=400)}finally{sql(`UPDATE auth.sessions SET not_after=NULL WHERE id=${lit(f.owner)};`)}
})
await test('BASIC multipunto refusal preserves snapshot/capture/credit counts',async()=>{
 const oid=fresh(),before=sql('SELECT jsonb_build_array((SELECT count(*) FROM bt_branding_private.document_refs),(SELECT count(*) FROM bt_multipunto_private.snapshots),(SELECT count(*) FROM bt_commercial_private.consumption));')
 sql(`UPDATE bt_platform_private.subscriptions SET plan='basic' WHERE workshop_id=${lit(f.wid)};`)
 try{const i=await mpInfo(oid),r=await post(mpHandler,{version:2,action:'prepare',workshopId:f.wid,orderId:oid,kind:'final',requestId:randomUUID(),sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:1,partialAck:true});assert.equal(r.status,403)}finally{sql(`UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id=${lit(f.wid)};`)}
 assert.deepEqual(sql('SELECT jsonb_build_array((SELECT count(*) FROM bt_branding_private.document_refs),(SELECT count(*) FROM bt_multipunto_private.snapshots),(SELECT count(*) FROM bt_commercial_private.consumption));'),before)
})
await save();await writeFile(out+'/integration-results.json',JSON.stringify({status:'PASS',scope:'Corporate changes only; synthetic PG and Storage; no historical suite rerun',results},null,2)+'\n')
console.log('CORPORATE_REAL_ROUTES_PASS',results.length)
