import { test } from 'node:test'
import assert from 'node:assert/strict'
import { acceptDeliveryEvent } from '../../server/pilot-terms/remittance.mjs'
import { mapAuthenticatedEvent } from '../../supabase/functions/_shared/bt-email/contract.mjs'

const channel = 'bt-resend-terms-production'
const legacy = 'bt-resend-terms-qa'
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0')
const fixtureJwt = 'synthetic.cron.jwt'
const fixtureKey = 'synthetic-terms-fixture-for-worker-key'
const service = 'synthetic-internal-supabase-only'

test('native Edge worker ignores body tenant, follows SQL selection and stops at the first effective attempt', async () => {
  const settings = {
    SUPABASE_URL: 'https://edge.invalid', SUPABASE_SERVICE_ROLE_KEY: service,
    BT_CRON_WORKER_SERVICE_JWT: fixtureJwt, BT_TERMS_DISPATCH_CHANNEL: channel,
    BT_TERMS_RESEND_FROM: 'terms@example.test', BT_TERMS_RESEND_KEY: 'synthetic-resend',
    BT_TERMS_WORKER_SECRET: fixtureKey, BT_TERMS_DISPATCH_ENABLED: 'true',
    BT_TERMS_VALIDATION_RECIPIENT: 'validation@example.test', BT_TERMS_LIVE_RECIPIENTS_ENABLED: 'false',
  }
  const originalServe = Deno.serve
  const originalFetch = fetch
  const originals = Deno.env.toObject()
  let handler
  const selected = [id(1), id(2), id(3)]
  const calls = []
  try {
    for (const [key, value] of Object.entries(settings)) Deno.env.set(key, value)
    Deno.serve = callback => { handler = callback }
    globalThis.fetch = async (input, init) => {
      const name = new URL(input).pathname.split('/').at(-1)
      assert.equal(new Headers(init.headers).get('authorization'), 'Bearer ' + service)
      const args = JSON.parse(init.body)
      calls.push([name, args])
      if (name === 'bt_pilot_terms_pending_workshops') return Response.json(selected)
      if (args.w === selected[0]) return Response.json(null)
      if (args.w === selected[1]) return Response.json({ wire: '{}' })
      assert.fail('unexpected tenant or send')
    }
    await import('../../supabase/functions/bt-pilot-terms-worker/index.ts')
    const response = await handler(new Request('https://edge.invalid', {
      method: 'POST', body: JSON.stringify({ workshop: id(99) }),
      headers: { Authorization: 'Bearer ' + fixtureJwt, 'x-bt-terms-worker': fixtureKey },
    }))
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { state: 'integrity_review' })
    assert.deepEqual(calls, [
      ['bt_pilot_terms_pending_workshops', { scope: channel, allowed_recipient: settings.BT_TERMS_VALIDATION_RECIPIENT }],
      ...selected.slice(0, 2).map(w => ['bt_pilot_terms_claim_remittance_scoped', {
        w, approved_channel: channel, allowed_recipient: settings.BT_TERMS_VALIDATION_RECIPIENT,
      }]),
    ])
  } finally {
    Deno.serve = originalServe
    globalThis.fetch = originalFetch
    for (const name of Object.keys(settings)) {
      if (Object.hasOwn(originals, name)) Deno.env.set(name, originals[name])
      else Deno.env.delete(name)
    }
  }
})

test('authenticated projection uses the persisted channel and tenant for each event', async () => {
  const calls = []
  const recipient = 'synthetic@example.test'
  for (const [i, scope] of [channel, legacy].entries()) {
    const provider = 'synthetic-provider-' + i
    const jobId = id(11+i), workshopId = id(21+i), wireHash = 'a'.repeat(64)
    const eventId = 'synthetic-event-' + i
    const evidenceSha = 'b'.repeat(64)
    const ports = {
      binding: async (primary, offered) => {
        assert.equal(primary, channel)
        assert.equal(offered, provider)
        return { channel: scope, providerId: provider, jobId, workshopId, wireHash, recipient, fenced: true }
      },
      event: async (...args) => { calls.push(args); return true },
    }
    const authenticate = async () => ({ eventId, evidenceSha, event: {
      type: 'email.delivered', created_at: '2026-12-05T00:00:00Z', data: { email_id: provider, to: [recipient] },
    } })
    assert.equal(await acceptDeliveryEvent({ ports, authenticate, mapAuthenticatedEvent, input: {}, channel }), 'recorded')
    assert.deepEqual(calls[i], [workshopId, jobId, scope, wireHash, provider, eventId, 'delivered', evidenceSha])
  }
})
