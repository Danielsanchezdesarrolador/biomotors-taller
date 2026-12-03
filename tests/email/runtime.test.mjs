import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { test } from 'node:test'
import { createHmac } from 'node:crypto'
const { PDFDocument } = await import(globalThis.Deno ? 'npm:pdf-lib@1.17.1' : 'pdf-lib')
import { documentIdentity } from '../../supabase/functions/_shared/bt-email/archive.mjs'
import { prepare, sendPrepared, sha256, webhook } from '../../supabase/functions/_shared/bt-email/runtime.mjs'

const { Webhook } = await import(globalThis.Deno ? 'npm:standardwebhooks@1.0.0' : 'standardwebhooks')
const id = n => '00000000-0000-4000-8000-' + String(n).padStart(12,'0')
const recipient = 'sintetico@example.com'
const scope = { workshopId:id(1), revisionId:id(2), quoteId:id(3), orderId:id(4), vehicleId:id(5), customerId:id(6), revision:1 }
const sender = 'ByteTorque <pruebas@example.com>'
const secret = Buffer.from('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ','ascii')

function signed(raw, messageId='msg_fixture_01', at=Math.floor(Date.now()/1000)) {
 const signature=createHmac('sha256',secret).update(`${messageId}.${at}.`).update(raw).digest('base64')
 return { 'svix-id':messageId, 'svix-timestamp':String(at), 'svix-signature':'v1,'+signature }
}
function req(raw,headers) { return new Request('http://127.0.0.1/events',{method:'POST',body:raw,headers}) }
function verifier() {
 const sdk=new Webhook('whsec_'+secret.toString('base64'))
 return ({raw,headers})=>sdk.verify(Buffer.from(raw),{
  'webhook-id':headers.id,'webhook-timestamp':headers.timestamp,'webhook-signature':headers.signature,
 })
}
const event=(type='email.sent',to=recipient)=>JSON.stringify({
 type, created_at:'2026-11-30T12:00:00Z', data:{email_id:'mail-fixture-1',to:[to],subject:'Recepción sintética'},
})
const binding={providerId:'mail-fixture-1',jobId:id(10),workshopId:id(1),recipient,wireHash:'a'.repeat(64),fenced:true}

test('authentic SDK verifies exact bytes before any lookup and rejects clock skew',async()=>{
 const stored=[]
 const handler=webhook({enabled:true,verify:verifier(),findBinding:async()=>binding,
  record:async value=>{stored.push(value);return 'recorded'}})
 const raw=event()
 assert.equal((await handler(req(raw,signed(raw)))).status,204)
 assert.equal(stored[0].bodySha256,sha256(raw))
 assert.equal(stored[0].outcome,'accepted')
 assert.equal((await handler(req(raw+' ',signed(raw)))).status,400)
 assert.equal((await handler(req(raw,signed(raw,'expired',Math.floor(Date.now()/1000)-310)))).status,400)
 assert.equal((await handler(req(raw,{}))).status,400)
 assert.equal(stored.length,1)
})
test('does not discard a valid provider retry before acknowledgement, and refuses different recipient',async()=>{
 let job
 const handler=webhook({enabled:true,verify:verifier(),findBinding:async()=>job,record:async()=> 'replay'})
 const raw=event('email.delivered')
 assert.equal((await handler(req(raw,signed(raw)))).status,503)
 job=binding
 assert.equal((await handler(req(raw,signed(raw)))).status,204)
 const other=event('email.delivered','other@example.com')
 assert.equal((await handler(req(other,signed(other)))).status,400)
 const huge='x'.repeat(65537)
 assert.equal((await handler(req(huge,signed(huge)))).status,413)
 assert.equal((await webhook({enabled:false})(req(raw,signed(raw)))).status,503)
})

const pdf = await PDFDocument.create()
pdf.addPage()
const original = await pdf.save({useObjectStreams:false})
const docs = [
 {kind:'quote',path:`${id(1)}/quotes/${id(3)}/r1/${sha256(original)}.pdf`,bucket:'cp05-quote-documents',fileName:'cotizacion.pdf'},
 {kind:'report',path:`${id(1)}/closings/${id(4)}/${id(2)}/${id(9)}/report/${sha256(original)}.pdf`,bucket:'bt-closing-documents',fileName:'informe.pdf'},
 {kind:'handover',path:`${id(1)}/closings/${id(4)}/${id(2)}/${id(9)}/handover/${sha256(original)}.pdf`,bucket:'bt-closing-documents',fileName:'constancia.pdf'},
].map(doc=>({...doc,byteLength:original.length,sha256:sha256(original),contentType:'application/pdf'}))
const set={...scope,complete:true,documents:docs,issuedAt:'2026-11-30T12:00:00Z'}

for (const doc of docs) {
 test(`original ${doc.kind} exact in Resend envelope`,async()=>{
  const ref={...scope,kind:doc.kind,documentId:documentIdentity(set,doc),proofId:id(8),subjectId:scope.customerId,noticeVersion:'fixture-v1'}
  const view={...ref,set,recipient,bytes:original,current:true,verifiedRecipient:true,approved:true,workshopName:'Taller sintético',customerName:'Persona sintética'}
  const prepared=await prepare(ref,async()=>view,sender)
  assert.equal(prepared.envelope.sourceHash,sha256(original))
  assert.deepEqual(Buffer.from(JSON.parse(prepared.wire).attachments[0].content,'base64'),Buffer.from(original))
  const copy = original.slice(); copy[15] ^= 1
  await assert.rejects(prepare(ref,async()=>({...view,bytes:copy}),sender))
  const job={id:id(10),leaseId:id(11),wireHash:prepared.envelope.wireHash}
  const calls=[]
  const ports={enabled:true,apiKey:'synthetic-fixture',fence:async()=>{calls.push('fence');return true},
   bindAck:async()=>{calls.push('ack');return true},
   request:async(url,options)=>{
    assert.equal(url,'https://api.resend.com/emails')
    assert.equal(options.redirect,'error')
    assert.equal(options.headers['Idempotency-Key'],prepared.key)
    assert.equal(sha256(options.body),job.wireHash)
    calls.push('provider')
    return new Response('{"id":"mail-fixture-1"}',{status:200})
   }}
  assert.equal(await sendPrepared(ports,job,prepared),'accepted')
  assert.deepEqual(calls,['fence','provider','ack'])
  assert.equal(await sendPrepared({...ports,request:async()=>{throw Error('timeout')}},job,prepared),'unknown')
  assert.equal(await sendPrepared({...ports,fence:async()=>false,request:async()=>assert.fail('unauthorized network')},job,prepared),'denied')
 })
}

test('registration requires committed authorized receipt and never attaches a PDF',async()=>{
 const ref={workshopId:id(1),revisionId:id(2),documentId:id(2),subjectId:id(2),proofId:id(7),kind:'registration',noticeVersion:'fixture-v1'}
 const receipt={...ref,current:true,approved:true,verifiedRecipient:true,recipient,workshopName:'Taller sintético',durableReceipt:true,consent:true}
 assert.equal(Object.hasOwn(JSON.parse((await prepare(ref,async()=>receipt,sender)).wire),'attachments'),false)
 await assert.rejects(prepare(ref,async()=>({...receipt,consent:false}),sender),/EMAIL_RECEIPT_DENIED/)
 await assert.rejects(prepare(ref,async()=>({...receipt,verifiedRecipient:false}),sender),/EMAIL_SOURCE_DENIED/)
})

test('loopback HTTP preserves signed bytes including accents and denies altered bytes',async()=>{
 const { createServer } = await import('node:http')
 const handler=webhook({enabled:true,verify:verifier(),findBinding:async()=>binding,record:async()=> 'recorded'})
 const server=createServer(async (incoming,outgoing)=>{
  try {
   const chunks=[]
   for await (const chunk of incoming) chunks.push(chunk)
   const response=await handler(req(Buffer.concat(chunks),incoming.headers))
   outgoing.writeHead(response.status,Object.fromEntries(response.headers))
   outgoing.end()
  } catch { outgoing.writeHead(500).end() }
 })
 try {
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
  const address='http://127.0.0.1:'+server.address().port
  const body=event('email.delivered')
  const headers=signed(body)
  const first=await fetch(address,{method:'POST',headers,body})
  assert.equal(first.status,204)
  assert.equal(first.headers.get('cache-control'),'no-store')
  assert.equal((await fetch(address,{method:'POST',headers,body:body.replace('Recepción','Recepcion')})).status,400)
 } finally { await new Promise(resolve=>server.close(resolve)) }
})
