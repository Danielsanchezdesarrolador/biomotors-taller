import type {AuthController} from '../../auth/controller'
import {uuid} from '../client'
export type Logo={version:'BT-BRANDING-1';workshopId:string;id:string;revision:number;path:string;sha256:string;size:number;width:number;height:number}
export type BrandingStatus={enabled:boolean;revision:number;logo:Logo|null}
export function brandingRepository(controller:AuthController){
 const before=controller.getSnapshot(),wid=before.context?.workshop.id
 function valid(){if(!wid||controller.getSnapshot()!==before)throw Error('SESSION_CHANGED')}
 async function call(query:Record<string,string>,body?:Blob){valid();const client=await controller.directoryClient();valid();if(!client)throw Error('SESSION_CHANGED')
 const result=await client.functions.invoke('bt-workshop-branding?'+new URLSearchParams({workshopId:wid!,...query}),{method:body?'PUT':'GET',...(body?{body,headers:{'Content-Type':'image/png'}}:{})});valid()
 if(result.error){let code='BR_UNAVAILABLE';try{const response=(result.error as {context?:Response}).context;if(response instanceof Response)code=(await response.json()).code||code}catch{/* No response body is trusted as presentation copy. */}valid();throw Error(code)}return result.data as unknown}
 function logo(v:unknown):Logo{const r=v as Logo;if(r?.version!=='BT-BRANDING-1'||r.workshopId!==wid||!uuid.test(r.id)||r.path!==wid+'/logos/'+r.id+'.png'||!/^[a-f0-9]{64}$/.test(r.sha256)||!Number.isSafeInteger(r.revision)||r.revision<1||!Number.isInteger(r.size)||r.size<1||r.size>2097152)throw Error('BR_INTEGRITY');return r}
 return {async status(){const s=await call({}) as BrandingStatus;if(typeof s?.enabled!=='boolean'||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error('BR_INTEGRITY');if(s.logo)logo(s.logo);return s},
 async save(blob:Blob,rid:string,revision:number){return logo(await call({requestId:rid,expectedRevision:String(revision)},blob))},
 async read(ref:Logo){logo(ref);const blob=await call({logoId:ref.id});if(!(blob instanceof Blob)||blob.size!==ref.size||!['image/png','application/octet-stream'].includes(blob.type))throw Error('BR_INTEGRITY');const bytes=await blob.arrayBuffer();valid();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');valid();if(hash!==ref.sha256)throw Error('BR_INTEGRITY');return new Blob([bytes],{type:'image/png'})}}
}
