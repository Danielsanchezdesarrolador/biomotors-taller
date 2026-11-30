import type {SupabaseClient} from '@supabase/supabase-js'
import {multipuntoHandler,type MPDependencies} from '../handler'
import {uuid} from '../protocol'
/** Additive endpoint V3. V2 and every commercial/security RPC retain their contracts. */
export function compactHandler(deps:MPDependencies){
 const renamed:Record<string,string>={bt_mp_info:'bt_mp_compact_info',bt_mp_prepare:'bt_mp_compact_prepare',bt_mp_renew:'bt_mp_compact_renew'}
 const mapped=(token:string)=>{const client=deps.user(token);return {auth:client.auth,rpc:(name:string,args:Record<string,unknown>)=>client.rpc(renamed[name]??name,args)} as unknown as SupabaseClient}
 const base=multipuntoHandler({...deps,user:mapped})
 return async(req:Request)=>{
  if(req.method!=='POST')return base(req)
  const headers={'Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':deps.origin}
  if(req.headers.get('origin')&&req.headers.get('origin')!==deps.origin)return Response.json({error:'MP_ORIGIN_DENIED'},{status:403,headers})
  if(!deps.readEnabled)return Response.json({error:'MP_DISABLED'},{status:503,headers})
  try{
   if(!req.headers.get('content-type')?.startsWith('application/json'))throw Error('MP_INVALID_REQUEST')
   const reader=req.body?.getReader();if(!reader)throw Error('MP_INVALID_REQUEST');let size=0,text='';const decoder=new TextDecoder('utf-8',{fatal:true})
   for(;;){const n=await reader.read();if(n.done)break;size+=n.value.length;if(size>8192){await reader.cancel();return Response.json({error:'MP_REQUEST_TOO_LARGE'},{status:413,headers})}text+=decoder.decode(n.value,{stream:true})}text+=decoder.decode()
   const b=JSON.parse(text);if(!b||typeof b!=='object'||Array.isArray(b)||b.version!==3)throw Error('MP_INVALID_REQUEST')
   if(b.action==='record'){
    if(Object.keys(b).some(k=>!['version','action','workshopId','orderId','documentId','jobId'].includes(k))||(b.documentId===undefined)===(b.jobId===undefined))throw Error('MP_INVALID_REQUEST')
    const token=req.headers.get('authorization');if(!token?.match(/^Bearer \S+$/))return Response.json({error:'MP_SESSION_INVALID'},{status:401,headers})
    const user=deps.user(token),identity=await user.auth.getUser();if(identity.error||!identity.data.user?.email_confirmed_at)return Response.json({error:'MP_SESSION_INVALID'},{status:401,headers})
    const r=await user.rpc('bt_mp_record',{p_workshop_id:uuid(b.workshopId),p_order_id:uuid(b.orderId),p_document_id:b.documentId===undefined?null:uuid(b.documentId),p_job_id:b.jobId===undefined?null:uuid(b.jobId)})
    if(r.error){const code=/MP_[A-Z_]+/.exec(r.error.message)?.[0]??'MP_PERMISSION_DENIED';return Response.json({error:code},{status:code==='MP_READ_RATE_LIMIT'?429:code.includes('SESSION')?401:403,headers})}
    return Response.json(r.data,{headers})
   }
   return base(new Request(req.url,{method:'POST',headers:req.headers,body:JSON.stringify({...b,version:2})}))
  }catch{return Response.json({error:'MP_INVALID_REQUEST'},{status:400,headers})}
 }
}
