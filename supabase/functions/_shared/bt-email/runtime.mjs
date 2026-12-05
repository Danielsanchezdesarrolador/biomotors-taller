import { Buffer } from 'node:buffer'
import { createHash } from 'node:crypto'
import { authorizedSource } from './archive.mjs'
import { verifyArchivedBytes } from './original.mjs'
import { mapAuthenticatedEvent } from './contract.mjs'
import { receiveEvent } from './edge-core.mjs'
import { template } from './template.mjs'

export const sha256 = value => createHash('sha256').update(value).digest('hex')
export const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const address = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/
const opaque = value => typeof value === 'string' && value.length > 0 && value.length <= 256 && !/[\s\u0000-\u001f\u007f]/.test(value)
export const validSender = value => typeof value === 'string' &&
  value.length <= 254 && /^(?:[\p{L}\d ._-]+ <)?[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>?$/u.test(value) &&
  value.includes('<') === value.endsWith('>')

export function originalReader(ports) {
  return authorizedSource(ports)
}

export async function prepare(ref, readSource, from) {
  if (!validSender(from) || ![ref.workshopId, ref.revisionId, ref.documentId, ref.proofId, ref.subjectId]
    .every(value => typeof value === 'string' && uuid.test(value))) throw Error('EMAIL_SCOPE')
  const view = await readSource(ref)
  if (['workshopId', 'revisionId', 'documentId', 'kind'].some(key => view?.[key] !== ref[key]) ||
      view.current !== true || view.verifiedRecipient !== true || view.approved !== true ||
      typeof view.recipient !== 'string' || !address.test(view.recipient) || view.recipient.length > 254 ||
      typeof ref.noticeVersion !== 'string' || !ref.noticeVersion || ref.noticeVersion.length > 128) throw Error('EMAIL_SOURCE_DENIED')
  const content = template(ref.kind, view.workshopName, view.customerName)
  const payload = { from, to: [view.recipient], ...content }
  let sourceHash
  if (ref.kind === 'registration') {
    if (ref.revisionId !== ref.documentId || ref.documentId !== ref.subjectId ||
        view.durableReceipt !== true || view.consent !== true) throw Error('EMAIL_RECEIPT_DENIED')
    sourceHash = sha256(JSON.stringify(['registration:v1', ref.workshopId, ref.documentId, view.recipient]))
  } else {
    if (view.set?.customerId !== ref.subjectId || (ref.kind !== 'quote' && !view.set.complete))
      throw Error('EMAIL_DOCUMENT_DENIED')
    const document = view.set.documents.find(item => item.kind === ref.kind)
    if (!document) throw Error('EMAIL_DOCUMENT_DENIED')
    const bytes = await verifyArchivedBytes(view.bytes, document)
    sourceHash = document.sha256
    payload.attachments = [{ filename: document.fileName, content: Buffer.from(bytes).toString('base64'), content_type: 'application/pdf' }]
  }
  const wire = JSON.stringify(payload)
  if (Buffer.byteLength(wire) > 28_000_000) throw Error('EMAIL_SIZE')
  const key = 'bt-email:v1:' + [ref.workshopId, ref.revisionId, ref.documentId, ref.kind].join(':')
  const envelope = { recipient: view.recipient, sourceHash, wireHash: sha256(wire),
    proofId: ref.proofId, subjectId: ref.subjectId, noticeVersion: ref.noticeVersion }
  return { wire, key, envelope }
}

export async function sendPrepared(ports, job, prepared) {
  if (ports.enabled !== true || typeof ports.request !== 'function') return 'disabled'
  if (!job?.id || !job.leaseId || !prepared || prepared.envelope.wireHash !== job.wireHash ||
      sha256(prepared.wire) !== job.wireHash) return 'denied'
  try {
    if (!await ports.fence(job.id, job.leaseId, job.wireHash)) return 'denied'
  } catch { return 'denied' }
  try {
    const id = await sendResendWire(ports, prepared)
    if (!id) return 'unknown'
    return await ports.bindAck(job.id, job.wireHash, id) === true ? 'accepted' : 'unknown'
  } catch { return 'unknown' }
}

export async function sendResendWire({ request, apiKey }, { key, wire }, report) {
  if (!opaque(key) || typeof wire !== 'string' || !apiKey || typeof request !== 'function') {
    report?.('local_validation')
    return null
  }
  let response
  try {
    response = await request('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10_000),
      headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: wire,
    })
  } catch (error) {
    report?.(error?.name === 'TimeoutError' ? 'request_timeout' : 'request_failed')
    throw error
  }
  if (!response.ok) {
    report?.('resend_http', response.status)
    await response.body?.cancel()
    return null
  }
  report?.('acknowledgement', response.status)
  const raw = await boundedBody(response, 8192)
  const acknowledgement = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw))
  return opaque(acknowledgement?.id) ? acknowledgement.id : null
}

export async function boundedBody(message, max) {
  const declared = message.headers.get('content-length')
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > max)) throw Error('EMAIL_SIZE')
  const reader = message.body?.getReader()
  const buffer = new Uint8Array(max)
  let length = 0
  if (reader) {
    try {
      while (true) {
        const chunk = await reader.read()
        if (chunk.done) break
        if (chunk.value.length > max - length) throw Error('EMAIL_SIZE')
        buffer.set(chunk.value, length)
        length += chunk.value.length
      }
    } catch (error) {
      await reader.cancel().catch(() => {})
      throw error
    } finally { reader.releaseLock() }
  }
  return buffer.subarray(0, length)
}

export const reply = (status, data) => new Response(data === undefined ? null : JSON.stringify(data), {
  status, headers: { 'cache-control': 'no-store', 'content-type': 'application/json' },
})

export function webhook(ports) {
  return async request => {
    if (ports.enabled !== true) return reply(503)
    if (request.method !== 'POST') return reply(405)
    let raw
    try { raw = await boundedBody(request, 65536) }
    catch (error) { return reply(error?.message === 'EMAIL_SIZE' ? 413 : 400) }
    const headers = { id: request.headers.get('svix-id'), timestamp: request.headers.get('svix-timestamp'),
      signature: request.headers.get('svix-signature') }
    return reply(await receiveEvent({ ...ports, map: mapAuthenticatedEvent, sha256 }, {
      method: request.method, headers, raw,
    }))
  }
}
