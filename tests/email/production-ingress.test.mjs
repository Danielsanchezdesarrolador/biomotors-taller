import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { handle } from '../../ops/cloudflare/bt-resend/worker.mjs'
import { withResendHop } from '../../supabase/functions/_shared/bt-email/resend-hop.mjs'
import { webhook, sha256 } from '../../supabase/functions/_shared/bt-email/runtime.mjs'
import { contractWebhook } from '../../server/pilot-terms/transport.mjs'

const providerKey = Buffer.alloc(32,11)
const emailHop = Buffer.alloc(32,22).toString('base64url')
const termsHop = Buffer.alloc(32,33).toString('base64url')
const mailbox = 'controlled@example.com'
const env = {
  INGRESS_MODE:'production', LEGAL_COVERAGE_EFFECTIVE:'true', RECIPIENT_MODE:'validation', VALIDATION_MAILBOX:mailbox,
  EDGE_ORIGIN:'https://abcdefghijklmnopqrst.supabase.co', RESEND_WEBHOOK_SECRET:'whsec_'+providerKey.toString('base64'),
  EMAIL_EVENTS_HOP_SECRET:emailHop, TERMS_EVENTS_HOP_SECRET:termsHop, AUTH_FROM:'auth@example.com',
  EMAIL_FROM:'documents@example.com', TERMS_FROM:'contract@example.com', CHALLENGE_FROM:'verify@example.com',
}
const url = 'https://mail-events.example.com/hooks/resend'
const providerId = 'message_id_01'
const eventId = 'signed_message_01'
const timestamp = () => Math.floor(Date.now()/1000)
function event(sender=env.EMAIL_FROM, recipient=mailbox, type='email.delivered') {
  return JSON.stringify({ type, created_at:'2026-12-04T13:05:00Z',
    data:{ from:'ByteTorque <'+sender+'>', to:[recipient], email_id:providerId, subject:'Revisión' } })
}
function signature(id, ts, body) {
  return 'v1,'+createHmac('sha256',providerKey).update(id+'.'+ts+'.').update(body).digest('base64')
}
function signed(body=event(), { ts=timestamp(), signedBody=body, endpoint=url, headers={} }={}) {
  return new Request(endpoint,{method:'POST',body,headers:{
    'svix-id':eventId, 'svix-timestamp':String(ts), 'svix-signature':signature(eventId,ts,signedBody), ...headers,
  }})
}
function verify({raw,headers}) {
  assert.equal(signature(headers.id,headers.timestamp,raw),headers.signature)
  return JSON.parse(new TextDecoder().decode(raw))
}
function hop(sender,siblingSender,hop,siblingHop,delegate) {
  return withResendHop({mode:'production',sender,siblingSender,hop,siblingHop,secret:env.RESEND_WEBHOOK_SECRET,
    authSender:env.AUTH_FROM,challengeSender:env.CHALLENGE_FROM},delegate)
}
const binding = { providerId, recipient:mailbox, jobId:'job1', workshopId:'workshop1', wireHash:'a'.repeat(64), fenced:true }

test('closed mode, single endpoint, exact enabled configuration and bounded verified payload',async () => {
  const unusable = () => assert.fail('No forwarding expected')
  for (const [request,config,status] of [
    [signed(),{INGRESS_MODE:'closed'},503],
    [signed(),{LEGAL_COVERAGE_EFFECTIVE:'false'},503],
    [signed(),{CHALLENGE_FROM:env.EMAIL_FROM},503],
    [signed(),{TERMS_EVENTS_HOP_SECRET:emailHop},503],
    [signed(),{EDGE_ORIGIN:env.EDGE_ORIGIN+'/extra'},503],
    [signed(undefined,{endpoint:url+'?debug=1'}),{},404],
    [new Request(url),{},405],
    [signed(event()+' ',{signedBody:event()}),{},400],
    [signed(undefined,{ts:timestamp()-301}),{},400],
    [signed('x'.repeat(65537)),{},413],
  ]) assert.equal((await handle(request,{...env,...config},{forward:unusable})).status,status)
})

test('only the declared senders, events and recipients can transit beyond Cloudflare',async () => {
  const unusable = () => assert.fail('Out-of-scope data reached Edge')
  for (const raw of [event(env.AUTH_FROM),event(env.CHALLENGE_FROM),event('other@example.com'),
    event(env.EMAIL_FROM,'wrong@example.com'),event(env.EMAIL_FROM,mailbox,'email.opened'),event(env.EMAIL_FROM,mailbox,'email.bounced')]) {
    assert.equal((await handle(signed(raw),env,{forward:unusable})).status,200)
  }
  const answer = await handle(signed(event(env.EMAIL_FROM,'real-synthetic@example.com')),{...env,RECIPIENT_MODE:'live'},{
    forward:async () => new Response(null,{status:204}),
  })
  assert.equal(answer.status,200)
})

test('event for an unbound provider ID requests retry; bound retries use original evidence and replay once',async () => {
  let persisted=0
  let linked=false
  const handler = hop(env.EMAIL_FROM,env.TERMS_FROM,emailHop,termsHop,webhook({enabled:true, verify,
    findBinding: async () => linked ? binding : null,
    record: async projection => {
      assert.equal(projection.bodySha256,sha256(event()))
      assert.equal(projection.providerId,providerId)
      assert.equal(projection.eventId,eventId)
      assert.equal(projection.outcome,'delivered')
      return ++persisted === 1 ? 'recorded' : 'replay'
    },
  }))
  const forward = async (target,init) => {
    assert.equal(target,env.EDGE_ORIGIN+'/functions/v1/bt-email-events')
    assert.equal(init.redirect,'manual')
    assert.equal(init.headers.authorization,undefined)
    assert.equal(init.headers['x-bt-extraneous'],undefined)
    return handler(new Request(target,init))
  }
  const missingMode = withResendHop({},() => assert.fail('A missing mode cannot expose a legacy endpoint'))
  assert.equal((await missingMode(signed())).status,503)
  assert.equal((await handler(signed())).status,403)
  assert.equal((await handle(signed(),env,{forward})).status,503)
  linked=true
  assert.equal((await handle(signed(undefined,{headers:{'x-bt-extraneous':'ignored'}}),env,{forward})).status,200)
  assert.equal((await handle(signed(),env,{forward})).status,200)
  assert.equal(persisted,2)
})

test('contractual hop cannot be swapped with document hop or have its body changed',async () => {
  const raw = event(env.TERMS_FROM)
  let persisted=0
  const terms = hop(env.TERMS_FROM,env.EMAIL_FROM,termsHop,emailHop,contractWebhook({
    enabled:true, channel:'approved_channel', verify, ports:{
      binding:async (channel,provider) => {
        assert.equal(channel,'approved_channel')
        assert.equal(provider,providerId)
        return binding
      },
      event:async (...args) => {
        assert.equal(args.at(-1),sha256(raw))
        return ++persisted === 1
      },
    },
  }))
  const other = hop(env.EMAIL_FROM,env.TERMS_FROM,emailHop,termsHop,() => assert.fail('Wrong channel'))
  const forward = async (target,init) => {
    assert.equal(target,env.EDGE_ORIGIN+'/functions/v1/bt-pilot-terms-events')
    assert.equal((await other(new Request(target,init))).status,403)
    assert.equal((await terms(new Request(target,{...init,body:raw+' '}))).status,403)
    return terms(new Request(target,init))
  }
  assert.equal((await handle(signed(raw),env,{forward})).status,200)
  assert.equal(persisted,1)
})

test('gateway errors request redelivery and never trigger a send',async () => {
  for (const status of [301,302,303,307,308,400,401,403,404,429,500,503]) {
    let calls=0
    assert.equal((await handle(signed(),env,{forward:async (target,init) => {
      calls++
      assert.equal(target,env.EDGE_ORIGIN+'/functions/v1/bt-email-events')
      assert.equal(init.redirect,'manual')
      return new Response(null,{status,headers:{location:'https://redirect.example.invalid/'}})
    }})).status,503)
    assert.equal(calls,1)
  }
  assert.equal((await handle(signed(),env,{forward:async () => { throw Error('offline') }})).status,503)
})
