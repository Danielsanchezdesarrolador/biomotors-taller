import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { acceptDeliveryEvent, createTermsPorts, dispatchOne, reconcileOne } from '../../server/pilot-terms/remittance.mjs'

const sha = value => createHash('sha256').update(value).digest('hex')
const workshop = 'fixture-a'
const channel = 'contract-fixture-channel'
const contents = '{"terms":"synthetic version"}'
const recipient = 'contract@example.test'
const descriptor = { purpose:'contract_confirmation', workshopId:workshop, receiptId:'receipt-1',
  confirmationSha:sha(contents), recipient, channel, idempotencyKey:'bt-contract-receipt-1' }
const wire = JSON.stringify(descriptor)
const job = { attemptId:'attempt-1', wire, wireHash:sha(wire), contents }
const providerId = 'provider-1'
const options = { workshop, channel }

test('Closed port and corrupted attachment have zero transport calls', async () => {
  const transport = { sendExact: async () => assert.fail('unexpected egress') }
  assert.equal(await dispatchOne({ ...options, ports:{claim:async()=>null}, transport }), 'closed_or_empty')
  assert.equal(await dispatchOne({ ...options, ports:{claim:async()=>({...job, contents:'corrupt'})}, transport }), 'integrity_review')
})

test('Admission passes the exact attachment and idempotency key once', async () => {
  const sent = []
  const bindings=[]
  let claimed = false
  const ports = { claim: async()=>{if(claimed)return null;claimed=true;return job}, bind:async(...args)=>bindings.push(args) }
  const transport = { sendExact: async value=>{sent.push(value);return {providerId}} }
  assert.equal(await dispatchOne({ ...options, ports, transport }), 'accepted')
  assert.equal(await dispatchOne({ ...options, ports, transport }), 'closed_or_empty')
  assert.deepEqual(sent,[{descriptor,wireHash:job.wireHash,content:contents}])
  assert.deepEqual(bindings,[[workshop,descriptor.receiptId,job.attemptId,channel,job.wireHash,providerId]])
})

test('Lost response and unknown lookup never repeat the send', async () => {
  const bindings=[]
  const ports = { claim: async()=>job, bind:async(...v)=>bindings.push(v) }
  const transport={sendExact:async()=>{throw Error('synthetic lost response')}}
  assert.equal(await dispatchOne({ ...options, ports, transport }), 'uncertain')
  const uncertain = {receiptId:descriptor.receiptId,attemptId:job.attemptId,wireHash:job.wireHash,idempotencyKey:descriptor.idempotencyKey}
  assert.equal(await reconcileOne({...options,ports,job:uncertain,transport:{lookupExact:async()=>null}}),'uncertain')
  assert.equal(await reconcileOne({...options,ports,job:uncertain,transport:{lookupExact:async key=>({
    providerId,wireHash:job.wireHash,channel,idempotencyKey:key,
  })}}),'accepted')
  assert.equal(bindings.length,1)
})

test('Existing Email mapper and trusted authentication gate the verified projection', async () => {
  const { mapAuthenticatedEvent } = await import(pathToFileURL(process.env.BT_TERMS_EMAIL_CONTRACT).href)
  const binding={providerId,jobId:descriptor.receiptId,workshopId:workshop,wireHash:job.wireHash,recipient,fenced:true}
  const event={type:'email.delivered',created_at:'2026-12-03T12:00:00Z',data:{email_id:providerId,to:[recipient]}}
  const verified={eventId:'event-1', event, evidenceSha:sha('original synthetic signed event')}
  const recorded=[]
  const ports={binding:async()=>binding,event:async(...args)=>{recorded.push(args);return recorded.length===1}}
  const invoke=(authenticate)=>acceptDeliveryEvent({ports,channel,authenticate,mapAuthenticatedEvent,input:{}})
  assert.equal(await invoke(async()=>null),'denied')
  assert.equal(await invoke(async()=>({...verified,event:{...event,data:{...event.data,to:['other@example.test']}}})),'denied')
  assert.equal(await invoke(async()=>verified),'recorded')
  assert.equal(await invoke(async()=>verified),'duplicate')
  assert.equal(recorded.length,2)
  assert.deepEqual(recorded[0],[workshop,descriptor.receiptId,channel,job.wireHash,providerId,'event-1','delivered',verified.evidenceSha])
})

test('PostgREST adapter keeps family-specific RPC and parameter names', async () => {
  const calls=[]
  const ports=createTermsPorts({rpc:async(...args)=>{calls.push(args);return {data:null,error:null}}})
  assert.equal(await ports.claim(workshop,channel),null)
  await ports.event(workshop,descriptor.receiptId,channel,job.wireHash,providerId,'evt','delivered',sha('event'))
  assert.deepEqual(calls[0],['bt_pilot_terms_claim_remittance',{w:workshop,approved_channel:channel}])
  assert.equal(calls[1][0],'bt_pilot_terms_apply_remittance_event')
  assert.equal(calls[1][1].r,'receipt-1')
})
