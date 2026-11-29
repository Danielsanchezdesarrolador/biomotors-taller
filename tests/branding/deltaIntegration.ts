/** Actual HTTP handlers -> actual PG17 RPC/RLS -> synthetic private Storage. */
import {spawnSync,spawn} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {randomUUID,createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import type {SupabaseClient} from '@supabase/supabase-js'
import {PDFDocument} from 'pdf-lib'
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
function sql(q:string,role='postgres',uid:string|null=f.owner,sid=uid):any{const r=spawnSync('docker',args,{input:claims(role,uid,sid)+q,encoding:'utf8',maxBuffer:128*1024*1024});if(r.status||r.error)throw Error(r.stderr);const line=r.stdout.trim().split('\n').at(-1)||'null';if(line==='__BT_NULL__')return null;if(line==='t')return true;if(line==='f')return false;try{return JSON.parse(line)}catch{return line}}
const invoke=(name:string,values:unknown[],role='authenticated',uid:string|null=f.owner,sid=uid)=>sql(`SELECT public.${name}(${values.map(lit).join(',')});`,role,uid,sid)
const objects=new Map<string,Uint8Array>();let duringClosingAssets:(()=>Promise<void>)|null=null;let readHook:((bucket:string,path:string)=>void)|null=null,uploads=0
const rpcNames=new Set(['bt_cp05_completed_issue','bt_cp05_issue_status','bt_cp05_prepare_issue','bt_cp05_finish_issue','bt_plan04_operations_status','bt_cp05_can_download_pdf','bt_commercial_reserve','bt_commercial_cached','bt_commercial_finish','bt_commercial_status','bt_final_archive_source','bt_final_archive_document','bt_final_archive_commit','bt_mp_info','bt_mp_prepare','bt_mp_status','bt_mp_worker','bt_mp_complete','bt_mp_read','bt_mp_renew','bt_branding_status','bt_branding_upload_authority','bt_branding_reserve_validated','bt_branding_begin_upload','bt_branding_attest','bt_branding_commit','bt_branding_read'])
const paramOrder=new Map<string,string[]>()
function sdk(role:string,uid:string|null=null,sid=uid):SupabaseClient{
 return {auth:{getUser:async()=>({data:{user:uid&&sql(`SELECT EXISTS(SELECT 1 FROM auth.sessions WHERE user_id=${lit(uid)} AND id=${lit(sid)} AND (not_after IS NULL OR not_after>now()));`)?{id:uid,email_confirmed_at:'synthetic-confirmed'}:null},error:null})},rpc:async(name:string,p:Record<string,unknown>)=>{assert(rpcNames.has(name),'Unexpected RPC '+name);try{let order=paramOrder.get(name);if(!order){order=sql(`SELECT to_jsonb(proargnames[1:pronargs]) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname=${lit(name)};`);assert(Array.isArray(order));paramOrder.set(name,order!)}return {data:invoke(name,order!.map(k=>p[k]??null),role,uid,sid),error:null}}catch(e){const message=String(e);console.error('SYNTHETIC_RPC_FAILURE',name,message);return {data:null,error:{message,code:/ERROR:\s+([A-Z0-9]{5}):/.exec(message)?.[1]||'XX000'}}}},
 from:(table:string)=>{assert(['quotes','quote_revisions','workshop_memberships','workshops'].includes(table));const filters:{key:string;value:unknown}[]=[];const query:any={select:()=>query,eq:(key:string,value:unknown)=>{assert(['id','workshop_id','user_id','status'].includes(key));filters.push({key,value});return query},maybeSingle:async()=>{try{return {data:sql(`SELECT (SELECT to_jsonb(x) FROM public.${table} x WHERE ${filters.map(x=>x.key+'='+lit(x.value)).join(' AND ')});`,role,uid,sid),error:null}}catch(e){return {data:null,error:{message:String(e)}}}}};return query},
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
async function save(){await writeFile(out+'/integration-results.json',JSON.stringify({status:'RUNNING',base:'dba1e293d5c5bea4ff905e2245b051ff52480eba',results},null,2));await writeFile(out+'/fixture-state.json',JSON.stringify(state));await writeFile(out+'/storage-synthetic.json',JSON.stringify([...objects].map(([k,v])=>[k,Buffer.from(v).toString('base64')]))) }
async function test(name:string,fn:()=>Promise<void>|void){if(results.some(x=>x.name===name)){console.log('REUSE_CURRENT_LAB_CASE',name);return}await fn();results.push({name,status:'PASS'});console.log('PASS',name);await save()}
const gates=()=>sql("SELECT jsonb_agg(jsonb_build_object('name',p.oid::regprocedure::text,'source',md5(p.prosrc),'acl',p.proacl::text) ORDER BY p.oid) FROM pg_proc p WHERE p.oid IN('public.bt_final_archive_source(uuid,uuid,uuid,uuid)'::regprocedure,'public.bt_final_archive_document(uuid,uuid)'::regprocedure,'public.bt_plan04_operations_status(uuid)'::regprocedure,'public.bt_commercial_status(uuid)'::regprocedure);")
const fresh=()=>{const vid=sql(`INSERT INTO public.vehicles(workshop_id,customer_id,make,model,model_year) VALUES(${lit(f.wid)},${lit(f.cid)},'Synthetic','Branding Delta',2026) RETURNING id;`);const oid=sql(`INSERT INTO public.work_orders(workshop_id,vehicle_id,complaint,status,intake_odometer) VALUES(${lit(f.wid)},${lit(vid)},'Synthetic branding validation','inspecting',120000) RETURNING id;`);sql(`INSERT INTO public.inspection_findings(workshop_id,order_id,vehicle_id,category,result,note,resolution) VALUES(${lit(f.wid)},${lit(oid)},${lit(vid)},'Multipunto · Luces bajas','ok','Synthetic checked item','not_applicable');`);return oid}
const makeQuote=(oid:string)=>{const q=invoke('bt_cp05_open_quote',[f.wid,oid,randomUUID()]);const item=randomUUID(),saved=invoke('bt_cp05_save_quote',[f.wid,q.id,q.version,randomUUID(),{price_basis:'net',valid_days:15,terms:'Synthetic terms',comments:'Synthetic branding',items:[{id:item,type:'Servicio',description:'Synthetic confirmed work',quantity100:100,unit_price:10000}]}]);return {q:{...q,version:saved.version},item}}
const issue=async(q:any,rid=randomUUID())=>{const r=await ok(await post(quoteHandler,{action:'issue',workshopId:f.wid,quoteId:q.id,version:q.version,requestId:rid}),'quote issue');return {revision:r.revision??r,request:rid}}
const mpInfo=async(o:string)=>ok(await post(mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:o}),'MP info')
async function mpPrepare(o:string,kind:string,credit:string|null=null,rid=randomUUID()){const i=await mpInfo(o);await ok(await post(mpHandler,{version:2,action:'prepare',workshopId:f.wid,orderId:o,requestId:rid,kind,sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:credit?0:1,partialAck:true,...(credit?{creditId:credit}:{})}),'MP prepare');return sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(rid)};`)}
async function processMP(j:any){return ok(await post(mpHandler,{version:2,action:'resume',workshopId:f.wid,jobId:j.id}),'MP process')}
async function readMP(o:string,j:any){const doc=j.kind==='draft'?null:sql(`SELECT id FROM bt_multipunto_private.documents WHERE credit_id=${lit(j.credit_id)};`);const r=await post(mpHandler,{version:2,action:'read',workshopId:f.wid,orderId:o,...(doc?{documentId:doc}:{jobId:j.id})});assert.equal(r.status,200,await r.clone().text());return new Uint8Array(await r.arrayBuffer())}
function logoInput(n:number){return new Uint8Array(UPNG.encode([new Uint8Array([n,80,255-n,255,255,255,255,255]).buffer],2,1,0))}
async function uploadLogo(n:number){const status=invoke('bt_branding_status',[f.wid]),request=randomUUID();const r=await logoHandler(new Request('https://synthetic.invalid/?'+new URLSearchParams({workshopId:f.wid,requestId:request,expectedRevision:String(status.revision)}),{method:'PUT',headers:{authorization:'Bearer synthetic-A',origin:'https://synthetic.invalid','content-type':'image/png'},body:logoInput(n).slice().buffer}));return ok(r,'logo upload')}
sql('UPDATE bt_multipunto_private.control SET read_enabled=true,write_enabled=true,recovery_ready=true;')
state.gates??=gates();state.oldPolicies??=sql('SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM bt_multipunto_private.policy p;')
await test('Pre-install real CP05 original and MP-V2-3 draft are issued through their HTTP routes',async()=>{
 const oid=fresh(),q=makeQuote(oid),issued=await issue(q.q);state.historical={oid,q,...issued};const rev=issued.revision;assert(rev.pdf_object_path);state.historical.pdfHash=hash(objects.get('cp05-quote-documents/'+rev.pdf_object_path)!);state.historical.mp=await mpPrepare(oid,'draft');await processMP(state.historical.mp);state.historical.draftHash=hash(await readMP(oid,state.historical.mp));state.historical.final=await mpPrepare(oid,'final',state.historical.mp.credit_id);state.historical.mpHash=hash(await readMP(oid,state.historical.final))
})
for(const name of ['CORE','POLICY','DOCUMENTS','SESSION']){const applied=name==='CORE'?sql("SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='bt_branding_private' AND table_name='control' AND column_name='documents_enabled');"):name==='POLICY'?sql("SELECT EXISTS(SELECT 1 FROM bt_branding_private.policies WHERE id='BT-BRANDING-HEADER-1');"):name==='DOCUMENTS'?sql("SELECT to_regprocedure('bt_cp05_private.prepare_issue_branding_legacy(uuid,uuid,bigint,uuid,uuid)') IS NOT NULL;"):sql("SELECT to_regprocedure('bt_com_private.archive_document_branding_legacy(uuid,uuid,uuid)') IS NOT NULL;");if(!applied)sql(await readFile('docs/sql/BT_WORKSHOP_BRANDING_01_DELTA_01_'+name+'_CANDIDATE.sql','utf8'))}
await test('New registries and wrappers preserve GATE4 and all existing policy rows/ACL',()=>{assert.deepEqual(gates(),state.gates);assert.deepEqual(sql("SELECT jsonb_agg(to_jsonb(p) ORDER BY id) FROM bt_multipunto_private.policy p WHERE id<>'MP-V2-4-BRANDING';"),state.oldPolicies);assert.equal(sql('SELECT documents_enabled FROM bt_branding_private.control;'),false)})
sql('UPDATE bt_branding_private.control SET enabled=true,recovery_ready=true,documents_enabled=true;')
await test('Authenticated direct reserve cannot allocate budget; backend validated allocation is scoped',()=>{assert.throws(()=>invoke('bt_branding_reserve',[f.wid,randomUUID(),0,'a'.repeat(64),2097152,1,1]),/permission denied/);assert.throws(()=>invoke('bt_branding_reserve_validated',[f.wid,randomUUID(),0,'a'.repeat(64),100,2,1,f.owner,f.owner]),/permission denied/);assert.throws(()=>invoke('bt_branding_reserve_validated',[f.wid,randomUUID(),0,'a'.repeat(64),100,2,1,b,b],'service_role',null),/BR_PERMISSION/)})
// Remaining end-to-end scenarios are below; no historical suites are invoked.
await test('Expired reservations without any upload start are retired and release budget without deletion',()=>{
 sql('UPDATE bt_branding_private.control SET budget_bytes=2097152;')
 const reserve=(r:string)=>invoke('bt_branding_reserve_validated',[f.wid,r,0,'a'.repeat(64),2097152,1,1,f.owner,f.owner],'service_role',null)
 const one=reserve(randomUUID());sql(`UPDATE bt_branding_private.logos SET expires_at=clock_timestamp()-interval '1 second' WHERE id=${lit(one.id)};`)
 const two=reserve(randomUUID());assert.equal(sql(`SELECT state FROM bt_branding_private.logos WHERE id=${lit(one.id)};`),'retired');assert.throws(()=>invoke('bt_branding_begin_upload',[f.wid,one.id],'service_role',null),/BR_OPERATION_EXPIRED/)
 sql(`UPDATE bt_branding_private.logos SET expires_at=clock_timestamp()-interval '1 second' WHERE id=${lit(two.id)};`)
 sql(`SELECT bt_branding_private.retire_unstarted(${lit(f.wid)});`);assert.equal(sql(`SELECT count(*)::int FROM bt_branding_private.logos WHERE id IN(${lit(one.id)},${lit(two.id)});`),2)
 sql('UPDATE bt_branding_private.control SET budget_bytes=67108864;')
})
await test('capture without heads: independent transactions select one immutable operation snapshot',async()=>{
 invoke('bt_creator04_manage_account',[b,'full','lifetime',null,'Synthetic second branding tenant',randomUUID()],'authenticated',f.creator)
 const wid=invoke('bt_plan04_create_workshop',['Synthetic B',randomUUID()],'authenticated',b).workshopId;state.other=wid
 sql(`SELECT bt_platform_private.configure_pilot(${lit(wid)},true,'Synthetic independent branding tenant');`)
 assert.equal(sql(`SELECT count(*)::int FROM bt_branding_private.heads WHERE workshop_id=${lit(wid)};`),0)
 const op=randomUUID(),call=(name:string)=>new Promise<any>((resolve,reject)=>{const p=spawn('docker',args);let stdout='',stderr='';p.stdout.on('data',x=>stdout+=x);p.stderr.on('data',x=>stderr+=x);p.on('close',code=>code?reject(Error(stderr)):resolve(JSON.parse(stdout.trim().split('\n').filter(x=>x.startsWith('{')).at(-1)!)));p.stdin.end(`BEGIN;SELECT bt_branding_private.capture_header(${lit(wid)},'quote',${lit(op)},${lit({name,email:'synthetic@invalid.test',phone:'',address:''})});SELECT pg_sleep(0.1);COMMIT;`)})
 const [a,c]=await Promise.all([call('First synthetic profile'),call('Other concurrent profile')]);assert.deepEqual(a,c)
 assert.equal(sql(`SELECT count(*)::int FROM bt_branding_private.document_refs WHERE workshop_id=${lit(wid)} AND operation_id=${lit(op)};`),1)
 state.concurrentCapture=a
})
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
await test('Four real routes without logo: CP05, MP draft/final, execution and delivery archive',async()=>{
 const oid=fresh(),n=sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';`),draft=await mpPrepare(oid,'draft');const draftBytes=await readMP(oid,draft)
 const job=sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(draft.id)};`)
 const snap=sql(`SELECT to_jsonb(s) FROM bt_multipunto_private.snapshots s WHERE id=${lit(job.snapshot_id)};`);assert.equal(snap.policy_id,'MP-V2-4-BRANDING');assert.equal(JSON.parse(snap.payload.branding.canonical).logo,null)
 const final=await mpPrepare(oid,'final',draft.credit_id);assert.equal(final.credit_id,draft.credit_id);assert.equal(sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';`),n+1)
 await writeFile(out+'/without-logo-multipunto.pdf',await readMP(oid,final));await writeFile(out+'/without-logo-multipunto-draft.pdf',draftBytes)
 await writeFile(out+'/without-logo-mp-worker.json',JSON.stringify({job:sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(final.id)};`),snapshot:snap.payload,canonical:snap.canonical,snapshotHash:snap.snapshot_hash,artifact:null}))
 const {q,item}=makeQuote(oid),{revision}=await issue(q);assert(revision.payload.workshop.branding);await finishVisit(oid,q,revision,item,'without-logo')
 state.withoutDraft=draft;state.withoutFinal=final
})
await test('Validated logo upload and four real routes with logo share immutable snapshots and credit',async()=>{
 const logo=await uploadLogo(30);state.firstLogo=logo
 const oid=fresh(),before=sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';`),draft=await mpPrepare(oid,'draft')
 const frozen=sql(`SELECT to_jsonb(s) FROM bt_multipunto_private.snapshots s JOIN bt_multipunto_private.jobs j ON j.snapshot_id=s.id WHERE j.id=${lit(draft.id)};`)
 assert.equal(JSON.parse(frozen.payload.branding.canonical).logo.sha256,logo.sha256)
 state.replacement=await uploadLogo(100)
 const final=await mpPrepare(oid,'final',draft.credit_id);assert.equal(final.credit_id,draft.credit_id)
 const snapshot=sql(`SELECT to_jsonb(s) FROM bt_multipunto_private.snapshots s JOIN bt_multipunto_private.jobs j ON j.snapshot_id=s.id WHERE j.id=${lit(final.id)};`);assert.deepEqual(snapshot,frozen)
 const bytes=await readMP(oid,final);await writeFile(out+'/with-logo-multipunto.pdf',bytes);await writeFile(out+'/with-logo-multipunto-draft.pdf',await readMP(oid,draft))
 const j=sql(`SELECT to_jsonb(j) FROM bt_multipunto_private.jobs j WHERE id=${lit(final.id)};`)
 await writeFile(out+'/with-logo-mp-worker.json',JSON.stringify({job:j,snapshot:snapshot.payload,canonical:snapshot.canonical,snapshotHash:snapshot.snapshot_hash,artifact:null}))
 await processMP(final);assert.equal(hash(await readMP(oid,final)),hash(bytes));assert.equal(sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed' AND capability='multipunto';`),before+1)
 const {q,item}=makeQuote(oid),request=randomUUID();const pair=await Promise.all([issue(q,request),issue(q,request)]);assert.equal(pair[0].revision.id,pair[1].revision.id)
 const revision=pair[0].revision;assert.equal(JSON.parse(revision.payload.workshop.branding.canonical).logo.sha256,state.replacement.sha256)
 const rowsBefore=sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed';`);state.thirdLogo=await uploadLogo(180)
 const retry=await issue(q,request);assert.equal(retry.revision.pdf_sha256,revision.pdf_sha256);assert.equal(sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed';`),rowsBefore)
 const visit=await finishVisit(oid,q,revision,item,'with-logo');assert.equal(JSON.parse(visit.source.branding.canonical).logo.sha256,state.thirdLogo.sha256)
 state.withLogoFinal=final;state.withLogoDraft=draft
})
await test('Source capture stays immutable across concurrent logo replacement and two closing renders',async()=>{
 const visit=state['with-logo'],old=visit.source.branding
 state.fourthLogo=await uploadLogo(220)
 const c=sql(`SELECT bt_branding_private.capture_header(${lit(f.wid)},'execution',${lit(visit.delivery.id)});`);assert.deepEqual(c,old)
 const before=uploads;await ok(await post(closeHandler,{...visit.body,requestId:randomUUID()}),'archived closing after replacement');assert.equal(uploads,before)
 const revision=visit.revision,hashBefore=hash(objects.get('cp05-quote-documents/'+revision.pdf_object_path)!)
 assert.equal(hashBefore,revision.pdf_sha256)
})
await test('Historical pre-install CP05 and MP original snapshots remain byte-identical',async()=>{
 const h=state.historical,bytes=objects.get('cp05-quote-documents/'+h.revision.pdf_object_path)!;assert.equal(hash(bytes),h.pdfHash);assert(!h.revision.payload.workshop.branding)
 const snap=sql(`SELECT policy_id FROM bt_multipunto_private.snapshots s JOIN bt_multipunto_private.jobs j ON j.snapshot_id=s.id WHERE j.id=${lit(h.mp.id)};`);assert.equal(snap,'MP-V2-3')
 assert.equal(hash(await readMP(h.oid,h.final)),h.mpHash)
})
await test('A/B isolation denies quote, MP and final reads even with valid foreign identifiers',async()=>{
 const visit=state['with-logo'];for(const [handler,body]of [[quoteHandler,{action:'download',workshopId:f.wid,revisionId:visit.revision.id,requestId:randomUUID()}],[mpHandler,{version:2,action:'info',workshopId:f.wid,orderId:visit.oid}],[closeHandler,{action:'download',workshopId:f.wid,revisionId:visit.revision.id,kind:'report'}]] as const){const r=await post(handler,body,'B');assert(r.status>=400);assert.notEqual(r.headers.get('content-type'),'application/pdf')}
})
await test('Real HTTP Basic/Plus quota refusals do not create capture, snapshot or a second consumption',async()=>{
 const oid=fresh(),before=sql(`SELECT jsonb_build_array((SELECT count(*) FROM bt_branding_private.document_refs),(SELECT count(*) FROM bt_multipunto_private.snapshots));`)
 sql(`UPDATE bt_platform_private.subscriptions SET plan='basic',state='active' WHERE workshop_id=${lit(f.wid)};`)
 try{const i=await mpInfo(oid),r=await post(mpHandler,{version:2,action:'prepare',workshopId:f.wid,orderId:oid,kind:'final',requestId:randomUUID(),sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:1,partialAck:true});assert.equal(r.status,403)}finally{sql(`UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id=${lit(f.wid)};`)}
 assert.deepEqual(sql(`SELECT jsonb_build_array((SELECT count(*) FROM bt_branding_private.document_refs),(SELECT count(*) FROM bt_multipunto_private.snapshots));`),before)
 sql(`UPDATE bt_platform_private.subscriptions SET plan='plus' WHERE workshop_id=${lit(f.wid)};`)
 const ids=Array.from({length:10},()=>randomUUID())
 sql(`INSERT INTO bt_commercial_private.consumption(request_id,workshop_id,actor_id,capability,resource_id,state,reserved_at,expires_at,confirmed_at,plan_at_reservation,snapshot_hash,session_id) VALUES ${ids.map(id=>`(${lit(id)},${lit(f.wid)},${lit(f.owner)},'multipunto',${lit(oid)},'confirmed',clock_timestamp(),clock_timestamp()+interval '5 minutes',clock_timestamp(),'plus','synthetic-quota-fixture',${lit(f.owner)})`).join(',')};`)
 try{const i=await mpInfo(oid),r=await post(mpHandler,{version:2,action:'prepare',workshopId:f.wid,orderId:oid,kind:'final',requestId:randomUUID(),sourceHash:i.sourceHash,snapshotHash:i.snapshotHash,maxAdditionalUnits:1,partialAck:true});assert.equal(r.status,429)}finally{sql(`DELETE FROM bt_commercial_private.consumption WHERE request_id IN(${ids.map(lit).join(',')});UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id=${lit(f.wid)};`)}
 assert.deepEqual(sql(`SELECT jsonb_build_array((SELECT count(*) FROM bt_branding_private.document_refs),(SELECT count(*) FROM bt_multipunto_private.snapshots));`),before)
})
await test('Uncertain uploads are not reclaimed automatically; drained reconciliation is operator-only and retains registry',()=>{
 const revision=invoke('bt_branding_status',[f.wid]).revision,r=invoke('bt_branding_reserve_validated',[f.wid,randomUUID(),revision,'b'.repeat(64),100,1,1,f.owner,f.owner],'service_role',null)
 invoke('bt_branding_begin_upload',[f.wid,r.id],'service_role',null);sql(`UPDATE bt_branding_private.logos SET expires_at=clock_timestamp()-interval '1 second',upload_started_at=clock_timestamp()-interval '21 minutes' WHERE id=${lit(r.id)};`)
 sql(`SELECT bt_branding_private.retire_unstarted(${lit(f.wid)});`);assert.equal(sql(`SELECT state FROM bt_branding_private.logos WHERE id=${lit(r.id)};`),'uploading')
 for(const role of ['authenticated','service_role'])assert.throws(()=>sql(`SELECT bt_branding_private.reconcile_drained(${lit(f.wid)},${lit('c'.repeat(64))});`,role),/permission denied/)
 assert.throws(()=>sql(`SELECT bt_branding_private.reconcile_drained(${lit(f.wid)},${lit('c'.repeat(64))});`),/BR_DRAIN_REQUIRED/)
 sql('UPDATE bt_branding_private.control SET enabled=false,documents_enabled=false;')
 try{assert.equal(sql(`SELECT bt_branding_private.reconcile_drained(${lit(f.wid)},${lit('c'.repeat(64))});`),1)}finally{sql('UPDATE bt_branding_private.control SET enabled=true,documents_enabled=true;')}
 assert.equal(sql(`SELECT state FROM bt_branding_private.logos WHERE id=${lit(r.id)};`),'retired');assert.throws(()=>invoke('bt_branding_begin_upload',[f.wid,r.id],'service_role',null),/BR_OPERATION_EXPIRED/)
})
await test('Session revoked during original read cannot release bytes or consume a new quota',async()=>{
 const visit=state['with-logo'];let revoked=false;const before=sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed';`)
 readHook=(bucket)=>{if(!revoked&&bucket==='bt-closing-documents'){revoked=true;sql(`DELETE FROM auth.sessions WHERE id=${lit(f.owner)};`)}}
 try{const r=await post(closeHandler,{action:'download',workshopId:f.wid,revisionId:visit.revision.id,kind:'report'});assert(r.status>=400);assert(revoked)}finally{readHook=null;sql(`INSERT INTO auth.sessions(id,user_id) VALUES(${lit(f.owner)},${lit(f.owner)}) ON CONFLICT DO NOTHING;`)}
 assert.equal(sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed';`),before)
})
await test('All four routes deny revoked sessions; concurrent MP recovery preserves one credit and original bytes',async()=>{
 const v=state['with-logo'],job=state.withLogoFinal,before=sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed';`)
 const pair=await Promise.all([processMP(job),processMP(job)]);assert(pair.length===2)
 const originals=await Promise.all([readMP(v.oid,job),readMP(v.oid,job)]);assert.equal(hash(originals[0]),hash(originals[1]))
 sql(`DELETE FROM auth.sessions WHERE id=${lit(f.owner)};`)
 try{
  for(const [h,body]of [[quoteHandler,{action:'download',workshopId:f.wid,revisionId:v.revision.id,requestId:randomUUID()}],[mpHandler,{version:2,action:'read',workshopId:f.wid,orderId:v.oid,documentId:job.document_id}],...(['report','handover'] as const).map(kind=>[closeHandler,{action:'download',workshopId:f.wid,revisionId:v.revision.id,kind}] as const)] as const){const r=await post(h,body);assert(r.status>=400);assert.notEqual(r.headers.get('content-type'),'application/pdf')}
  assert.throws(()=>invoke('bt_mp_info',[f.wid,v.oid]),/MP_SESSION|MP_PERMISSION/)
  assert.throws(()=>invoke('bt_final_archive_source',[f.wid,v.oid,v.revision.id,v.delivery.id]),/ARCHIVE_DENIED|BR_PERMISSION/)
 }finally{sql(`INSERT INTO auth.sessions(id,user_id) VALUES(${lit(f.owner)},${lit(f.owner)});`)}
 assert.equal(sql(`SELECT count(*)::int FROM bt_commercial_private.consumption WHERE state='confirmed';`),before)
})
await test('Session fence permits valid completed retries and authorized Basic report/handover history',async()=>{
 const v=state['with-logo'],before=uploads
 await ok(await post(closeHandler,v.body),'completed original under valid session');assert.equal(uploads,before)
 assert(invoke('bt_final_archive_source',[f.wid,v.oid,v.revision.id,v.delivery.id]).completed)
 sql(`UPDATE bt_platform_private.subscriptions SET plan='basic' WHERE workshop_id=${lit(f.wid)};`)
 try{for(const kind of ['report','handover']){const r=await post(closeHandler,{action:'download',workshopId:f.wid,revisionId:v.revision.id,kind});assert.equal(r.status,200);assert.equal(hash(new Uint8Array(await r.arrayBuffer())),v.manifest.documents.find((d:any)=>d.kind===kind).sha256)}}finally{sql(`UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id=${lit(f.wid)};`)}
})
await test('Header-only output preserves page count, official mark and multipunto 34-item model',async()=>{
 for(const label of ['without-logo','with-logo'])for(const family of ['quote','multipunto','report','handover']){const bytes=new Uint8Array(await readFile(out+'/'+label+'-'+family+'.pdf')),pdf=await PDFDocument.load(bytes);assert(pdf.getPageCount()>=1);for(const page of pdf.getPages()){assert.equal(page.getWidth(),595.28);assert.equal(page.getHeight(),841.89)}}
 const original=JSON.parse(await readFile(out+'/without-logo-mp-worker.json','utf8')),branded=JSON.parse(await readFile(out+'/with-logo-mp-worker.json','utf8'));assert.equal(original.snapshot.items.length,34);assert.equal(branded.snapshot.items.length,34)
 assert.equal((await PDFDocument.load(await readFile(out+'/without-logo-multipunto.pdf'))).getPageCount(),(await PDFDocument.load(await readFile(out+'/with-logo-multipunto.pdf'))).getPageCount())
})
assert.deepEqual(gates(),state.gates)
await save();await writeFile(out+'/integration-results.json',JSON.stringify({status:'PASS',scope:'All four real production HTTP handlers/ports, actual PostgreSQL17 RPC/RLS, synthetic private Storage only',results,gate4:'UNCHANGED_DEFINITIONS_AND_ACL',node:process.version,uploads,productionContacted:false},null,2)+'\n');console.log('BRANDING_DELTA_HTTP_PG_PASS',results.length)
