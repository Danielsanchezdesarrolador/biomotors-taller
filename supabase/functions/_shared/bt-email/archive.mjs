import {createHash} from 'node:crypto'
import {validateDocumentSet,verifyArchivedBytes} from './original.mjs'

const matches = (a,b,keys) => keys.every(key=>a?.[key]===b?.[key])
const docKeys = ['kind','bucket','path','sha256','byteLength','fileName','contentType']
const scopeKeys = ['workshopId','revisionId','quoteId','orderId','vehicleId','customerId','revision']
const hash = text=>createHash('sha256').update(text).digest('hex')
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

// Existing archive metadata has no standalone document UUID. Give its exact immutable
// descriptor a versioned UUID and rederive it every time from the authorized source.
export function documentIdentity(set, doc) {
  const digest=hash(JSON.stringify(['byteTorque.archive:v1',...scopeKeys.map(k=>set[k]),...docKeys.map(k=>doc[k])]))
  return digest.slice(0,8)+'-'+digest.slice(8,12)+'-8'+digest.slice(13,16)+'-8'+digest.slice(17,20)+'-'+digest.slice(20,32)
}

export function authorizedSource({authenticate, archive, recipients, intakes}) {
  async function load(ref) {
    if (![ref.workshopId,ref.revisionId,ref.documentId].every(v=>typeof v==='string'&&uuid.test(v))) throw Error('EMAIL_SCOPE')
    if (ref.kind==='registration') {
      if (ref.revisionId!==ref.documentId) throw Error('EMAIL_SCOPE')
      const row=await intakes.readVerifiedReceipt(ref.workshopId,ref.documentId)
      if (row?.id!==ref.documentId || row.workshopId!==ref.workshopId ||
          row.committed!==true || row.consent!==true || row.verifiedRecipient!==true ||
          row.current!==true || row.verifiedAddress!==row.recipient) throw Error('EMAIL_RECIPIENT_DENIED')
      return {...ref,recipient:row.recipient,workshopName:row.workshopName,current:true,
        approved:true,consent:true,durableReceipt:true,verifiedRecipient:true}
    }
    const identity=await authenticate()
    if (identity?.confirmed!==true || identity.id!==ref.actorId || identity.sessionId!==ref.sessionId)
      throw Error('EMAIL_ACTOR_DENIED')
    const set=validateDocumentSet(structuredClone(await archive.documents(ref.workshopId,ref.revisionId)),ref.workshopId,ref.revisionId)
    const doc=set.documents.find(x=>x.kind===ref.kind)
    if (!doc || documentIdentity(set,doc)!==ref.documentId) throw Error('EMAIL_DOCUMENT_DENIED')
    return {set,doc,identity}
  }
  return async ref=>{
    const first=await load(ref)
    if (ref.kind==='registration') return first
    // The trusted byte reader is passed only the authorized bucket/path. It performs
    // neither rendering nor a customer download, which would meter the wrong capability.
    const original=await archive.readOriginal(first.doc.bucket,first.doc.path)
    if (!(original instanceof Uint8Array) || original.length>20_000_000) throw Error('EMAIL_ORIGINAL_BYTES')
    const bytes=await verifyArchivedBytes(Uint8Array.from(original),first.doc)
    const current=await load(ref)
    if (!matches(first.set,current.set,scopeKeys) || !matches(first.doc,current.doc,docKeys))
      throw Error('EMAIL_ORIGINAL_CHANGED')
    const contact=await recipients.current(ref.workshopId,current.set.customerId,ref.revisionId)
    if (!matches(contact,current.set,['workshopId','customerId','revisionId']) ||
        contact.approved!==true || contact.active!==true || contact.originalAddress!==contact.currentAddress ||
        contact.verifiedAddress!==contact.currentAddress)
      throw Error('EMAIL_RECIPIENT_DENIED')
    const final=await load(ref)
    if (!matches(current.set,final.set,scopeKeys) || !matches(current.doc,final.doc,docKeys))
      throw Error('EMAIL_ORIGINAL_CHANGED')
    return {...ref,set:final.set,bytes,customerId:final.set.customerId,customerName:contact.customerName,
      workshopName:contact.workshopName,recipient:contact.currentAddress,current:true,verifiedRecipient:true,approved:true}
  }
}
