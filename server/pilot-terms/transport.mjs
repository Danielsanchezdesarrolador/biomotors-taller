import { Buffer } from 'node:buffer'
import { boundedBody, reply, sendResendWire, sha256, uuid, validSender } from '../../supabase/functions/_shared/bt-email/runtime.mjs'
import { mapAuthenticatedEvent } from '../../supabase/functions/_shared/bt-email/contract.mjs'
import { acceptDeliveryEvent } from './remittance.mjs'

const address = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/
export { address as contractRecipientPattern }

export function contractResendTransport({ request, apiKey, from, channel, allowedRecipient }) {
  return {
    async sendExact({ descriptor, wireHash, content }, report) {
      report?.('local_validation')
      if (!validSender(from) || descriptor.purpose !== 'contract_confirmation' ||
          descriptor.channel !== channel || !uuid.test(descriptor.receiptId) ||
          !address.test(descriptor.recipient) || descriptor.recipient.length > 254 ||
          (allowedRecipient !== null && descriptor.recipient !== allowedRecipient) ||
          !/^[a-f0-9]{64}$/.test(wireHash)) throw Error('TERMS_TRANSPORT_SCOPE')
      const original = Buffer.from(content, 'utf-8')
      if (original.length > 1_048_576 || sha256(original) !== descriptor.confirmationSha)
        throw Error('TERMS_TRANSPORT_INTEGRITY')
      const providerId = await sendResendWire({ request, apiKey }, { key: descriptor.idempotencyKey,
        wire: JSON.stringify({ from, to: [descriptor.recipient], subject: 'Comprobante contractual de ByteTorque',
          text: 'Adjuntamos el comprobante original de tu aceptación.',
          attachments: [{ filename: 'comprobante-contractual.txt', content: original.toString('base64'), content_type: 'text/plain' }],
          tags: [{ name: 'purpose', value: 'contract_confirmation' }, { name: 'receipt', value: descriptor.receiptId },
            { name: 'descriptor_sha256', value: wireHash }],
        }),
      }, report)
      return { providerId }
    },
  }
}

export function contractWebhook({ enabled, channel, ports, verify }) {
  return async request => {
    if (!enabled) return reply(503)
    if (request.method !== 'POST') return reply(405)
    let raw
    try { raw = await boundedBody(request, 65536) }
    catch (error) { return reply(error?.message === 'EMAIL_SIZE' ? 413 : 400) }
    const headers = { id: request.headers.get('svix-id'), timestamp: request.headers.get('svix-timestamp'),
      signature: request.headers.get('svix-signature') }
    if (!headers.id || !headers.timestamp || !headers.signature || headers.id.length > 160 ||
        headers.signature.length > 2048 || !/^\d{10}$/.test(headers.timestamp)) return reply(400)
    try {
      const result = await acceptDeliveryEvent({ ports, channel, input:raw, mapAuthenticatedEvent,
        authenticate:async bytes => {
          try {
            const event = await verify({raw:bytes,headers})
            return {eventId:headers.id,event,evidenceSha:sha256(bytes)}
          } catch { return null }
        },
      })
      if (result === 'pending_binding') return reply(503)
      return reply(result === 'denied' ? 400 : 204)
    } catch { return reply(503) }
  }
}
