import { createClient } from 'npm:@supabase/supabase-js@2.119.0'
import { timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { recipientPattern } from '../_shared/bt-email/automated.mjs'
import { documentIdentity } from '../_shared/bt-email/archive.mjs'
import { validateDocumentSet } from '../_shared/bt-email/original.mjs'
import { documentPorts } from '../_shared/bt-email/sdk-ports.mjs'
import { boundedBody, originalReader, prepare, reply, sendPrepared, sha256, uuid, validSender } from '../_shared/bt-email/runtime.mjs'

const env = Deno.env
const url = env.get('SUPABASE_URL') ?? ''
const anon = env.get('SUPABASE_ANON_KEY') ?? ''
const service = env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
const providerKey = env.get('BT_EMAIL_RESEND_KEY') ?? ''
const from = env.get('BT_EMAIL_FROM') ?? ''
const ingressKey = env.get('BT_EMAIL_RECEIPT_WORKER_KEY') ?? ''
const origin = env.get('BT_EMAIL_ALLOWED_ORIGIN') ?? ''
const automation = env.get('BT_EMAIL_AUTOMATION_ENABLED') === 'true'
const allowedAddress = env.get('BT_EMAIL_LIVE_RECIPIENTS_ENABLED') === 'true' ? null : env.get('BT_EMAIL_VALIDATION_RECIPIENT') ?? ''
const enabled = env.get('BT_EMAIL_DISPATCH_ENABLED') === 'true' && !!(url && anon && service && providerKey)
  && (allowedAddress === null || recipientPattern.test(allowedAddress)) && validSender(from) && /^https:\/\/[^/\s]+$/.test(origin)
const auth = { persistSession: false, autoRefreshToken: false }
const admin = enabled ? createClient(url, service, { auth }) : null
const ZERO = '00000000-0000-0000-0000-000000000000'

async function rpc(name: string, args: Record<string, unknown>) {
  if (!admin) throw Error('EMAIL_DISABLED')
  const { data, error } = await admin.rpc(name, args)
  if (error) throw Error('EMAIL_DATABASE', { cause: error.code })
  return data
}

async function dispatch(request: Request) {
  if (!enabled || !admin) return reply(503)
  if (request.headers.has('origin') && request.headers.get('origin') !== origin) return reply(403)
  if (request.method === 'OPTIONS') return reply(204)
  if (request.method !== 'POST') return reply(405)
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') ?? '')) return reply(415)
  let input
  try { input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(await boundedBody(request, 2048))) }
  catch (error) { return reply(error instanceof Error && error.message === 'EMAIL_SIZE' ? 413 : 400) }
  if (!input || Object.keys(input).sort().join(',') !== 'intentId,kind,revisionId,workshopId' ||
      ![input.workshopId, input.revisionId, input.intentId].every(value => typeof value === 'string' && uuid.test(value)) ||
      !['quote','report','handover','registration'].includes(input.kind)) return reply(400)
  const registration = input.kind === 'registration'
  let actorId = ZERO
  let sessionId = ZERO
  let documentId = input.revisionId
  let documentScope: {subject: string; hash: string} | null = null
  const bearer = request.headers.get('authorization') ?? ''
  if (!bearer.startsWith('Bearer ')) return reply(401)
  const user = createClient(url, anon, { auth, global: { headers: { Authorization: bearer } } })
  const proofScope = () => ({ p_workshop: input.workshopId, p_revision: input.revisionId, p_document: documentId, p_kind: input.kind })
  try {
    if (registration) {
      const offered = request.headers.get('x-bt-email-worker') ?? ''
      if (!automation || bearer.length > 8192 ||
          !timingSafeEqual(Buffer.from(sha256(bearer), 'hex'), Buffer.from(sha256('Bearer ' + service), 'hex')) ||
          request.headers.has('origin') || ingressKey.length < 32 || offered.length > 256 ||
          !timingSafeEqual(Buffer.from(sha256(offered), 'hex'), Buffer.from(sha256(ingressKey), 'hex'))) return reply(403)
    } else {
      const jwt = bearer.slice(7)
      const result = await user.auth.getUser(jwt)
      const claims = await user.auth.getClaims(jwt)
      const identity = result.data.user
      if (result.error || claims.error || !identity?.email_confirmed_at || identity.is_anonymous ||
          claims.data?.claims.sub !== identity.id || typeof claims.data?.claims.session_id !== 'string' ||
          !uuid.test(claims.data.claims.session_id)) return reply(401)
      actorId = identity.id
      sessionId = claims.data.claims.session_id
      // The authorization status RPC validates the active server-side session and owner/admin scope
      // before the first service-role read of a proof or any Storage object.
      const access = await user.rpc('bt_email_status', {
        p_workshop: input.workshopId, p_revision: input.revisionId, p_kind: input.kind,
      })
      if (access.error) return reply(access.error.code === '42501' ? 403 : 503)
      if (access.data !== 'not_requested' && access.data !== 'queued') return reply(200, { state: access.data })
      const archived = await user.rpc('bt_final_archive_document', {
        p_workshop_id: input.workshopId, p_revision_id: input.revisionId,
      })
      if (archived.error) return reply(403)
      const set = validateDocumentSet(archived.data, input.workshopId, input.revisionId)
      const document = set.documents.find((doc: {kind: string}) => doc.kind === input.kind)
      if (!document) return reply(404)
      documentId = documentIdentity(set, document)
      documentScope = { subject: set.customerId, hash: document.sha256 }
    }
    const proof = await rpc('bt_email_proof', proofScope())
    if (!proof && automation && documentScope) {
      const requested = await rpc('bt_email_request_challenge', {
        ...proofScope(), p_subject:documentScope.subject, p_source_hash:documentScope.hash,
        p_actor:actorId, p_session:sessionId,
      })
      if (requested === 'pending') return reply(202, { state:'mailbox_pending' })
      if (requested === 'limited') return reply(429, { error:'EMAIL_VERIFICATION_LIMIT' })
    }
    if (!proof) return reply(403, { error: 'EMAIL_PROOF_REQUIRED' })
    if (allowedAddress !== null && proof.recipient !== allowedAddress) return reply(403)
    const ref = { ...input, actorId, sessionId, documentId, proofId: proof.proofId,
      subjectId: proof.subjectId, noticeVersion: proof.noticeVersion }
    const ports = registration ? {
      intakes: { readVerifiedReceipt: async (w: string, id: string) => {
        const row = await rpc('bt_email_intake', { p_workshop: w, p_receipt: id })
        if (!row || row.recipient !== proof.recipient || row.noticeVersion !== proof.noticeVersion) return null
        return { ...row, current: true, committed: true, consent: true, verifiedRecipient: true, verifiedAddress: proof.recipient }
      } },
    } : documentPorts({
      user, storage: admin.storage,
      verifiedSession: async (id: string) => ({ userId: id, id: sessionId, live: id === actorId }),
      recipientProof: async ({workshopId, customerId, revisionId, address}: Record<string,string>) =>
        (proof.workshopId === workshopId && proof.subjectId === customerId && proof.recipient === address)
          ? { workshopId, customerId, revisionId, address, approved: true, current: true } : null,
      workshopLabel: async (id: string) => {
        const result = await user.from('workshops').select('id,name').eq('id', id).single()
        if (result.error || result.data.id !== id) throw Error('EMAIL_SCOPE')
        return result.data.name
      },
    })
    const prepared = await prepare(ref, originalReader(ports), from)
    if (prepared.envelope.sourceHash !== proof.sourceHash) return reply(409)
    const job = await rpc('bt_email_enqueue', { ...proofScope(), p_intent: input.intentId,
      p_actor: actorId, p_session: sessionId, p_envelope: prepared.envelope })
    const lease = await rpc('bt_email_claim', { p_job: job })
    if (!lease) return reply(202, { state: 'pending_confirmation' })
    const state = await sendPrepared({
      enabled, apiKey: providerKey, request: fetch,
      fence: (id: string, leaseId: string, wire: string) => rpc('bt_email_fence', { p_job: id, p_lease: leaseId, p_wire: wire }),
      bindAck: (id: string, wire: string, provider: string) => rpc('bt_email_ack', { p_job: id, p_wire: wire, p_provider: provider }),
    }, { id: job, leaseId: lease, wireHash: prepared.envelope.wireHash }, prepared)
    return reply(202, { state: state === 'denied' ? 'pending_confirmation' : state })
  } catch (error) {
    return reply(error instanceof Error && error.cause === '42501' ? 403 : 503)
  }
}

Deno.serve(async request => {
  const response = await dispatch(request)
  if (request.headers.get('origin') === origin && origin) {
    response.headers.set('access-control-allow-origin', origin)
    response.headers.set('access-control-allow-methods', 'POST, OPTIONS')
    response.headers.set('access-control-allow-headers', 'authorization, apikey, content-type, x-client-info')
    response.headers.set('vary', 'Origin')
  }
  return response
})
