// These are dependency-injected server ports. The harness supplies synthetic SDK replies.
// verifiedSession and recipientProof must come from trusted authority, not headers/body.
export function documentPorts({user,storage,verifiedSession,recipientProof,workshopLabel}) {
  async function row(table,columns,workshop,id) {
    const reply=await user.from(table).select(columns).eq('workshop_id',workshop).eq('id',id).maybeSingle()
    if (reply.error||reply.data?.workshop_id!==workshop||reply.data.id!==id) throw Error('EMAIL_SCOPE')
    return reply.data
  }
  return {
    authenticate:async()=>{
      const result=await user.auth.getUser()
      const identity=result.data?.user
      if (result.error||!identity?.email_confirmed_at||identity.is_anonymous===true) throw Error('EMAIL_ACTOR_DENIED')
      const session=await verifiedSession(identity.id)
      if (session?.userId!==identity.id||session.live!==true) throw Error('EMAIL_ACTOR_DENIED')
      return {id:identity.id,sessionId:session.id,confirmed:true}
    },
    archive:{
      documents:async(w,r)=>{
        const reply=await user.rpc('bt_final_archive_document',{p_workshop_id:w,p_revision_id:r})
        if (reply.error||!reply.data) throw Error('EMAIL_ARCHIVE_DENIED')
        return reply.data
      },
      readOriginal:async(bucket,path)=>{
        const reply=await storage.from(bucket).download(path)
        if (reply.error||!reply.data||reply.data.size<12||reply.data.size>20_000_000)
          throw Error('EMAIL_ORIGINAL_BYTES')
        return new Uint8Array(await reply.data.arrayBuffer())
      },
    },
    recipients:{
      current:async(w,c,r)=>{
        const revision=await row('quote_revisions','id,workshop_id,quote_id,payload',w,r)
        const quote=await row('quotes','id,workshop_id,status,customer_id',w,revision.quote_id)
        const customer=await row('customers','id,workshop_id,full_name,email,archived_at',w,c)
        const original=revision.payload?.customer
        if (quote.customer_id!==c||original?.id!==c||quote.status==='voided'||customer.archived_at!==null||
            typeof customer.email!=='string'||customer.email!==original.email) throw Error('EMAIL_RECIPIENT_DENIED')
        const proof=await recipientProof({workshopId:w,customerId:c,revisionId:r,address:customer.email})
        if (proof?.approved!==true||proof.current!==true||proof.workshopId!==w||proof.customerId!==c||
            proof.revisionId!==r||proof.address!==customer.email) throw Error('EMAIL_RECIPIENT_DENIED')
        return {workshopId:w,customerId:c,revisionId:r,approved:true,active:true,originalAddress:original.email,
          verifiedAddress:proof.address,currentAddress:customer.email,customerName:customer.full_name,
          workshopName:await workshopLabel(w)}
      },
    },
  }
}
