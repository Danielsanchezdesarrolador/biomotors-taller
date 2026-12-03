import { createPublicKey, verify } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { verifyRecipientProof } from './contract.mjs'
import { uuid } from './runtime.mjs'

const keys = ['id','kind','workshopId','revisionId','documentId','subjectId','purpose','noticeVersion','address','sourceHash','issued','expires']

function readEvidence(entry, publicKey) {
  if (!entry || !/^[A-Za-z0-9_-]{40,3000}$/.test(entry.body ?? '') ||
      !/^[A-Za-z0-9_-]{86}$/.test(entry.signature ?? '')) throw Error('EMAIL_EVIDENCE_FORMAT')
  const raw = Buffer.from(entry.body,'base64url')
  const signature = Buffer.from(entry.signature,'base64url')
  if (raw.toString('base64url') !== entry.body || signature.toString('base64url') !== entry.signature ||
      !verify(null,raw,publicKey,signature)) throw Error('EMAIL_EVIDENCE_SIGNATURE')
  const data = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))
  if (!data || Object.keys(data).length !== keys.length || keys.some(key=>!Object.hasOwn(data,key)) ||
      ![data.id,data.workshopId,data.revisionId,data.documentId,data.subjectId].every(value=>typeof value==='string'&&uuid.test(value)) ||
      !/^[a-f0-9]{64}$/.test(data.sourceHash??'') ||
      !Number.isSafeInteger(data.issued)||!Number.isSafeInteger(data.expires)||data.expires<=data.issued)
    throw Error('EMAIL_EVIDENCE_FORMAT')
  return data
}

export function recipientEvidence(mailbox, authorization, config, now = Date.now()) {
  const mailboxKey = createPublicKey(config.mailboxKey)
  const authorizationKey = createPublicKey(config.authorizationKey)
  if (mailboxKey.asymmetricKeyType!=='ed25519'||authorizationKey.asymmetricKeyType!=='ed25519'||
      mailboxKey.export({type:'spki',format:'der'}).equals(authorizationKey.export({type:'spki',format:'der'})))
    throw Error('EMAIL_EVIDENCE_AUTHORITIES')
  const a = readEvidence(mailbox, mailboxKey)
  const b = readEvidence(authorization, authorizationKey)
  const scope = ['workshopId','revisionId','documentId','subjectId','purpose','noticeVersion','address','sourceHash']
  if (a.kind!=='mailbox.control' || b.kind!=='communication.authorized' || a.id===b.id ||
      scope.some(key=>a[key]!==b[key])) throw Error('EMAIL_EVIDENCE_SCOPE')
  const proof = {
    workshopId:a.workshopId, customerId:a.subjectId, revisionId:a.revisionId, address:a.address,
    purpose:a.purpose, noticeVersion:a.noticeVersion, proofId:a.id, revoked:false, mailboxVerified:true,
    communicationAuthorized:true, verifiedAtMs:a.issued, authorizedAtMs:b.issued,
    expiresAtMs:Math.min(a.expires,b.expires),
  }
  if (!verifyRecipientProof(proof,proof,now)) throw Error('EMAIL_EVIDENCE_EXPIRED')
  return {
    workshopId:a.workshopId, revisionId:a.revisionId, documentId:a.documentId, subjectId:a.subjectId,
    purpose:a.purpose, noticeVersion:a.noticeVersion, recipient:a.address, sourceHash:a.sourceHash,
    mailboxEvidenceId:a.id, authorizationEvidenceId:b.id, verifiedAt:new Date(a.issued).toISOString(),
    authorizedAt:new Date(b.issued).toISOString(), expiresAt:new Date(proof.expiresAtMs).toISOString(),
  }
}
