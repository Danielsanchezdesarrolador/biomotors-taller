import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { selfregIngress } from '../../server/selfreg/ingress.ts'
import { requireSelfregPerimeter } from '../../server/selfreg/perimeter.ts'
import { sha256 } from '../../src/selfreg/contracts.ts'

const require = createRequire(import.meta.url)
const {Miniflare} = require(process.env.BT_MINIFLARE_PATH || 'miniflare')
const origin='https://frontend.example.invalid'
const url='https://perimeter.example.invalid/client-selfreg'
const token='A'.repeat(43)
const key='K'.repeat(43)
const gateway='https://fixture.supabase.co/functions/v1/bt-client-selfreg-submit'
const text='Aviso sintético aprobado para comprobar los bytes del protocolo.'
const receipt='00000000-0000-4000-8000-000000000312'
const hash=await sha256(text)
const version='SELFREG-CL-20990101-2'
const observed=[]
let enabled=false
const privateHandler=requireSelfregPerimeter(key,request=>selfregIngress({
  origin,enabled,privacy:true,
  rpc:async(name,args)=>{
    assert.equal(args.token_hash,await sha256(token))
    observed.push(name)
    if(name==='bt_selfreg_notice')return {data:{name:'Taller de prueba',version,hash,text,leak:'must be dropped'},error:null}
    if(name==='bt_selfreg_scoped_budget')return {data:'allowed',error:null}
    if(name==='bt_selfreg_privacy_submit')return args.notice_hash===hash?
      {data:{status:'received',receipt},error:null}:{data:null,error:{message:'SELFREG_NOTICE_CHANGED'}}
    throw Error('UNEXPECTED_RPC')
  }
})(request))
const directory=fileURLToPath(new URL('../../ops/selfreg/cloudflare-privacy/',import.meta.url))
const worker=(gate)=>new Miniflare({scriptPath:directory+'worker.mjs',modulesRoot:directory,modules:true,
  compatibilityDate:'2026-07-30',durableObjects:{SELFREG_LIMITER:{className:'SelfregRateLedger',useSQLite:true}},
  bindings:{BT_SELFREG_PERIMETER_ENABLED:gate,BT_SELFREG_WORKSHOP_NOTICE_ENABLED:'true',BT_SELFREG_PUBLIC_HOST:new URL(url).host,
    BT_SELFREG_ALLOWED_ORIGIN:origin,BT_SELFREG_PERIMETER_KEY:key,BT_SELFREG_CLIENT_HMAC_KEY:'H'.repeat(43),
    BT_SELFREG_GATEWAY_APIKEY:'sb_publishable_fixture_only',BT_SELFREG_UPSTREAM_URL:gateway},
  outboundService:async request=>{
    assert.equal(request.url,gateway)
    assert.equal(request.headers.get('authorization'),null)
    return privateHandler(request)
  }})
const off=worker('false'), on=worker('true')
const request=(mf,body)=>mf.dispatchFetch(url,{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.9',
  'Content-Type':'application/json','Authorization':'synthetic-not-forwarded'},body:JSON.stringify(body)})
try{
  assert.equal((await request(off,{action:'notice',token})).status,503)
  assert.equal((await request(on,{action:'notice',token})).status,503)
  assert.deepEqual(observed,[])
  enabled=true
  const noKey=await privateHandler(new Request(gateway,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
    body:JSON.stringify({action:'notice',token})}))
  assert.equal(noKey.status,404)
  const answer=await request(on,{action:'notice',token})
  assert.equal(answer.status,200)
  assert.deepEqual(await answer.json(),{name:'Taller de prueba',version,hash,text})
  assert.deepEqual(observed,['bt_selfreg_notice'])
  const submission={version:2,requestId:'00000000-0000-4000-8000-000000000351',token,trap:'',noticeHash:hash,
    payload:{name:'Persona Sintética',rut:'11111111-1',email:'cliente@example.test',phone:'+56900000001',
      make:'Toyota',model:'Corolla',plate:'QAAA51',year:'2024',mileage:'',consent:true,noticeVersion:version}}
  const stale=await request(on,{...submission,noticeHash:'0'.repeat(64)})
  assert.equal(stale.status,409)
  assert.deepEqual(await stale.json(),{error:'NOTICE_CHANGED'})
  const accepted=await request(on,submission)
  assert.equal(accepted.status,202)
  assert.deepEqual(await accepted.json(),{status:'received',receipt})
  assert.deepEqual(observed,['bt_selfreg_notice','bt_selfreg_scoped_budget','bt_selfreg_privacy_submit',
    'bt_selfreg_scoped_budget','bt_selfreg_privacy_submit'])
  console.log(JSON.stringify({status:'PASS',cases:['OFF at Worker and Edge','Direct request without perimeter key denied',
    'Approved projection only and no notice budget debit','Stale conflict preserved','Submission receipt and quota path preserved'],
    scope:'workerd SQLite and real Edge handler with synthetic RPC'} ,null,2))
}finally{await Promise.all([off.dispose(),on.dispose()])}
