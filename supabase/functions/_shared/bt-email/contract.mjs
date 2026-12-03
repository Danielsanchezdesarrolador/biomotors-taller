// BT-EMAIL-INTEGRATION-01A. Pure contract candidate; no networking, secrets, SQL or egress.
export function mapAuthenticatedEvent(eventId,event,job) {
  // Only call with SDK-authenticated event and a server-side, durable binding of the provider ID to the frozen send attempt.
  const opaque = v => typeof v === 'string' && v.length > 0 && v.length <= 256 && !/[\s\u0000-\u001f\u007f]/.test(v);
  const states = {'email.sent':'accepted','email.delivered':'delivered','email.delivery_delayed':'delayed','email.bounced':'bounced','email.complained':'complained','email.suppressed':'suppressed','email.failed':'failed_review'};
  if (!opaque(eventId) || !event || !Object.hasOwn(states,event.type) || !job ||
      !opaque(job.providerId) || !opaque(job.jobId) || !opaque(job.workshopId) ||
      !/^[a-f0-9]{64}$/.test(job.wireHash ?? '') || job.fenced !== true ||
      !opaque(event.data?.email_id) || event.data.email_id !== job.providerId ||
      !Array.isArray(event.data.to) || event.data.to.length !== 1 ||
      typeof job.recipient !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(job.recipient) ||
      event.data.to[0] !== job.recipient ||
      typeof event.created_at !== 'string' || !Number.isFinite(Date.parse(event.created_at))) return null;
  return {eventId,jobId:job.jobId,workshopId:job.workshopId,providerId:job.providerId,
    wireHash:job.wireHash,outcome:states[event.type],occurredAt:event.created_at,
    releaseQuota:false,allowAutomaticResend:false};
}

export function verifyRecipientProof(expected,proof,nowMs) {
  // Proof is read from trusted server authority; never accept fields from browser input.
  if (!expected || !proof || !Number.isFinite(nowMs)) return false;
  const keys=['workshopId','customerId','revisionId','address','purpose','noticeVersion'];
  if (!keys.every(k=>typeof expected[k]==='string'&&expected[k].length>0&&expected[k]===proof[k])) return false;
  if (!['document','registration'].includes(expected.purpose) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(expected.address) || expected.address.length>254 ||
      proof.mailboxVerified!==true || proof.communicationAuthorized!==true ||
      proof.revoked!==false || typeof proof.proofId!=='string'||!proof.proofId.length ||
      !Number.isFinite(proof.verifiedAtMs)||!Number.isFinite(proof.authorizedAtMs)||!Number.isFinite(proof.expiresAtMs) ||
      proof.verifiedAtMs>nowMs||proof.authorizedAtMs>nowMs||proof.expiresAtMs<=nowMs||
      proof.expiresAtMs<=Math.max(proof.verifiedAtMs,proof.authorizedAtMs)) return false;
  return true;
}
