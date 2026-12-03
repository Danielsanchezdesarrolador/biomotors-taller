// The webhook authenticates the exact body with the provider signature. Keep its gateway
// JWT exception independent from the authenticated document endpoint.
import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { verifyResendSignature } from '../_shared/bt-email/svix.ts'
import { webhook } from '../_shared/bt-email/runtime.mjs'

const secret = Deno.env.get('BT_EMAIL_WEBHOOK_SECRET') ?? ''
const url = Deno.env.get('SUPABASE_URL') ?? ''
const role = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const enabled = Deno.env.get('BT_EMAIL_EVENTS_ENABLED') === 'true' && !!(secret && url && role)
const client = enabled ? createClient(url, role, { auth: { persistSession: false, autoRefreshToken: false } }) : null
const verify = enabled ? verifyResendSignature(secret) : null
async function rpc(name: string, args: Record<string, string>) {
  if (!client) throw Error('EMAIL_DISABLED')
  const { data, error } = await client.rpc(name, args)
  if (error) throw Error('EMAIL_DATABASE')
  return data
}

Deno.serve(webhook({
  enabled,
  verify,
  findBinding: (provider: string) => rpc('bt_email_provider_binding', { p_provider: provider }),
  record: (event: Record<string, string>) => rpc('bt_email_provider_event', {
    p_event: event.eventId, p_provider: event.providerId, p_recipient: event.recipient,
    p_outcome: event.outcome, p_occurred: event.occurredAt, p_body_sha: event.bodySha256,
  }),
}))
