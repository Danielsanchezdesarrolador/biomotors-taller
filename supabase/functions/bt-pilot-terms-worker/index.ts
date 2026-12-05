import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { createTermsPorts, dispatchOne } from '../../../server/pilot-terms/remittance.mjs'
import { contractRecipientPattern, contractResendTransport } from '../../../server/pilot-terms/transport.mjs'
import { reply, uuid, validSender } from '../_shared/bt-email/runtime.mjs'
import { validWorkerIngressJwt, workerAuthorization } from '../_shared/bt-email/worker-auth.mjs'

const env = Deno.env
const probeOnly = env.get('BT_TERMS_WORKER_AUTH_PROBE_ONLY') === 'true'
const url = env.get('SUPABASE_URL') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const ingressJwt = env.get('BT_CRON_WORKER_SERVICE_JWT') ?? ''
const channel = env.get('BT_TERMS_DISPATCH_CHANNEL') ?? ''
const from = env.get('BT_TERMS_RESEND_FROM') ?? ''
const apiKey = env.get('BT_TERMS_RESEND_KEY') ?? ''
const secret = env.get('BT_TERMS_WORKER_SECRET') ?? ''
const allowedRecipient = env.get('BT_TERMS_LIVE_RECIPIENTS_ENABLED') === 'true' ?
  null : env.get('BT_TERMS_VALIDATION_RECIPIENT') ?? ''
const enabled = env.get('BT_TERMS_DISPATCH_ENABLED') === 'true' && !!(url && service && apiKey)
  && /^https:\/\/[^/\s]+$/.test(url) && channel === 'bt-resend-terms-production'
  && validSender(from) && secret.length >= 32 && secret !== env.get('BT_EMAIL_RECEIPT_WORKER_KEY')
  && apiKey !== env.get('BT_EMAIL_RESEND_KEY')
  && (allowedRecipient === null || contractRecipientPattern.test(allowedRecipient))
const client = enabled && validWorkerIngressJwt(ingressJwt) && !probeOnly ? createClient(url, service, { auth: { persistSession:false, autoRefreshToken:false } }) : null

Deno.serve(async request => {
  if (!client && !probeOnly) return reply(503)
  if (request.method !== 'POST') return reply(405)
  const auth = workerAuthorization(request, 'x-bt-terms-worker', secret, ingressJwt)
  if (probeOnly) {
    console.info(JSON.stringify(auth))
    return reply(503)
  }
  if (!client) return reply(503)
  if (!auth.authorized) return reply(403)
  try {
    const { data, error } = await client.rpc('bt_pilot_terms_pending_workshops', {
      scope: channel, allowed_recipient: allowedRecipient,
    })
    if (error || !Array.isArray(data) || data.length > 8 || new Set(data).size !== data.length
        || data.some(value => typeof value !== 'string' || !uuid.test(value))) return reply(503)
    const ports = createTermsPorts(client, allowedRecipient)
    const transport = contractResendTransport({ request:fetch, from, apiKey, channel, allowedRecipient })
    for (const workshop of data) {
      const state = await dispatchOne({ workshop, channel, ports, transport })
      if (state !== 'closed_or_empty') return reply(200, { state })
    }
    return reply(200, { state: 'closed_or_empty' })
  } catch { return reply(503) }
})
