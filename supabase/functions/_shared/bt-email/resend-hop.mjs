import { decodeEvent, deliveryEvent, hopHeaders, hopSecretValid, pickHeaders, providerHeaders, readIngressBody,
  senderOf, verifyHop, webhookSecretValid } from './resend-ingress-wire.mjs'
import { reply } from './runtime.mjs'

export function withResendHop({ mode, sender, siblingSender, authSender, challengeSender, hop, siblingHop, secret }, next) {
  const senders = [sender,siblingSender,authSender,challengeSender].map(senderOf)
  const ready = mode === 'production' && webhookSecretValid(secret) &&
    hopSecretValid(hop) && hopSecretValid(siblingHop) && hop !== siblingHop &&
    [hop,siblingHop].every(value => secret !== 'whsec_'+value.replaceAll('-','+').replaceAll('_','/')+'=') &&
    senders.every(Boolean) && new Set(senders).size === senders.length
  return async request => {
    if (!ready) return reply(503)
    if (request.method !== 'POST') return reply(405)
    if (request.headers.has('origin') || !hopHeaders.every(name => request.headers.has(name))) return reply(403)
    let raw,event
    try {
      raw = await readIngressBody(request)
      if (raw === null) return reply(413)
      const headers = pickHeaders(request.headers,[...providerHeaders,...hopHeaders])
      if (!await verifyHop(hop,headers,raw)) return reply(403)
      event = decodeEvent(raw)
    } catch { return reply(400) }
    if (event?.type !== deliveryEvent || senderOf(event?.data?.from) !== senders[0]) return reply(403)
    // Retain the original provider signature and raw bytes for the existing verifier and evidence digest.
    return next(new Request(request.url,{ method:'POST', headers:pickHeaders(request.headers,providerHeaders), body:raw }))
  }
}
