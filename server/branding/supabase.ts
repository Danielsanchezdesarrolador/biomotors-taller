import type {SupabaseClient} from '@supabase/supabase-js'
import {BrandingError,need} from './image'
import type {BrandingPorts,LogoRef} from './handler'
export function brandingPorts(user:(authorization:string)=>SupabaseClient,trusted:SupabaseClient):BrandingPorts{
 async function rpc<T>(client:SupabaseClient,name:string,args:Record<string,unknown>):Promise<T>{const r=await client.rpc(name,args);if(r.error){const code=/BR_[A-Z_]+/.exec(r.error.message)?.[0]||'BR_PERMISSION';throw new BrandingError(code,r.error.code==='42501'?403:code==='BR_DISABLED'?503:409)}return r.data as T}
 const ref=(v:LogoRef,wid:string)=>{need(v?.version==='BT-BRANDING-1'&&v.workshopId===wid&&v.path===wid+'/logos/'+v.id+'.png'&&/^[a-f0-9]{64}$/.test(v.sha256)&&v.size>0&&v.size<=2097152,'BR_INTEGRITY',409);return v}
 return {
 async status(a,w){const r=await rpc<{enabled:boolean;canManage:boolean;revision:number;logo:LogoRef|null}>(user(a),'bt_branding_status',{p_workshop_id:w});need(typeof r.enabled==='boolean'&&Number.isSafeInteger(r.revision)&&r.revision>=0,'BR_INTEGRITY',409);if(r.logo)ref(r.logo,w);return r},
 async reserve(a,w,rid,expected,hash,size,width,height){const authority=await rpc<{actor:string;session:string}>(user(a),'bt_branding_upload_authority',{p_workshop_id:w});return ref(await rpc<LogoRef>(trusted,'bt_branding_reserve_validated',{p_workshop_id:w,p_request_id:rid,p_expected_revision:expected,p_hash:hash,p_size:size,p_width:width,p_height:height,p_actor_id:authority.actor,p_session_id:authority.session}),w)},
 async upload(r,bytes){await rpc(trusted,'bt_branding_begin_upload',{p_workshop_id:r.workshopId,p_logo_id:r.id});const result=await trusted.storage.from('bt-workshop-branding').upload(r.path,bytes,{contentType:'image/png',upsert:false});if(result.error&&!['400','409'].includes(String((result.error as {statusCode?:string}).statusCode)))throw new BrandingError('BR_STORAGE_UNAVAILABLE',503)},
 async read(r){ref(r,r.workshopId);const result=await trusted.storage.from('bt-workshop-branding').download(r.path);need(!result.error&&result.data&&result.data.size===r.size,'BR_INTEGRITY',409);return new Uint8Array(await result.data.arrayBuffer())},
 async attest(r){await rpc(trusted,'bt_branding_attest',{p_workshop_id:r.workshopId,p_logo_id:r.id,p_hash:r.sha256})},
 async commit(a,w,rid){return ref(await rpc<LogoRef>(user(a),'bt_branding_commit',{p_workshop_id:w,p_request_id:rid}),w)},
 async authorizeRead(a,w,id){return ref(await rpc<LogoRef>(user(a),'bt_branding_read',{p_workshop_id:w,p_logo_id:id}),w)}
 }
}
