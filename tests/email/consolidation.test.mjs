import { createHmac } from 'node:crypto'
import { Buffer } from 'node:buffer'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dispatchOne } from '../../server/pilot-terms/remittance.mjs'
import { contractResendTransport, contractWebhook } from '../../server/pilot-terms/transport.mjs'
import { sha256 } from '../../supabase/functions/_shared/bt-email/runtime.mjs'

const { Webhook } = await import(globalThis.Deno ? 'npm:standardwebhooks@1.0.0' : 'standardwebhooks')
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
const workshop=id(1), receiptId=id(2), channel='synthetic-contract', recipient='owner@example.com'
const contents='Aceptación sintética con acentos y ñ\n'
const provider='provider-synthetic-1'
const descriptor={purpose:'contract_confirmation',workshopId:workshop,channel,receiptId,recipient,
 confirmationSha:sha256(contents),idempotencyKey:'bt-contract-'+receiptId}
const wire=JSON.stringify(descriptor)
const job={attemptId:id(3),wireHash:sha256(wire),wire,contents}
const from='ByteTorque <synthetic@example.com>'

test('exact contractual UTF-8 attachment goes through the shared Resend transport',async()=>{
 const calls=[]
 const ports={claim:async()=>job,bind:async(...args)=>{calls.push(args)}}
 const request=async(url,options)=>{
  assert.equal(url,'https://api.resend.com/emails')
  assert.equal(options.redirect,'error')
  assert.equal(options.headers['Idempotency-Key'],descriptor.idempotencyKey)
  const payload=JSON.parse(options.body)
  assert.deepEqual(payload.to,[recipient])
  assert.equal(payload.attachments.length,1)
  assert.equal(Buffer.from(payload.attachments[0].content,'base64').toString('utf8'),contents)
  assert.equal(payload.tags.find(tag=>tag.name==='descriptor_sha256').value,job.wireHash)
  return new Response(JSON.stringify({id:provider}),{status:200})
 }
 const transport=contractResendTransport({request,from,apiKey:'synthetic',allowedRecipient:recipient,channel})
 assert.equal(await dispatchOne({workshop,channel,ports,transport}),'accepted')
 assert.deepEqual(calls,[[workshop,receiptId,job.attemptId,channel,job.wireHash,provider]])
})

test('terms scope and canary restrict egress; ambiguous transport never binds or retries',async()=>{
 let requests=0
 const ports={claim:async()=>job,bind:async()=>assert.fail('must remain uncertain')}
 const request=async()=>{requests++;throw Error('transport timeout')}
 const config={request,from,apiKey:'synthetic',allowedRecipient:'another@example.com',channel}
 assert.equal(await dispatchOne({workshop,channel,ports,transport:contractResendTransport(config)}),'uncertain')
 assert.equal(requests,0)
 assert.equal(await dispatchOne({workshop,channel,ports,transport:contractResendTransport({...config,allowedRecipient:recipient})}),'uncertain')
 assert.equal(requests,1)
})

test('only signed events for the exact contract channel and recipient are recorded',async()=>{
 const contractKey=Buffer.from('contractual-channel-synthetic-key')
 const emailKey=Buffer.from('another-document-channel-key')
 const sdk=new Webhook('whsec_'+contractKey.toString('base64'))
 const verify=({raw,headers})=>sdk.verify(Buffer.from(raw),{
  'webhook-id':headers.id,'webhook-timestamp':headers.timestamp,'webhook-signature':headers.signature,
 })
 const seen=[]
 let binding=null
 const ports={
  binding:async(scope,id)=>scope===channel&&id===provider?binding:null,
  event:async(...args)=>{seen.push(args);return seen.length===1},
 }
 const handler=contractWebhook({enabled:true,ports,verify,channel})
 function post(to,key=contractKey) {
  const body=JSON.stringify({type:'email.delivered',created_at:'2026-12-03T12:30:00Z',data:{email_id:provider,to:[to]}})
  const now=Math.floor(Date.now()/1000), event='fixture-contract-event'
  const signature=createHmac('sha256',key).update(event+'.'+now+'.'+body).digest('base64')
  return new Request('http://127.0.0.1/contracts',{method:'POST',headers:{
   'svix-id':event,'svix-timestamp':String(now),'svix-signature':'v1,'+signature,
  },body})
 }
 assert.equal((await handler(post(recipient))).status,503)
 binding={providerId:provider,jobId:receiptId,workshopId:workshop,wireHash:job.wireHash,recipient,fenced:true}
 assert.equal((await handler(post(recipient,emailKey))).status,400)
 assert.equal((await handler(post('wrong@example.com'))).status,400)
 assert.equal(seen.length,0)
 assert.equal((await handler(post(recipient))).status,204)
 assert.equal((await handler(post(recipient))).status,204)
 assert.deepEqual(seen[0].slice(0,7),[workshop,receiptId,channel,job.wireHash,provider,'fixture-contract-event','delivered'])
})
