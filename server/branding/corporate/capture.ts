/** Version-pinned envelope validation. Layout modules have no IO/security imports. */
import type {HeaderCapture,HeaderEnvelope,HeaderLogo} from '../../../src/documents/brandingContracts'
import type {TemplateDescriptor} from '../../../src/documents/architecture/contracts'
import {sha,MPError} from '../../multipunto/protocol'
import policy from './policy.json'
import type {CorporateIdentity} from './chrome'
export const CORPORATE_POLICY='BT-BRANDING-CORPORATE-2'
const canonical=(x:unknown):string=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>JSON.stringify(k)+':'+canonical(v)).join(',')+'}':JSON.stringify(x)
function need(v:unknown,code:string,status=409):asserts v{if(!v)throw new MPError(code,status)}
export function isCorporate(envelope:HeaderEnvelope|undefined){
 if(!envelope)return false
 try{return JSON.parse(envelope.canonical)?.policy?.renderer===CORPORATE_POLICY}catch{throw new MPError('BR_CAPTURE_INTEGRITY',409)}
}
export async function corporateCapture(envelope:HeaderEnvelope,wid:string,family:HeaderCapture['family'],operationId?:string){
 need(envelope&&typeof envelope.canonical==='string'&&envelope.canonical.length<=16000&&await sha(new TextEncoder().encode(envelope.canonical))===envelope.hash,'BR_CAPTURE_INTEGRITY')
 const c=JSON.parse(envelope.canonical) as HeaderCapture
 need(c.contract==='BT-BRANDING-CAPTURE-2'&&c.workshopId===wid&&c.family===family&&(!operationId||c.operationId===operationId),'BR_CAPTURE_SCOPE',403)
 need(canonical(c.policy)===canonical(policy)&&await sha(new TextEncoder().encode(c.policyCanonical))===c.policyHash&&canonical(JSON.parse(c.policyCanonical))===canonical(policy),'BR_CORPORATE_POLICY',503)
 need(c.profile&&Object.keys(c.profile).sort().join(',')==='address,email,name,phone'&&Object.entries(c.profile).every(([k,v])=>typeof v==='string'&&Array.from(v).length<=({name:120,email:254,phone:30,address:240} as Record<string,number>)[k]),'BR_PROFILE_INVALID')
 if(c.logo){const l=c.logo;need(l.version==='BT-BRANDING-1'&&l.workshopId===wid&&/^[a-f0-9-]{36}$/.test(l.id)&&l.path===wid+'/logos/'+l.id+'.png'&&/^[a-f0-9]{64}$/.test(l.sha256)&&Number.isInteger(l.size)&&l.size>=1&&l.size<=2097152&&[l.width,l.height].every(n=>Number.isInteger(n)&&n>=1&&n<=1024),'BR_LOGO_INVALID')}
 return c
}
export function corporateDescriptor(c:HeaderCapture):TemplateDescriptor{
 return {contract:'BT-DOCUMENT-CONTRACT-1',id:CORPORATE_POLICY,version:'CorporatePremium/1',rendererId:CORPORATE_POLICY,policyHash:c.policyHash,sourceFingerprints:Object.fromEntries(Object.entries(policy).filter(([k])=>k.endsWith('Source'))) as Record<string,string>}
}
export async function corporateIdentity(envelope:HeaderEnvelope,wid:string,family:HeaderCapture['family'],load:(ref:HeaderLogo)=>Promise<Uint8Array>,operationId?:string):Promise<CorporateIdentity>{
 const c=await corporateCapture(envelope,wid,family,operationId);corporateDescriptor(c)
 if(!c.logo)return {profile:{...c.profile}}
 const bytes=await load(c.logo);need(bytes.length===c.logo.size&&await sha(bytes)===c.logo.sha256,'BR_LOGO_INTEGRITY')
 // The PNG decoder already attested dimensions at upload; embed size is checked here too.
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 need(bytes.length>=33&&[137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b)&&view.getUint32(16)===c.logo.width&&view.getUint32(20)===c.logo.height,'BR_LOGO_INTEGRITY')
 return {profile:{...c.profile},logo:bytes.slice()}
}
