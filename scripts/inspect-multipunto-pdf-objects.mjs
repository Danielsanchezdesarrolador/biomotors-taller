/** Inspect real PDFs without loading/updating metadata or writing modified originals. */
import {PDFDocument} from 'pdf-lib'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {inflateSync} from 'node:zlib'
const hash=b=>createHash('sha256').update(b).digest('hex')
for(const path of process.argv.slice(2)){
 const bytes=await readFile(path),doc=await PDFDocument.load(bytes,{updateMetadata:false}),objects=[]
 for(const [ref,obj]of doc.context.enumerateIndirectObjects()){
  const buffer=new Uint8Array(obj.sizeInBytes());obj.copyBytesInto(buffer,0)
  const item={ref:String(ref),type:obj.constructor.name,size:buffer.length,sha256:hash(buffer)}
  if(obj.contents){try{const plain=inflateSync(obj.contents);item.inflatedSHA256=hash(plain);item.inflatedBytes=plain.length;if(plain.length<30000)item.inflatedText=plain.toString('latin1')}catch{item.compression='not flate'}}else item.text=String(obj)
  objects.push(item)
 }
 await writeFile(path.replace(/\.pdf$/,'.objects.json'),JSON.stringify({sha256:hash(bytes),metadata:{title:doc.getTitle(),created:doc.getCreationDate(),modified:doc.getModificationDate(),pages:doc.getPages().map(p=>p.getSize())},objects},null,2)+'\n')
}
