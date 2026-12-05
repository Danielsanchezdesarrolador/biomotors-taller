// The webhook authenticates the exact body with the provider signature. Keep its gateway
// JWT exception independent from the authenticated document endpoint.
import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { webhookSecretValid } from '../_shared/bt-email/resend-ingress-wire.mjs'
import { withResendHop } from '../_shared/bt-email/resend-hop.mjs'
import { verifyResendSignature } from '../_shared/bt-email/svix.ts'
import { webhook } from '../_shared/bt-email/runtime.mjs'

const env = Deno.env
const mode = env.get('BT_RESEND_INGRESS_MODE') ?? ''
const secret = env.get('BT_RESEND_WEBHOOK_SECRET') ?? ''
const url = Deno.env.get('SUPABASE_URL') ?? ''
const role = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const enabled = Deno.env.get('BT_EMAIL_EVENTS_ENABLED') === 'true' && webhookSecretValid(secret) && !!(url && role)
const client = enabled ? createClient(url, role, { auth: { persistSession: false, autoRefreshToken: false } }) : null
const verify = enabled ? verifyResendSignature(secret) : null
async function rpc(name: string, args: Record<string, string>) {
  if (!client) throw Error('EMAIL_DISABLED')
  const { data, error } = await client.rpc(name, args)
  if (error) throw Error('EMAIL_DATABASE')
  return data
}

Deno.serve(withResendHop({
  mode, secret,
  sender: env.get('BT_EMAIL_FROM'),
  siblingSender: env.get('BT_TERMS_RESEND_FROM'),
  authSender: env.get('BT_RESEND_AUTH_FROM'),
  challengeSender: env.get('BT_EMAIL_CHALLENGE_FROM'),
  hop: env.get('BT_EMAIL_EVENTS_HOP_SECRET'),
  siblingHop: env.get('BT_TERMS_EVENTS_HOP_SECRET'),
}, webhook({
  enabled,
  verify,
  findBinding: (provider: string) => rpc('bt_email_provider_binding', { p_provider: provider }),
  record: (event: Record<string, string>) => rpc('bt_email_provider_event', {
    p_event: event.eventId, p_provider: event.providerId, p_recipient: event.recipient,
    p_outcome: event.outcome, p_occurred: event.occurredAt, p_body_sha: event.bodySha256,
  }),
})))
