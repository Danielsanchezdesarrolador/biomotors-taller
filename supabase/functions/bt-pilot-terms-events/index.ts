import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { createTermsPorts } from '../../../server/pilot-terms/remittance.mjs'
import { contractWebhook } from '../../../server/pilot-terms/transport.mjs'
import { verifyResendSignature } from '../_shared/bt-email/svix.ts'
import { uuid } from '../_shared/bt-email/runtime.mjs'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const channel = env.get('BT_TERMS_DISPATCH_CHANNEL') ?? ''
const workshop = env.get('BT_TERMS_WORKSHOP_ID') ?? ''
const secret = env.get('BT_TERMS_WEBHOOK_SECRET') ?? ''
const enabled = env.get('BT_TERMS_EVENTS_ENABLED') === 'true' && !!(url && service && secret)
  && /^https:\/\/[^/\s]+$/.test(url) && /^[A-Za-z0-9][A-Za-z0-9._:-]{5,95}$/.test(channel) && uuid.test(workshop)
  && secret !== env.get('BT_EMAIL_WEBHOOK_SECRET')
const client = enabled ? createClient(url, service, { auth: { persistSession:false, autoRefreshToken:false } }) : null
const base = client ? createTermsPorts(client) : null
const ports = base ? {
  ...base,
  binding:async (approvedChannel:string, provider:string) => {
    const binding = await base.binding(approvedChannel, provider)
    return binding?.workshopId === workshop ? binding : null
  },
} : null
Deno.serve(contractWebhook({ enabled, channel, ports, verify:enabled ? verifyResendSignature(secret) : null }))
