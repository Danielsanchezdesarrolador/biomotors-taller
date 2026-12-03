import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { processCommunicationQueue, recipientPattern } from '../_shared/bt-email/automated.mjs'
import { reply, sha256, validSender } from '../_shared/bt-email/runtime.mjs'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const apiKey = env.get('BT_EMAIL_RESEND_KEY') ?? ''
const from = env.get('BT_EMAIL_FROM') ?? ''
const origin = env.get('BT_EMAIL_ALLOWED_ORIGIN') ?? ''
const key = env.get('BT_EMAIL_CHALLENGE_SECRET') ?? ''
const workerKey = env.get('BT_EMAIL_RECEIPT_WORKER_KEY') ?? ''
const allowedAddress = env.get('BT_EMAIL_LIVE_RECIPIENTS_ENABLED') === 'true' ? null : env.get('BT_EMAIL_VALIDATION_RECIPIENT') ?? ''
const enabled = env.get('BT_EMAIL_AUTOMATION_ENABLED') === 'true' && env.get('BT_EMAIL_DISPATCH_ENABLED') === 'true'
  && /^https:\/\/[^/\s]+$/.test(url) && /^https:\/\/[^/\s]+$/.test(origin) && !!(service && apiKey)
  && key.length >= 32 && workerKey.length >= 32 && key !== workerKey && validSender(from)
  && (allowedAddress === null || recipientPattern.test(allowedAddress))
const client = enabled ? createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } }) : null
const sameKey = (left: string, right: string) => timingSafeEqual(Buffer.from(sha256(left), 'hex'), Buffer.from(sha256(right), 'hex'))
const dispatch = async (intent: Record<string, string>) => {
  const response = await fetch(url + '/functions/v1/bt-email-dispatch', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(15_000),
    headers:{Authorization:'Bearer ' + service, apikey:service, 'Content-Type':'application/json', 'x-bt-email-worker':workerKey},
    body:JSON.stringify(intent),
  })
  await response.body?.cancel()
  if (!response.ok) throw Error('EMAIL_RECEIPT_UNCERTAIN')
}
Deno.serve(async request => {
  if (!enabled || !client) return reply(503)
  if (request.method !== 'POST') return reply(405)
  const offered = request.headers.get('x-bt-email-worker') ?? ''
  const bearer = request.headers.get('authorization') ?? ''
  if (request.headers.has('origin') || offered.length > 256 || !sameKey(offered, workerKey) ||
      bearer.length > 8192 || !sameKey(bearer, 'Bearer ' + service)) return reply(403)
  try {
    return reply(200, await processCommunicationQueue({ key, origin, allowedAddress, from, apiKey, request:fetch, dispatch,
      rpc: async (name: string, args: Record<string,unknown>) => {
        const { data, error } = await client.rpc(name, args)
        if (error) throw Error('EMAIL_DATABASE')
        return data
      },
    }))
  } catch { return reply(503) }
})
