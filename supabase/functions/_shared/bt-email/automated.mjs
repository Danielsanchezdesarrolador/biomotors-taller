import { createHmac } from 'node:crypto'
import { boundedBody, reply, sendResendWire, sha256, uuid } from './runtime.mjs'

export const terms = 'BT-EMAIL-COMMUNICATION-1'
export const tokenPattern = /^[A-Za-z0-9_-]{43}$/
export const recipientPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/

export function challengeToken(key, id) {
  return createHmac('sha256', key).update('bt-email:mailbox:v1:' + id).digest('base64url')
}

export function confirmationHandler({ enabled, origin, rpc }) {
  return async request => {
    const result = (status, body) => {
      const response = reply(status, body)
      if (request.headers.get('origin') === origin) {
        response.headers.set('access-control-allow-origin', origin)
        response.headers.set('access-control-allow-methods', 'POST, OPTIONS')
        response.headers.set('access-control-allow-headers', 'content-type, apikey')
        response.headers.set('vary', 'Origin')
      }
      response.headers.set('referrer-policy', 'no-referrer')
      response.headers.set('x-content-type-options', 'nosniff')
      return response
    }
    if (!enabled) return result(503)
    if (request.headers.get('origin') !== origin) return result(403)
    if (request.method === 'OPTIONS') return result(204)
    if (request.method !== 'POST') return result(405)
    if (request.headers.get('content-type')?.split(';', 1)[0] !== 'application/json') return result(415)
    let body
    try {
      body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await boundedBody(request, 512)))
    } catch (error) {
      return result(error?.message === 'EMAIL_SIZE' ? 413 : 400)
    }
    if (!body || typeof body.token !== 'string' || !tokenPattern.test(body.token) ||
        !['verify', 'authorize'].includes(body.action) ||
        Object.keys(body).sort().join(',') !== (body.action === 'verify' ? 'action,token' : 'action,terms,token') ||
        (body.action === 'authorize' && body.terms !== terms)) return result(400)
    try {
      const state = await rpc('bt_email_accept_challenge', {
        p_hash: sha256(body.token), p_action: body.action, p_terms: terms,
      })
      return ['verified_receipt', 'verified_quote', 'verified_report', 'verified_handover', 'authorized'].includes(state) ?
        result(200, { state }) : result(404)
    } catch { return result(503) }
  }
}

export async function processCommunicationQueue(ports) {
  const { rpc, key, origin, from, request, dispatch, allowedAddress } = ports
  const counts = { challenges: 0, receipts: 0, uncertain: 0 }
  const work = await rpc('bt_email_challenge_work', { p_allowed_address: allowedAddress })
  if (!Array.isArray(work) || work.length > 4) throw Error('EMAIL_QUEUE_CONTRACT')
  for (const job of work) {
    if (!uuid.test(job?.id ?? '')) continue
    try {
      if (job.action === 'challenge') {
        const token = challengeToken(key, job.id)
        const target = await rpc('bt_email_challenge_dispatch', {
          p_id: job.id, p_hash: sha256(token), p_allowed_address: allowedAddress,
        })
        if (!target || !recipientPattern.test(target.recipient) ||
            (allowedAddress !== null && target.recipient !== allowedAddress)) continue
        const url = new URL('/', origin)
        url.hash = '/confirmar-correo?t=' + token
        const acknowledgement = await sendResendWire({ request, apiKey: ports.apiKey }, {
          key: 'bt-email:verification:v1:' + job.id,
          wire: JSON.stringify({ from, to: [target.recipient], subject: 'Verifica tu correo para ByteTorque',
            text: 'Para verificar el control de este buzón y revisar la solicitud de correo, abre este enlace. '
              + 'Si no esperabas este mensaje, ignóralo. El enlace es temporal.\n\n' + url.href }),
        })
        if (!acknowledgement) throw Error('EMAIL_CHALLENGE_UNCERTAIN')
        await rpc('bt_email_challenge_ack', { p_id: job.id })
        counts.challenges++
      }
      if (job.action === 'receipt') {
        const intent = await rpc('bt_email_claim_receipt', { p_id: job.id, p_allowed_address: allowedAddress })
        if (!intent || intent.intentId !== job.id || intent.kind !== 'registration' ||
            !uuid.test(intent.workshopId) || !uuid.test(intent.revisionId)) continue
        try { await dispatch(intent) } finally {
          if (await rpc('bt_email_complete_receipt', { p_id: job.id })) counts.receipts++
        }
      }
    } catch { counts.uncertain++ }
  }
  return counts
}
