import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { createTermsPorts, dispatchOne } from '../../../server/pilot-terms/remittance.mjs'
import { contractRecipientPattern, contractResendTransport } from '../../../server/pilot-terms/transport.mjs'
import { reply, sha256, uuid, validSender } from '../_shared/bt-email/runtime.mjs'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const channel = env.get('BT_TERMS_DISPATCH_CHANNEL') ?? ''
const workshop = env.get('BT_TERMS_WORKSHOP_ID') ?? ''
const from = env.get('BT_TERMS_RESEND_FROM') ?? ''
const apiKey = env.get('BT_TERMS_RESEND_KEY') ?? ''
const secret = env.get('BT_TERMS_WORKER_SECRET') ?? ''
const allowedRecipient = env.get('BT_TERMS_LIVE_RECIPIENTS_ENABLED') === 'true' ?
  null : env.get('BT_TERMS_VALIDATION_RECIPIENT') ?? ''
const enabled = env.get('BT_TERMS_DISPATCH_ENABLED') === 'true' && !!(url && service && apiKey)
  && /^https:\/\/[^/\s]+$/.test(url) && /^[A-Za-z0-9][A-Za-z0-9._:-]{5,95}$/.test(channel) && uuid.test(workshop)
  && validSender(from) && secret.length >= 32 && secret !== env.get('BT_EMAIL_RECEIPT_WORKER_KEY')
  && apiKey !== env.get('BT_EMAIL_RESEND_KEY')
  && (allowedRecipient === null || contractRecipientPattern.test(allowedRecipient))
const client = enabled ? createClient(url, service, { auth: { persistSession:false, autoRefreshToken:false } }) : null
const equal = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a), 'hex'), Buffer.from(sha256(b), 'hex'))

Deno.serve(async request => {
  if (!client) return reply(503)
  if (request.method !== 'POST') return reply(405)
  const offered = request.headers.get('x-bt-terms-worker') ?? ''
  const authorization = request.headers.get('authorization') ?? ''
  if (request.headers.has('origin') || offered.length > 256 || authorization.length > 8192 ||
      !equal(offered, secret) || !equal(authorization, 'Bearer ' + service)) return reply(403)
  try {
    const state = await dispatchOne({ workshop, channel, ports:createTermsPorts(client, allowedRecipient),
      transport:contractResendTransport({ request:fetch, from, apiKey, channel, allowedRecipient }) })
    return reply(200, { state })
  } catch { return reply(503) }
})
