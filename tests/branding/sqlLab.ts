import {spawnSync,spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const lab=process.env.BT_BRANDING_LAB||'';assert.match(lab,/^bt-branding-\d+$/)
const out=process.env.BT_BRANDING_EVIDENCE||'/tmp/bt-branding-evidence'
const id=(n:number)=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),owner=id(2),foreign=id(5)
const lit=(v:unknown)=>v===null?'NULL':typeof v==='number'?String(v):"'"+String(typeof v==='object'?JSON.stringify(v):v).replaceAll("'","''")+"'"
function raw(query:string,role='postgres',uid=owner){return spawnSync('docker',['exec','-i',lab,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','bytetorque'],{input:`SET ROLE ${role};SELECT set_config('request.jwt.claim.sub',${lit(uid)},false);SELECT set_config('request.jwt.claims',${lit({session_id:uid,aal:'aal2'})},false);`+query,encoding:'utf8'})}
function sql(query:string,role='postgres',uid=owner):any{const r=raw(query,role,uid);if(r.status)throw Error(r.stderr);const line=r.stdout.trim().split('\n').at(-1)||'null';try{return JSON.parse(line)}catch{return line}}
const rpc=(name:string,args:unknown[],role='authenticated',uid=owner)=>sql('SELECT public.'+name+'('+args.map(lit).join(',')+');',role,uid)
const results:{name:string;status:string}[]=[];function pass(name:string){results.push({name,status:'PASS'});console.log('PASS',name)}
function deny(fn:()=>unknown,name:string,code?:string){assert.throws(fn,e=>!code||String(e).includes(code));pass(name)}
for(let n=1;n<=6;n++)sql(`INSERT INTO auth.users(id,email) VALUES(${lit(id(n))},${lit('branding-'+n+'@invalid.test')});INSERT INTO auth.sessions(id,user_id) VALUES(${lit(id(n))},${lit(id(n))});`)
sql('INSERT INTO bt_platform_private.creators(user_id) VALUES('+lit(id(1))+');')
const create=(u:string,name:string)=>{rpc('bt_creator04_manage_account',[u,'full','lifetime',null,'Synthetic branding fixture',randomUUID()],'authenticated',id(1));return rpc('bt_plan04_create_workshop',[name,randomUUID()],'authenticated',u).workshopId}
const a=create(owner,'Synthetic A'),b=create(foreign,'Synthetic B')
assert.equal(rpc('bt_branding_status',[a]).enabled,false);pass('server gate starts OFF')
const hash='a'.repeat(64),reserve=(w=a,r=randomUUID(),expected=0,h=hash,u=owner)=>rpc('bt_branding_reserve',[w,r,expected,h,100,2,1],'authenticated',u)
deny(()=>reserve(),'OFF rejects direct reserve','BR_DISABLED')
sql('UPDATE bt_branding_private.control SET enabled=true,recovery_ready=true;')
deny(()=>rpc('bt_branding_status',[a],'authenticated',foreign),'tenant B cannot read A')
deny(()=>reserve(a,randomUUID(),0,hash,foreign),'tenant B cannot reserve A')
deny(()=>reserve(b),'tenant A cannot reserve B')
const inv=rpc('bt_plan04_manage_mechanic',[a,'invite','branding-3@invalid.test',null,randomUUID()]);rpc('bt_plan04_accept_mechanic',[inv.token],'authenticated',id(3))
deny(()=>reserve(a,randomUUID(),0,hash,id(3)),'mechanic cannot reserve')
assert.equal(rpc('bt_branding_status',[a],'authenticated',id(3)).revision,0);pass('active mechanic may read branding status')
sql(`INSERT INTO public.workshop_memberships(workshop_id,user_id,role) VALUES(${lit(a)},${lit(id(4))},'admin'),(${lit(a)},${lit(id(6))},'reception');`)
assert.equal(rpc('bt_branding_status',[a],'authenticated',id(4)).canManage,true);reserve(a,randomUUID(),0,hash,id(4));pass('administrator may reserve without a personal or workshop plan restriction')
deny(()=>reserve(a,randomUUID(),0,hash,id(6)),'reception cannot upload')
sql(`UPDATE public.workshop_memberships SET status='disabled' WHERE workshop_id=${lit(a)} AND user_id=${lit(id(4))};`);deny(()=>rpc('bt_branding_status',[a],'authenticated',id(4)),'disabled administrator cannot read')
assert.equal(sql(`SELECT count(*)::int FROM storage.objects WHERE bucket_id='bt-workshop-branding';`,'anon'),0);pass('anonymous role cannot read private branding objects')
const request=randomUUID(),one=reserve(a,request)
assert.deepEqual(reserve(a,request),one);pass('same reservation is idempotent')
deny(()=>reserve(a,request,0,'b'.repeat(64)),'request payload cannot change','BR_REQUEST_REUSED')
deny(()=>rpc('bt_branding_commit',[a,request]),'client cannot confirm an unverified image','BR_CONFLICT')
deny(()=>rpc('bt_branding_attest',[a,one.id,hash]),'client cannot attest bytes')
const upload=(r:any)=>sql(`INSERT INTO storage.objects(bucket_id,name,metadata) VALUES('bt-workshop-branding',${lit(r.path)},${lit({size:r.size,mimetype:'image/png'})});`)
deny(()=>sql(`INSERT INTO storage.objects(bucket_id,name,metadata) VALUES('bt-workshop-branding',${lit(one.path)},'{}');`,'authenticated'),'restrictive policy denies browser direct upload despite broad permissive policy')
upload(one);rpc('bt_branding_attest',[a,one.id,hash],'service_role');assert.deepEqual(rpc('bt_branding_commit',[a,request]),one);assert.deepEqual(rpc('bt_branding_commit',[a,request]),one);pass('only verified image is confirmed once')
assert.equal(sql('SELECT count(*)::int FROM bt_branding_private.events;'),1);pass('single confirmation audit event')
const competing=randomUUID(),two=reserve(a,competing,1,'b'.repeat(64)),otherRequest=randomUUID(),three=reserve(a,otherRequest,1,'c'.repeat(64))
for(const r of [two,three]){upload(r);rpc('bt_branding_attest',[a,r.id,r.sha256],'service_role')}
const race=(request:string)=>new Promise<{status:number|null;stderr:string}>(resolve=>{const child=spawn('docker',['exec','-i',lab,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','postgres','-d','bytetorque']);let stderr='';child.stderr.on('data',x=>stderr+=x);child.stdout.resume();child.on('close',status=>resolve({status,stderr}));child.stdin.end(`SET ROLE authenticated;SELECT set_config('request.jwt.claim.sub',${lit(owner)},false);SELECT set_config('request.jwt.claims',${lit({session_id:owner})},false);BEGIN;SELECT public.bt_branding_commit(${lit(a)},${lit(request)});SELECT pg_sleep(0.1);COMMIT;`)});
const raced=await Promise.all([race(competing),race(otherRequest)]);assert.equal(raced.filter(r=>r.status===0).length,1);assert.match(raced.find(r=>r.status!==0)!.stderr,/BR_CONFLICT/);pass('actual concurrent transactions permit one replacement and fence the other')
assert.deepEqual(rpc('bt_branding_read',[a,one.id]),one);pass('previous version remains immutable and readable')
assert.equal(sql(`WITH changed AS (DELETE FROM storage.objects WHERE bucket_id='bt-workshop-branding' RETURNING id) SELECT count(*)::int FROM changed;`,'authenticated'),0);pass('historical objects cannot be deleted by browser')
const frozen=sql(`SELECT bt_branding_private.capture(${lit(a)},'quote',${lit(id(90))});`)
const replacement=randomUUID(),four=reserve(a,replacement,2,'d'.repeat(64));upload(four);rpc('bt_branding_attest',[a,four.id,four.sha256],'service_role');rpc('bt_branding_commit',[a,replacement]);assert.deepEqual(sql(`SELECT bt_branding_private.capture(${lit(a)},'quote',${lit(id(90))});`),frozen);pass('document retry preserves profile and old logo snapshot after replacement')
deny(()=>sql(`SELECT bt_branding_private.capture(${lit(a)},'quote',${lit(id(91))});`,'authenticated'),'browser cannot manufacture document authorization')
const expRequest=randomUUID(),exp=reserve(a,expRequest,3);sql(`UPDATE bt_branding_private.logos SET expires_at=now()-interval '1 second' WHERE id=${lit(exp.id)};`);deny(()=>reserve(a,expRequest,3),'expired upload requires explicit new operation','BR_OPERATION_EXPIRED')
sql('UPDATE bt_branding_private.control SET budget_bytes=2097152;');deny(()=>rpc('bt_branding_reserve',[a,randomUUID(),3,hash,2097152,1,1]),'server enforces tenant technical storage budget','BR_STORAGE_LIMIT')
const revokedRequest=randomUUID(),revokedPending=reserve(a,revokedRequest,3);upload(revokedPending)
sql(`DELETE FROM auth.sessions WHERE user_id=${lit(owner)};`);deny(()=>rpc('bt_branding_read',[a,one.id]),'revoked session cannot retrieve logo');deny(()=>rpc('bt_branding_commit',[a,replacement]),'revoked session cannot replay confirmation');deny(()=>rpc('bt_branding_attest',[a,revokedPending.id,revokedPending.sha256],'service_role'),'trusted worker cannot attest after user session revocation')
assert.equal(sql(`SELECT count(*)::int FROM bt_branding_private.heads WHERE workshop_id=${lit(b)};`),0);pass('other tenant remains unchanged')
// Export only synthetic rows for the incremental isolated recovery check.
const tables:any={},columns:any={};for(const t of ['control','logos','heads','events','document_refs']){const name='bt_branding_private.'+t;tables[name]=sql(`SELECT coalesce(jsonb_agg(row_to_json(t)),'[]') FROM ${name} t;`);columns[name]=sql(`SELECT jsonb_agg(column_name ORDER BY ordinal_position) FROM information_schema.columns WHERE table_schema='bt_branding_private' AND table_name=${lit(t)};`)}
writeFileSync(out+'/synthetic-rows.json',JSON.stringify({tables,columns}));writeFileSync(out+'/sql-results.json',JSON.stringify({status:'PASS',server:'PostgreSQL17 network-none',results},null,2)+'\n')
