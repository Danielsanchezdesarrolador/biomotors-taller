/** New immutable header engine; historical renderers and their metadata are untouched. */
import {PDFDocument,rgb} from 'pdf-lib'
import type {SupabaseClient} from '@supabase/supabase-js'
import type {HeaderCapture,HeaderEnvelope,HeaderLogo} from '../../src/documents/brandingContracts'
import {sha as digest} from '../multipunto/protocol'
class HeaderError extends Error{constructor(public code:string,public status=400){super(code)}}
function need(ok:unknown,code:string,status=400):asserts ok{if(!ok)throw new HeaderError(code,status)}
import policy from './headerPolicy.json'
export const HEADER_RENDERER='BT-BRANDING-HEADER-1'
const canonical=(x:unknown):string=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>JSON.stringify(k)+':'+canonical(v)).join(',')+'}':JSON.stringify(x)
export async function headerCapture(value:HeaderEnvelope,wid:string,family:HeaderCapture['family'],operationId?:string):Promise<HeaderCapture>{
 need(value&&typeof value.canonical==='string'&&value.canonical.length<=16000&&await digest(new TextEncoder().encode(value.canonical))===value.hash,'BR_CAPTURE_INTEGRITY',409)
 const c=JSON.parse(value.canonical) as HeaderCapture
 need(c.contract==='BT-BRANDING-CAPTURE-2'&&c.workshopId===wid&&c.family===family&&(!operationId||c.operationId===operationId),'BR_CAPTURE_SCOPE',403)
 need(canonical(c.policy)===canonical(policy)&&await digest(new TextEncoder().encode(c.policyCanonical))===c.policyHash&&canonical(JSON.parse(c.policyCanonical))===canonical(policy),'BR_HEADER_POLICY',503)
 need(c.profile&&Object.keys(c.profile).sort().join(',')==='address,email,name,phone'&&Object.entries(c.profile).every(([k,v])=>typeof v==='string'&&Array.from(v).length<=({name:120,email:254,phone:30,address:240} as Record<string,number>)[k]),'BR_PROFILE_INVALID')
 if(c.logo){const l=c.logo;need(l.version==='BT-BRANDING-1'&&l.workshopId===wid&&/^[a-f0-9-]{36}$/.test(l.id)&&l.path===wid+'/logos/'+l.id+'.png'&&/^[a-f0-9]{64}$/.test(l.sha256)&&Number.isInteger(l.size)&&l.size>=1&&l.size<=2097152&&[l.width,l.height].every(n=>Number.isInteger(n)&&n>=1&&n<=1024),'BR_LOGO_INVALID')}
 return c
}
export async function capturedLogo(client:SupabaseClient,ref:HeaderLogo){
 const r=await client.storage.from('bt-workshop-branding').download(ref.path)
 need(!r.error&&r.data&&r.data.size===ref.size,'BR_ORIGINAL_MISSING',409)
 const bytes=new Uint8Array(await r.data.arrayBuffer());need(await digest(bytes)===ref.sha256,'BR_LOGO_INTEGRITY',409);return bytes
}
export async function renderHeader(base:Uint8Array,envelope:HeaderEnvelope,wid:string,family:HeaderCapture['family'],load:(ref:HeaderLogo)=>Promise<Uint8Array>,operationId?:string){
 const c=await headerCapture(envelope,wid,family,operationId)
 if(!c.logo)return base // No logo means the official layout, without a placeholder or extra page.
 const bytes=await load(c.logo);need(bytes.length===c.logo.size&&await digest(bytes)===c.logo.sha256,'BR_LOGO_INTEGRITY',409)
 const pdf=await PDFDocument.load(base,{updateMetadata:false}),image=await pdf.embedPng(bytes);need(image.width===c.logo.width&&image.height===c.logo.height,'BR_LOGO_INTEGRITY',409)
 const page=pdf.getPage(0),slot=policy.slots[family],fit=image.scaleToFit(slot.width-4,slot.height-4)
 page.drawRectangle({x:slot.x,y:page.getHeight()-slot.top-slot.height,width:slot.width,height:slot.height,color:rgb(1,1,1)})
 page.drawImage(image,{x:slot.x+(slot.width-fit.width)/2,y:page.getHeight()-slot.top-(slot.height+fit.height)/2,width:fit.width,height:fit.height})
 pdf.setProducer('ByteTorque · '+HEADER_RENDERER);pdf.setKeywords([pdf.getKeywords()||'',envelope.hash,c.logo.sha256,HEADER_RENDERER]);return pdf.save({useObjectStreams:false})
}
