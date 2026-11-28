/** Native Deno only; strict byte identity, diagnostics persist before any failure. */
import {PDFDocument} from 'npm:pdf-lib@1.17.1'
const [entry,out]=Deno.args
if(!entry||!out)throw Error('ISOLATED_TEST_ARGUMENTS_REQUIRED')
const {renderMultipunto}=await import(new URL('file://'+entry).href)
const work=JSON.parse(await Deno.readTextFile(out+'/worker.json'))
const assets={font:await Deno.readFile('public/cp05/DejaVuSans.ttf'),light:await Deno.readFile('apps/android/assets/brand/logo-horizontal.png'),dark:await Deno.readFile('apps/android/assets/brand/logo-horizontal-dark.png')}
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')
Deno.test('pinned renderer: Node = Deno first = Deno second for draft/final, A4 and deterministic',async()=>{
 const results=[]
 for(const kind of ['draft','final']){
  const input={...work,job:{...work.job,kind}},a=await renderMultipunto(input,assets),b=await renderMultipunto(input,assets),node=await Deno.readFile(out+'/node-'+kind+'-1.pdf')
  await Deno.writeFile(out+'/deno-'+kind+'-1.pdf',a);await Deno.writeFile(out+'/deno-'+kind+'-2.pdf',b)
  const pdf=await PDFDocument.load(a,{updateMetadata:false})
  results.push({kind,nodeSHA256:await hash(node),denoFirstSHA256:await hash(a),denoSecondSHA256:await hash(b),nodeBytes:node.length,denoFirstBytes:a.length,denoSecondBytes:b.length,pages:pdf.getPages().map(p=>p.getSize())})
 }
 const date=new Date(work.job.created_at)
 const report={runtime:Deno.version,locale:{date:date.toLocaleDateString('es-CL',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}),datetime:date.toLocaleString('es-CL',{timeZone:'America/Santiago'}),number:(120000).toLocaleString('es-CL')},results}
 await Deno.writeTextFile(out+'/deno-identity.json',JSON.stringify(report,null,2)+'\n')
 for(const r of results){
  console.log('NATIVE_RENDERER_HASHES',JSON.stringify(r))
  if(r.nodeSHA256!==r.denoFirstSHA256||r.denoFirstSHA256!==r.denoSecondSHA256)throw Error('NATIVE_RENDERER_IDENTITY_MISMATCH')
  for(const p of r.pages)if(p.width!==595.28||p.height!==841.89)throw Error('NOT_A4')
 }
})
Deno.test('untrusted renderer and mismatched assets fail closed',async()=>{
 for(const [w,a]of [[{...work,snapshot:{...work.snapshot,policy:{...work.snapshot.policy,renderer:'untrusted'}}},assets],[work,{...assets,font:new Uint8Array([1])}]]){
  let denied=false;try{await renderMultipunto(w,a)}catch(e){denied=/MP_POLICY_MISMATCH|MP_ASSET_MISMATCH/.test(String(e))}if(!denied)throw Error('DENIAL_REQUIRED')
 }
})
