import { multipuntoRepository } from '../../../src/multipunto/repository'
import type { SupabaseClient } from '@supabase/supabase-js'
import { UUID } from '../../../src/clientes/cp03PilotContracts'
import type { MPDocument } from '../../../server/multipunto/protocol'

const maxPdfBytes=20_000_000

// React Native's Blob may provide FileReader without Blob.arrayBuffer.
async function readNativePdf(blob:Blob){
 if(blob.size<12||blob.size>maxPdfBytes)throw Error('PDF_INTEGRITY')
 if(typeof blob.arrayBuffer==='function')return blob.arrayBuffer()
 try{
  return await new Promise<ArrayBuffer>((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>{
    if(reader.result instanceof ArrayBuffer)resolve(reader.result)
    else reject(Error('PDF_INTEGRITY'))
   }
   reader.onerror=reader.onabort=()=>reject(Error('PDF_INTEGRITY'))
   reader.readAsArrayBuffer(blob)
  })
 }finally{
  const nativeBlob=blob as Blob&{close?:()=>void}
  nativeBlob.close?.()
 }
}

export function originals(client:SupabaseClient,workshopId:string,orderId:string,assertCurrent:()=>void,
 authorize:()=>Promise<void>,hash:(b:Uint8Array)=>Promise<string>){
 const repository=multipuntoRepository(client,workshopId,assertCurrent,2,readNativePdf)
 async function list(){
  await authorize();assertCurrent()
  const info=await repository.info(orderId)
  if(info?.version!==2||info.workshopId!==workshopId||info.orderId!==orderId||
   !Array.isArray(info.originals)||info.originals.some(d=>!UUID.test(d.id)||d.workshop_id!==workshopId||d.order_id!==orderId||
   !Number.isSafeInteger(d.revision)||d.revision<1||!/^[a-f0-9]{64}$/.test(d.pdf_hash)||d.byte_length<12||d.byte_length>maxPdfBytes))
   throw Error('PDF_SCOPE')
  return info.originals
 }
 return {list,read:async(doc:MPDocument)=>{
  const current=await list()
  const match=current.find(d=>d.id===doc.id&&d.revision===doc.revision&&d.pdf_hash===doc.pdf_hash&&d.byte_length===doc.byte_length)
  if(!match)throw Error('PDF_SCOPE')
  const bytes=await repository.read(orderId,{documentId:match.id})
  if(bytes.byteLength!==match.byte_length||await hash(bytes)!==match.pdf_hash)throw Error('PDF_INTEGRITY')
  await authorize();assertCurrent()
  return bytes
 }}
}
