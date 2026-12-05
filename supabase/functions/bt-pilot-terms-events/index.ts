import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { createTermsPorts } from '../../../server/pilot-terms/remittance.mjs'
import { contractWebhook } from '../../../server/pilot-terms/transport.mjs'
import { webhookSecretValid } from '../_shared/bt-email/resend-ingress-wire.mjs'
import { withResendHop } from '../_shared/bt-email/resend-hop.mjs'
import { verifyResendSignature } from '../_shared/bt-email/svix.ts'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const channel = env.get('BT_TERMS_DISPATCH_CHANNEL') ?? ''
const legacy = env.get('BT_TERMS_LEGACY_EVENT_CHANNEL') ?? ''
const mode = env.get('BT_RESEND_INGRESS_MODE') ?? ''
const secret = env.get('BT_RESEND_WEBHOOK_SECRET') ?? ''
const enabled = mode === 'production' && env.get('BT_TERMS_EVENTS_ENABLED') === 'true' && webhookSecretValid(secret) && !!(url && service)
  && /^https:\/\/[^/\s]+$/.test(url) && channel === 'bt-resend-terms-production' && legacy === 'bt-resend-terms-qa'
const client = enabled ? createClient(url, service, { auth: { persistSession:false, autoRefreshToken:false } }) : null
const base = client ? createTermsPorts(client) : null
const ports = base ? {
  ...base,
  binding:async (approvedChannel:string, provider:string) => {
    if (approvedChannel !== channel) return null
    const { data, error } = await client!.rpc('bt_pilot_terms_binding_any', {
      scope: channel, legacy_scope: legacy, provider,
    })
    if (error) throw Error('TERMS_BINDING_UNAVAILABLE')
    return data?.channel === channel || data?.channel === legacy ? data : null
  },
} : null
Deno.serve(withResendHop({
  mode, secret,
  sender: env.get('BT_TERMS_RESEND_FROM'),
  siblingSender: env.get('BT_EMAIL_FROM'),
  authSender: env.get('BT_RESEND_AUTH_FROM'),
  challengeSender: env.get('BT_EMAIL_CHALLENGE_FROM'),
  hop: env.get('BT_TERMS_EVENTS_HOP_SECRET'),
  siblingHop: env.get('BT_EMAIL_EVENTS_HOP_SECRET'),
}, contractWebhook({ enabled, channel, ports, verify:enabled ? verifyResendSignature(secret) : null })))
