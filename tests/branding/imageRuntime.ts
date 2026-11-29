import {readFile,writeFile,mkdir} from 'node:fs/promises'
import jpeg from 'jpeg-js'
import {normalizeLogo} from '../../server/branding/image'
const out=process.argv[2];await mkdir(out,{recursive:true})
const inputs=[['png',new Uint8Array(await readFile(out+'/../logo-input.png')),'image/png'],['jpeg',new Uint8Array(jpeg.encode({width:2,height:1,data:new Uint8Array([0,90,255,255,255,255,255,255])},90).data),'image/jpeg']] as const
const results=[];for(const [kind,bytes,type]of inputs){const r=await normalizeLogo(bytes,type);await writeFile(out+'/'+kind+'.png',r.bytes);results.push({kind,width:r.width,height:r.height,sha256:r.hash})}await writeFile(out+'/image-runtime.json',JSON.stringify(results,null,2)+'\n')
