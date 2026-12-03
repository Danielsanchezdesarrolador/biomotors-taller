import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generateKeyPairSync, sign } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { recipientEvidence } from '../../supabase/functions/_shared/bt-email/recipient-evidence.mjs'

const key = () => generateKeyPairSync('ed25519')
const mailbox = key()
const authorization = key()
const authority = {
 mailboxKey: mailbox.publicKey.export({type:'spki',format:'pem'}),
 authorizationKey: authorization.publicKey.export({type:'spki',format:'pem'}),
}
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
const scope = {workshopId:id(1),revisionId:id(2),documentId:id(3),subjectId:id(4),
 purpose:'document',noticeVersion:'synthetic-v1',address:'one@example.com',sourceHash:'c'.repeat(64),
 issued:1000,expires:60000}
function entry(data, key) {
 const bytes=Buffer.from(JSON.stringify(data))
 return {body:bytes.toString('base64url'),signature:sign(null,bytes,key).toString('base64url')}
}
const a=entry({...scope,id:id(5),kind:'mailbox.control'},mailbox.privateKey)
const b=entry({...scope,id:id(6),kind:'communication.authorized'},authorization.privateKey)

test('independent Ed25519 issuers sign the exact address, scope and original hash',()=>{
 const result=recipientEvidence(a,b,authority,2000)
 assert.equal(result.mailboxEvidenceId,id(5))
 assert.equal(result.authorizationEvidenceId,id(6))
 assert.equal(result.sourceHash,scope.sourceHash)
 assert.equal(result.recipient,scope.address)
})
test('rejects forged, expired, single-authority and different-workshop evidence',()=>{
 assert.throws(()=>recipientEvidence(a,b,authority,60000),/EXPIRED/)
 assert.throws(()=>recipientEvidence(a,b,{...authority,authorizationKey:authority.mailboxKey},2000),/AUTHORITIES/)
 assert.throws(()=>recipientEvidence(b,b,authority,2000),/SIGNATURE/)
 const wrong=entry({...scope,workshopId:id(20),id:id(6),kind:'communication.authorized'},authorization.privateKey)
 assert.throws(()=>recipientEvidence(a,wrong,authority,2000),/SCOPE/)
})
