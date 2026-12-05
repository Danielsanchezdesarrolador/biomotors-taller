import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { processCommunicationQueue, recipientPattern } from '../_shared/bt-email/automated.mjs'
import { senderOf } from '../_shared/bt-email/resend-ingress-wire.mjs'
import { reply, sha256, validSender } from '../_shared/bt-email/runtime.mjs'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const ingressJwt = env.get('BT_CRON_WORKER_SERVICE_JWT') ?? ''
const apiKey = env.get('BT_EMAIL_RESEND_KEY') ?? ''
const from = env.get('BT_EMAIL_FROM') ?? ''
const productionIngress = env.get('BT_RESEND_INGRESS_MODE') === 'production'
const challengeFrom = env.get('BT_EMAIL_CHALLENGE_FROM') ?? ''
const senderScopes = [challengeFrom,from,env.get('BT_TERMS_RESEND_FROM'),env.get('BT_RESEND_AUTH_FROM')].map(senderOf)
const origin = env.get('BT_EMAIL_ALLOWED_ORIGIN') ?? ''
const key = env.get('BT_EMAIL_CHALLENGE_SECRET') ?? ''
const workerKey = env.get('BT_EMAIL_RECEIPT_WORKER_KEY') ?? ''
const allowedAddress = env.get('BT_EMAIL_LIVE_RECIPIENTS_ENABLED') === 'true' ? null : env.get('BT_EMAIL_VALIDATION_RECIPIENT') ?? ''
const enabled = env.get('BT_EMAIL_AUTOMATION_ENABLED') === 'true' && env.get('BT_EMAIL_DISPATCH_ENABLED') === 'true'
  && /^https:\/\/[^/\s]+$/.test(url) && /^https:\/\/[^/\s]+$/.test(origin) && !!(service && apiKey)
  && ingressJwt.length <= 8192 - 'Bearer '.length && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(ingressJwt)
  && key.length >= 32 && workerKey.length >= 32 && key !== workerKey && validSender(from)
  && productionIngress && validSender(challengeFrom) && senderScopes.every(Boolean) && new Set(senderScopes).size === senderScopes.length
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
      bearer.length > 8192 || !sameKey(bearer, 'Bearer ' + ingressJwt)) return reply(403)
  try {
    return reply(200, await processCommunicationQueue({ key, origin, allowedAddress, from:challengeFrom, apiKey, request:fetch, dispatch,
      rpc: async (name: string, args: Record<string,unknown>) => {
        const { data, error } = await client.rpc(name, args)
        if (error) throw Error('EMAIL_DATABASE')
        return data
      },
    }))
  } catch { return reply(503) }
})
