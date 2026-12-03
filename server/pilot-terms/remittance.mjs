// Dependency-injected contract for the authorized Email custodian. No transport is configured here.
const digest = async text => Array.from(new Uint8Array(
  await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)),
), byte => byte.toString(16).padStart(2, '0')).join('')
const validHash = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
const providerId = value => typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$/.test(value)

export async function dispatchOne({ ports, transport, workshop, channel }) {
  const job = await ports.claim(workshop, channel)
  if (job === null) return 'closed_or_empty'
  try {
    const descriptor = JSON.parse(job.wire)
    if (descriptor.purpose !== 'contract_confirmation' || descriptor.workshopId !== workshop ||
        descriptor.channel !== channel || !descriptor.receiptId || !job.attemptId ||
        descriptor.idempotencyKey !== 'bt-contract-' + descriptor.receiptId ||
        !validHash(descriptor.confirmationSha) || await digest(job.contents) !== descriptor.confirmationSha ||
        await digest(job.wire) !== job.wireHash) return 'integrity_review'
    const reply = await transport.sendExact({
      descriptor, wireHash: job.wireHash, content: job.contents,
    })
    if (!providerId(reply?.providerId)) return 'uncertain'
    await ports.bind(workshop, descriptor.receiptId, job.attemptId, channel, job.wireHash, reply.providerId)
    return 'accepted'
  } catch {
    // The SQL fence is already committed. Log only this status and reconcile, never replay sendExact.
    return 'uncertain'
  }
}

export async function reconcileOne({ ports, transport, workshop, channel, job }) {
  // lookupExact is a trusted provider/custodian lookup, not a resend.
  const proof = await transport.lookupExact(job.idempotencyKey)
  if (!proof || !providerId(proof.providerId) || proof.wireHash !== job.wireHash ||
      proof.channel !== channel || proof.idempotencyKey !== job.idempotencyKey) return 'uncertain'
  await ports.bind(workshop, job.receiptId, job.attemptId, channel, job.wireHash, proof.providerId)
  return 'accepted'
}

export async function acceptDeliveryEvent({ ports, authenticate, mapAuthenticatedEvent, input, channel }) {
  // Authenticator verifies original bytes and channel secret under the Email integration.
  const verified = await authenticate(input, channel)
  if (!verified || !validHash(verified.evidenceSha) || !providerId(verified.event?.data?.email_id))
    return 'denied'
  const binding = await ports.binding(channel, verified.event.data.email_id)
  if (!binding) return 'pending_binding'
  const event = mapAuthenticatedEvent(verified.eventId, verified.event, binding)
  if (!event) return 'denied'
  return await ports.event(event.workshopId, event.jobId, channel, event.wireHash, event.providerId,
    event.eventId, event.outcome, verified.evidenceSha) ? 'recorded' : 'duplicate'
}

/** @param {string|null|undefined} [allowedRecipient] */
export function createTermsPorts(serviceClient, allowedRecipient = undefined) {
  async function rpc(name, parameters) {
    const response = await serviceClient.rpc(name, parameters)
    if (response.error) throw Error('CONTRACT_REMITTANCE_UNCONFIRMED')
    return response.data
  }
  return {
    claim: (w, approved_channel) => allowedRecipient === undefined
      ? rpc('bt_pilot_terms_claim_remittance', { w, approved_channel })
      : rpc('bt_pilot_terms_claim_remittance_scoped', { w, approved_channel, allowed_recipient: allowedRecipient }),
    bind: (w, r, attempt, scope, wire, provider) =>
      rpc('bt_pilot_terms_bind_remittance', { w, r, attempt, scope, wire, provider }),
    binding: (scope, provider) => rpc('bt_pilot_terms_remittance_binding', { scope, provider }),
    uncertain: (w, scope) => rpc('bt_pilot_terms_uncertain_remittances', { w, scope }),
    event: (w, r, scope, wire, provider, event_id, outcome, evidence_sha) =>
      rpc('bt_pilot_terms_apply_remittance_event', { w, r, scope, wire, provider, event_id, outcome, evidence_sha }),
  }
}
