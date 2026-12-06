import { addressValid, decodeEvent, deliveryEvent, hopSecretValid, path, pickHeaders, providerHeaders, providerShape,
  readIngressBody, senderOf, signHop, verifyProvider, webhookSecretValid
} from '../../../supabase/functions/_shared/bt-email/resend-ingress-wire.mjs'

const reply = status => new Response(null,{status,headers:{'cache-control':'no-store'}})

function configuration(env) {
  const { RESEND_WEBHOOK_SECRET: webhook, EMAIL_EVENTS_HOP_SECRET: emailHop,
    TERMS_EVENTS_HOP_SECRET: termsHop, EDGE_ORIGIN: origin, AUTH_FROM: auth,
    EMAIL_FROM: email, TERMS_FROM: terms, CHALLENGE_FROM: challenge } = env
  const addresses = [auth,email,terms,challenge]
  if (!webhookSecretValid(webhook) || !hopSecretValid(emailHop) || !hopSecretValid(termsHop) ||
      emailHop === termsHop || [emailHop,termsHop].some(secret =>
        'whsec_'+secret.replaceAll('-','+').replaceAll('_','/')+'=' === webhook) ||
      !/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(origin ?? '') ||
      addresses.some(value => !addressValid(value) || value !== value.toLowerCase()) ||
      new Set(addresses).size !== addresses.length) return null
  const mailbox = env.VALIDATION_MAILBOX
  if (env.RECIPIENT_MODE !== 'live' && (env.RECIPIENT_MODE !== 'validation' || !addressValid(mailbox))) return null
  return { webhook, origin, mailbox: env.RECIPIENT_MODE === 'validation' ? mailbox : null, routes: {
    [email]: ['bt-email-events',emailHop],
    [terms]: ['bt-pilot-terms-events',termsHop],
  } }
}

export async function handle(request,env,{forward=fetch,clock=Date.now}={}) {
  const url = new URL(request.url)
  if (url.pathname !== path || url.search) return reply(404)
  if (request.method !== 'POST') return reply(405)
  if (env.INGRESS_MODE !== 'production' || env.LEGAL_COVERAGE_EFFECTIVE !== 'true') return reply(503)
  const config = configuration(env)
  if (!config) return reply(503)
  const headers = pickHeaders(request.headers,providerHeaders)
  if (!providerShape(headers)) return reply(400)
  let raw,event
  try {
    raw = await readIngressBody(request)
    if (raw === null) return reply(413)
    if (!await verifyProvider(config.webhook,headers,raw,clock())) return reply(400)
    event = decodeEvent(raw)
  } catch { return reply(400) }
  const sender = senderOf(event?.data?.from)
  if (event?.type !== deliveryEvent || !Object.hasOwn(config.routes,sender)) return reply(200)
  const recipients = event.data.to
  if (!Array.isArray(recipients) || recipients.length !== 1 || !addressValid(recipients[0]) ||
      (config.mailbox !== null && recipients[0] !== config.mailbox)) return reply(200)
  const [fn, hop] = config.routes[sender]
  try {
    const upstream = await forward(config.origin+'/functions/v1/'+fn,{
      method:'POST', redirect:'manual', cache:'no-store', signal:AbortSignal.timeout(7000), body:raw,
      headers:{'content-type':'application/json', ...headers, ...await signHop(hop,headers,raw,clock())},
    })
    await upstream.body?.cancel()
    if (upstream.status === 204) return reply(200)
  } catch { /* Resend retries while Edge is unavailable. */ }
  return reply(503)
}

export default { fetch: (request, env) => handle(request, env) }
