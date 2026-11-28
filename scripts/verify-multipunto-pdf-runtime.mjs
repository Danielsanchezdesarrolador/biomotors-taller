/** Same pinned renderer in native Node/Deno. Never substitutes normalized bytes for identity. */
import {build} from 'rolldown'
import {mkdtemp,writeFile,readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {missingRuntime} from './multipunto-runtime.mjs'
const out=process.env.BT_MPF_EVIDENCE||'/tmp/bt-mp-pdf-fix-evidence',dir=await mkdtemp('/tmp/bt-mp-pdf-runtime-'),entry=dir+'/renderer.mjs'
await build({input:'server/multipunto/renderer.ts',platform:'neutral',external:['pdf-lib','@pdf-lib/fontkit','node:buffer'],output:{file:entry,format:'esm'},plugins:[{name:'native-pinned',renderChunk(code){return {code:code.replaceAll('from "pdf-lib"','from "npm:pdf-lib@1.17.1"').replaceAll('from "@pdf-lib/fontkit"','from "npm:@pdf-lib/fontkit@1.1.1"'),map:null}}}]})
const aliases={'npm:pdf-lib@1.17.1':import.meta.resolve('pdf-lib'),'npm:@pdf-lib/fontkit@1.1.1':import.meta.resolve('@pdf-lib/fontkit')}
const loader=dir+'/loader.mjs';await writeFile(loader,'const aliases='+JSON.stringify(aliases)+';export async function resolve(s,c,n){return aliases[s]?{url:aliases[s],shortCircuit:true}:n(s,c)}')
const check=dir+'/node.mjs';await writeFile(check,`import assert from 'node:assert/strict';import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {renderMultipunto} from ${JSON.stringify(pathToFileURL(entry).href)};
globalThis.fetch=()=>{throw Error('NETWORK_FORBIDDEN')};const out=${JSON.stringify(out)},w=JSON.parse(await readFile(out+'/worker.json','utf8'));const assets={font:new Uint8Array(await readFile('public/cp05/DejaVuSans.ttf')),light:new Uint8Array(await readFile('apps/android/assets/brand/logo-horizontal.png')),dark:new Uint8Array(await readFile('apps/android/assets/brand/logo-horizontal-dark.png'))},hash=b=>createHash('sha256').update(b).digest('hex'),results=[];
for(const kind of ['draft','final']){const input={...w,job:{...w.job,kind}},a=await renderMultipunto(input,assets),b=await renderMultipunto(input,assets);await writeFile(out+'/node-'+kind+'-1.pdf',a);await writeFile(out+'/node-'+kind+'-2.pdf',b);assert.deepEqual(a,b);if(kind==='draft')assert.deepEqual(a,new Uint8Array(await readFile(out+'/draft.pdf')));results.push({kind,firstSHA256:hash(a),secondSHA256:hash(b),bytes:a.length})}
const date=new Date(w.job.created_at);await writeFile(out+'/node-identity.json',JSON.stringify({runtime:{node:process.version,v8:process.versions.v8,icu:process.versions.icu},locale:{date:date.toLocaleDateString('es-CL',{timeZone:'America/Santiago',year:'numeric',month:'2-digit',day:'2-digit'}),datetime:date.toLocaleString('es-CL',{timeZone:'America/Santiago'}),number:(120000).toLocaleString('es-CL')},results},null,2)+'\\n');console.log('NATIVE_NODE_RENDERER_PINNED_BUNDLE_PASS');`)
execFileSync(process.execPath,['--experimental-loader',loader,check],{stdio:'inherit'})
let deno,failure
try{execFileSync('deno',['--version'],{stdio:'pipe'});deno=true}catch(e){if(e.code!=='ENOENT')throw e;deno=false}
try{
 if(deno){
  execFileSync('deno',['check',entry],{stdio:'inherit'})
  execFileSync('deno',['test','--allow-read','--allow-write='+out,'tests/multipunto/pdf.native.test.mjs','--',entry,out],{stdio:'inherit'})
  deno={status:'PASS',scope:'Native Deno check + strict Node/Deno first/Deno second SHA-256 for draft and final, real pinned libraries'}
 }else deno=await missingRuntime('Deno','No native executable installed',out)
}catch(error){failure=error;deno={status:'FAILURE',reason:'Native check/test failed; inspect preserved PDFs and deno-identity.json'}}
await writeFile(out+'/runtime-results.json',JSON.stringify({node:{status:'PASS',version:process.version,scope:'Two actual native Node executions for both modes; draft equals SQL fixture bytes'},deno},null,2)+'\n')
if(failure)throw failure
