import {PDFDocument,rgb} from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import type {LogoRef} from './handler'
import {digest,need} from './image'
export const BRANDED_DOCUMENT_RENDERER='BT-BRANDED-DOCUMENT-1'
export type BrandingCapture={contract:typeof BRANDED_DOCUMENT_RENDERER;workshopId:string;family:'quote'|'multipunto'|'execution'|'delivery';operationId:string;profile:{name:string;email:string;phone:string;address:string};logo:LogoRef|null}
export type BrandingWork={policy:string;workshopId:string;family:BrandingCapture['family'];operationId:string;canonical:string;captureHash:string;createdAt:string;sourceHash:string;fontHash:string;mode:'draft'|'final'}
/** Internal renderer port only, AFTER the existing document job authorizes rendering.
 * Not an HTTP handler. New policy captures this envelope before credit/snapshot hashing.
 * Legacy policy is never reserialized. Branding adds an A4 identity annex, not a layout redesign.
 */
export async function renderBrandedDocument(base:Uint8Array,work:BrandingWork,fontBytes:Uint8Array,readLogo:(ref:LogoRef)=>Promise<Uint8Array>){
 if(work.policy!==BRANDED_DOCUMENT_RENDERER)return base
 need(await digest(base)===work.sourceHash&&await digest(fontBytes)===work.fontHash&&await digest(new TextEncoder().encode(work.canonical))===work.captureHash,'BR_DOCUMENT_INTEGRITY',409)
 const c=JSON.parse(work.canonical) as BrandingCapture
 need(c.contract===BRANDED_DOCUMENT_RENDERER&&c.workshopId===work.workshopId&&c.family===work.family&&c.operationId===work.operationId&&['quote','multipunto','execution','delivery'].includes(c.family),'BR_DOCUMENT_SCOPE',403)
 need(c.profile&&Object.keys(c.profile).sort().join(',')==='address,email,name,phone'&&Object.entries(c.profile).every(([k,v])=>typeof v==='string'&&Array.from(v).length<=({name:120,email:254,phone:30,address:240} as Record<string,number>)[k]),'BR_DOCUMENT_PROFILE')
 const date=new Date(work.createdAt);need(Number.isFinite(date.valueOf())&&['draft','final'].includes(work.mode),'BR_DOCUMENT_JOB')
 const doc=await PDFDocument.load(base,{updateMetadata:false});doc.registerFontkit(fontkit)
 const font=await doc.embedFont(fontBytes,{subset:false}),page=doc.addPage([595.28,841.89]),blue=rgb(.016,.412,.965),navy=rgb(.034,.099,.222)
 page.drawRectangle({x:0,y:760,width:595.28,height:82,color:navy})
 page.drawText('ByteTorque',{x:32,y:793,size:22,font,color:rgb(1,1,1)});page.drawText('Identidad comercial del taller',{x:32,y:775,size:11,font,color:rgb(1,1,1)})
 if(c.logo){const l=c.logo;need(l.version==='BT-BRANDING-1'&&l.workshopId===c.workshopId&&l.path===c.workshopId+'/logos/'+l.id+'.png'&&l.size>0&&l.size<=2097152,'BR_DOCUMENT_SCOPE',403);const bytes=await readLogo(l);need(bytes.length===l.size&&await digest(bytes)===l.sha256,'BR_DOCUMENT_LOGO_INTEGRITY',409);const logo=await doc.embedPng(bytes);need(logo.width===l.width&&logo.height===l.height,'BR_DOCUMENT_LOGO_INTEGRITY',409);const fit=logo.scaleToFit(180,100);page.drawImage(logo,{x:32,y:630,width:fit.width,height:fit.height})}
 let y=590;const charset=new Set(font.getCharacterSet())
 function text(value:string){let line='';for(const ch of value.replace(/[\r\n\t]+/g,' ')){need(charset.has(ch.codePointAt(0)!),'BR_DOCUMENT_CHARACTER');if(font.widthOfTextAtSize(line+ch,11)>525){page.drawText(line,{x:32,y,size:11,font,color:navy});y-=17;line=''}line+=ch}page.drawText(line,{x:32,y,size:11,font,color:navy});y-=28}
 for(const v of [c.profile.name,c.profile.address,c.profile.email,c.profile.phone])text(v)
 page.drawLine({start:{x:32,y:y-8},end:{x:563,y:y-8},color:blue,thickness:1});y-=35
 text(work.mode==='draft'?'BORRADOR · Identidad capturada para esta operación':'Identidad capturada para este documento emitido')
 text('Documento: '+({quote:'Cotización',multipunto:'Inspección multipunto',execution:'Informe de ejecución',delivery:'Constancia de entrega'}[c.family]));text('Referencia: '+c.operationId);text('Contrato: '+BRANDED_DOCUMENT_RENDERER)
 if(c.logo)text('Logo SHA-256: '+c.logo.sha256)
 doc.setCreationDate(date);doc.setModificationDate(date);doc.setCreator('ByteTorque');doc.setProducer('ByteTorque · '+BRANDED_DOCUMENT_RENDERER)
 return doc.save({useObjectStreams:false})
}
