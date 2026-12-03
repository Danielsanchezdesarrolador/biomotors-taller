import assert from 'node:assert/strict'
import { test } from 'node:test'
import { challengeToken, confirmationHandler, processCommunicationQueue, terms } from '../../supabase/functions/_shared/bt-email/automated.mjs'
import { sha256 } from '../../supabase/functions/_shared/bt-email/runtime.mjs'

const origin='https://app.example.invalid'
const addr='one@example.com'
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0')
const key='synthetic-automation-key-for-tests-only'
const sender='ByteTorque <lab@example.com>'

test('HTTP confirmation requires separate gestures and sends only the token hash to SQL',async()=>{
 const token=challengeToken(key,id(1))
 const calls=[]
 const handle=confirmationHandler({enabled:true,origin,rpc:async(name,args)=>{
  calls.push([name,args])
  return args.p_action==='verify'?'verified_quote':'authorized'
 }})
 const post=(body,suppliedOrigin=origin)=>new Request('http://127.0.0.1/verify',{
  method:'POST',headers:{origin:suppliedOrigin,'content-type':'application/json'},body:JSON.stringify(body),
 })
 assert.equal((await handle(new Request('http://127.0.0.1/verify',{headers:{origin}}))).status,405)
 assert.equal((await handle(post({token,action:'verify'},'https://other.example.invalid'))).status,403)
 assert.equal((await handle(post({token,action:'authorize'}))).status,400)
 assert.equal((await handle(post({token,action:'authorize',terms:'unapproved'}))).status,400)
 assert.equal(calls.length,0)
 const verified=await handle(post({token,action:'verify'}))
 assert.equal(verified.headers.get('cache-control'),'no-store')
 assert.equal((await verified.json()).state,'verified_quote')
 assert.equal((await (await handle(post({token,action:'authorize',terms}))).json()).state,'authorized')
 assert.deepEqual(calls.map(([n,x])=>[n,x.p_action,x.p_hash]),[
  ['bt_email_accept_challenge','verify',sha256(token)],
  ['bt_email_accept_challenge','authorize',sha256(token)],
 ])
 assert.equal(JSON.stringify(calls).includes(token),false)
})

test('worker arms possession challenge before synthetic Resend and automatically drains authorized receipt',async()=>{
 const calls=[]
 const intent={workshopId:id(3),revisionId:id(4),intentId:id(2),kind:'registration'}
 const counts=await processCommunicationQueue({key,origin,from:sender,allowedAddress:addr,apiKey:'synthetic',
  rpc:async(name,args)=>{
   calls.push(name)
   switch(name) {
    case 'bt_email_challenge_work': return [{id:id(1),action:'challenge'},{id:id(2),action:'receipt'}]
    case 'bt_email_challenge_dispatch':
     assert.deepEqual(args,{p_id:id(1),p_hash:sha256(challengeToken(key,id(1))),p_allowed_address:addr})
     return {recipient:addr}
    case 'bt_email_challenge_ack': return null
    case 'bt_email_claim_receipt': return intent
    case 'bt_email_complete_receipt': return true
    default: assert.fail(name)
   }
  },
  request:async(url,options)=>{
   calls.push('synthetic-resend')
   assert.equal(url,'https://api.resend.com/emails')
   assert.equal(options.redirect,'error')
   assert.equal(options.headers['Idempotency-Key'],'bt-email:verification:v1:'+id(1))
   const body=JSON.parse(options.body)
   assert.deepEqual(body.to,[addr])
   assert.equal(body.attachments,undefined)
   const link=new URL(body.text.split('\n\n').at(-1))
   assert.equal(link.search,'')
   assert.equal(link.hash,'#/confirmar-correo?t='+challengeToken(key,id(1)))
   return new Response('{"id":"mock-resend"}',{status:200})
  },
  dispatch:async(ref)=>{calls.push('dispatch');assert.deepEqual(ref,intent)},
 })
 assert.deepEqual(counts,{challenges:1,receipts:1,uncertain:0})
 assert.deepEqual(calls,['bt_email_challenge_work','bt_email_challenge_dispatch','synthetic-resend','bt_email_challenge_ack',
  'bt_email_claim_receipt','dispatch','bt_email_complete_receipt'])
})

test('lost challenge acknowledgement reports uncertainty and does not repeat the provider call',async()=>{
 let providerCalls=0
 const data={key,origin,from:sender,allowedAddress:addr,apiKey:'synthetic',dispatch:assert.fail,
  rpc:async(name)=>{
   if (name==='bt_email_challenge_work') return [{id:id(1),action:'challenge'}]
   if (name==='bt_email_challenge_dispatch') return providerCalls?null:{recipient:addr}
   assert.fail(name)
  },
  request:async()=>{providerCalls++;throw Error('reply lost')},
 }
 assert.deepEqual(await processCommunicationQueue(data),{challenges:0,receipts:0,uncertain:1})
 assert.deepEqual(await processCommunicationQueue(data),{challenges:0,receipts:0,uncertain:0})
 assert.equal(providerCalls,1)
})
