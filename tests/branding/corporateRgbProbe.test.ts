/** Diagnostic counterfactual only; never an acceptance reference or product asset. */
import {PDFDocument,rgb} from 'pdf-lib'
import UPNG from '../../server/branding/pngCodec'
import {writeFile} from 'node:fs/promises'
const out=process.argv[2]
for(const mode of ['none','opaque','alpha']){
 const pdf=await PDFDocument.create();pdf.setCreationDate(new Date('2026-11-29T00:00:00Z'));pdf.setModificationDate(new Date('2026-11-29T00:00:00Z'))
 const page=pdf.addPage([595.28,841.89]);if(mode!=='none'){const pixels=new Uint8Array([0,80,210,255,0,80,210,mode==='alpha'?128:255]);const image=await pdf.embedPng(new Uint8Array(UPNG.encode([pixels.buffer],2,1,0)));page.drawImage(image,{x:10,y:810,width:20,height:10})}
 for(let i=0;i<6;i++)page.drawRectangle({x:29,y:600-i*50,width:537,height:35,color:rgb(.94-i*.01,.97-i*.01,1-i*.01),borderColor:rgb(.65,.74,.88),borderWidth:.55})
 await writeFile(out+'/probe-'+mode+'.pdf',await pdf.save())
}
