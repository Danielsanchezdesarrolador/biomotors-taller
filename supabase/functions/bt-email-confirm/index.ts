import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { confirmationHandler } from '../_shared/bt-email/automated.mjs'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const key = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const origin = env.get('BT_EMAIL_ALLOWED_ORIGIN') ?? ''
const enabled = env.get('BT_EMAIL_AUTOMATION_ENABLED') === 'true' && !!(url && key) && /^https:\/\/[^/\s]+$/.test(origin)
const client = enabled ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null
Deno.serve(confirmationHandler({ enabled, origin, rpc: async (name: string, args: Record<string,unknown>) => {
  if (!client) throw Error('EMAIL_CLOSED')
  const { data, error } = await client.rpc(name, args)
  if (error) throw Error('EMAIL_DATABASE')
  return data
} }))
