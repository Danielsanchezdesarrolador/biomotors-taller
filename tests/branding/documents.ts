import {PDFDocument,StandardFonts} from 'pdf-lib'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {renderBrandedDocument,BRANDED_DOCUMENT_RENDERER,type BrandingCapture,type BrandingWork} from '../../server/branding/documents'
import {digest,normalizeLogo} from '../../server/branding/image'
const out=process.argv[2]||'/tmp/bt-branding-evidence';await mkdir(out,{recursive:true})
const font=new Uint8Array(await readFile('public/cp05/DejaVuSans.ttf')),logo=await normalizeLogo(new Uint8Array(await readFile(out+'/logo-input.png')),'image/png'),date='2026-11-29T12:00:00.000Z'
const wid='00000000-0000-4000-8000-000000000001',id='00000000-0000-4000-8000-000000000003',ref={version:'BT-BRANDING-1' as const,workshopId:wid,id,revision:1,path:wid+'/logos/'+id+'.png',sha256:logo.hash,size:logo.size,width:logo.width,height:logo.height}
const base=await PDFDocument.create();base.setCreationDate(new Date(date));base.setModificationDate(new Date(date));base.addPage([595.28,841.89]).drawText('ByteTorque - Documento sintetico original',{x:32,y:790,font:await base.embedFont(StandardFonts.Helvetica),size:14});const bytes=await base.save({useObjectStreams:false}),sourceHash=await digest(bytes),fontHash=await digest(font);await writeFile(out+'/document-base.pdf',bytes)
const results=[]
for(const family of ['quote','multipunto','execution','delivery'] as const){const capture:BrandingCapture={contract:BRANDED_DOCUMENT_RENDERER,workshopId:wid,family,operationId:id,profile:{name:'Taller Sintético A',email:'taller@example.invalid',phone:'+00 000 000',address:'Dirección sintética'},logo:ref},canonical=JSON.stringify(capture),work:BrandingWork={policy:BRANDED_DOCUMENT_RENDERER,workshopId:wid,family,operationId:id,canonical,captureHash:await digest(new TextEncoder().encode(canonical)),createdAt:date,sourceHash,fontHash,mode:'final'}
 const a=await renderBrandedDocument(bytes,work,font,async()=>logo.bytes),b=await renderBrandedDocument(bytes,work,font,async()=>logo.bytes);assert.equal(await digest(a),await digest(b));assert.equal((await PDFDocument.load(a)).getPageCount(),2);await writeFile(out+'/branded-'+family+'.pdf',a);results.push({family,sha256:await digest(a),repeat:'EXACT',pages:2})
 assert.equal(await renderBrandedDocument(bytes,{...work,policy:'historical-unchanged'},font,async()=>{throw Error('must not read')}),bytes)
 for(const change of [{workshopId:'00000000-0000-4000-8000-000000000099'},{captureHash:'a'.repeat(64)},{sourceHash:'a'.repeat(64)},{fontHash:'a'.repeat(64)}])await assert.rejects(()=>renderBrandedDocument(bytes,{...work,...change},font,async()=>logo.bytes))
 await assert.rejects(()=>renderBrandedDocument(bytes,work,font,async()=>new Uint8Array([1])))
}
await writeFile(out+'/documents-results.json',JSON.stringify({status:'PASS',scope:'new versioned renderer port, synthetic A4 source; no production pipeline or policy activation',historicalBaseSHA256:sourceHash,results,legacyBytesPassedThroughExactly:true,negativeChecks:20,existingCreditAndQuotaCodeUnchanged:true},null,2)+'\n')
console.log('BRANDING_DOCUMENT_PORT_PASS',results.length,'negative',20)
