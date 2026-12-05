import type {SupabaseClient} from '@supabase/supabase-js'
import type {MPInfo,MPJob,MPStatus} from '../../server/multipunto/protocol'
import {documentFence,invalidateDocuments} from '../auth/documentAccess'
export type MPRecord={version:1;workshopId:string;orderId:string;documentId:string|null;jobId:string|null;revision:number;documentDate:string;snapshotId:string;snapshotHash:string;sourceHash:string;historyDigest:string;historyCount:number;policyId:string;policyHash:string;capturedAt:string;items:{id:string;name:string;state:string;note:string;resolution:string|null}[];additional:{category:string;note:string|null;resolution:string|null}[]}
export type MultipuntoPort={protocol?:2|3;record?:(orderId:string,identity:{documentId:string}|{jobId:string},current?:()=>boolean)=>Promise<MPRecord>;call:<T>(action:string,args:Record<string,unknown>,current?:()=>boolean)=>Promise<T>;info:(orderId:string,current?:()=>boolean)=>Promise<MPInfo>;read:(orderId:string,identity:{documentId:string}|{jobId:string},current?:()=>boolean)=>Promise<Uint8Array>}
/** No PDF cache. Every new action goes through current JWT and server authority. */
export function multipuntoRepository(client:SupabaseClient,workshopId:string,valid:()=>void,protocol:2|3=2,readBuffer=(blob:Blob)=>blob.arrayBuffer()):MultipuntoPort{
 async function call<T>(action:string,args:Record<string,unknown>,current?:()=>boolean):Promise<T>{
  const fence=documentFence();const check=()=>{if(current&&!current())throw Error('MP_CONTEXT_CHANGED');valid();fence.assert()};check()
  const r=await client.functions.invoke(protocol===3?'bt-multipunto-documents-v3':'bt-multipunto-documents',{body:{...args,version:protocol,action,workshopId}})
  check()
  if(r.error){let code='MP_SERVICE_UNAVAILABLE';try{code=(await (r.error.context as Response).clone().json()).error??code}catch{ /* no bytes fallback */ }
   check();if(/SESSION|DENIED|PLAN_REQUIRED|GATE_CLOSED/.test(code))invalidateDocuments()
   throw new Error(code)
  }
  return r.data as T
 }
 async function read(orderId:string,identity:{documentId:string}|{jobId:string},current?:()=>boolean){
  const fence=documentFence()
  const document=await call<Blob>('read',{orderId,...identity},current)
  if(!(document instanceof Blob))throw Error('MP_INTEGRITY_ERROR')
  const bytes=new Uint8Array(await readBuffer(document))
  if(current&&!current())throw Error('MP_CONTEXT_CHANGED')
  valid()
  fence.assert()
  if(![...'%PDF-'].every((char,index)=>bytes[index]===char.charCodeAt(0)))throw Error('MP_INTEGRITY_ERROR')
  return bytes
 }
 return {protocol,...(protocol===3?{record:async(orderId:string,identity:{documentId:string}|{jobId:string},current?:()=>boolean)=>{const r=await call<MPRecord>('record',{orderId,...identity},current);if(r?.version!==1||r.workshopId!==workshopId||r.orderId!==orderId||!Array.isArray(r.items)||r.items.length!==34||!Array.isArray(r.additional)||!/^[a-f0-9]{64}$/.test(r.snapshotHash))throw Error('MP_INTEGRITY_ERROR');return r}}:{}),call,info:(orderId,current)=>call('info',{orderId},current),read}
}
export type {MPInfo,MPJob,MPStatus}

export const compactMultipuntoRepository=(client:SupabaseClient,workshopId:string,valid:()=>void)=>multipuntoRepository(client,workshopId,valid,3)
