// Isolated core, no networking or deployed endpoint.
export async function receiveEvent(ports,req) {
 const types=['email.sent','email.delivered','email.delivery_delayed','email.bounced','email.complained','email.suppressed','email.failed'];
 if(ports.enabled!==true)return 503;
 if(req?.method!=='POST')return 405;
 const {id,timestamp,signature}=req.headers??{};
 if(typeof id!=='string'||!id.length||id.length>256||/[\s\u0000-\u001f\u007f]/.test(id)||
 typeof timestamp!=='string'||!/^\d{10}$/.test(timestamp)||typeof signature!=='string'||!signature.length||signature.length>2048)return 400;
 if(!(req.raw instanceof Uint8Array))return 400;
 if(req.raw.length>65536)return 413;
 const raw=Uint8Array.from(req.raw);
 let event;
 try{
  // Trusted verifier must authenticate exact bytes with a pinned SDK, timestamp and secret.
  event=await ports.verify({raw:Uint8Array.from(raw),headers:{id,timestamp,signature}});
  if(!event||typeof event.type!=='string')return 400;
 }catch{return 400}
 if(!types.includes(event.type))return 204;
 try{
  const providerId=event.data?.email_id;
  if(typeof providerId!=='string'||!providerId.length||providerId.length>256)return 400;
  const job=await ports.findBinding(providerId);
  if(!job)return 503;
  const mapped=ports.map(id,event,job);
  if(!mapped)return 400;
  const hash=await ports.sha256(raw);
  if(!/^[a-f0-9]{64}$/.test(hash))return 503;
  const result=await ports.record({eventId:id,providerId:mapped.providerId,recipient:job.recipient,outcome:mapped.outcome,occurredAt:mapped.occurredAt,bodySha256:hash});
  return ['recorded','replay'].includes(result)?204:result==='denied'?400:503;
 }catch{return 503}
}
