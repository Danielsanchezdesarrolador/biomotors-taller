import {readFile,writeFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const [a,b]=process.argv.slice(2),out=process.env.BT_BRANDING_DELTA_EVIDENCE||'/tmp/bt-branding-delta-evidence',sha=v=>createHash('sha256').update(v).digest('hex');assert(a.startsWith('/tmp/')&&b.startsWith('/tmp/'))
const ma=JSON.parse(await readFile(a+'/MANIFEST.json','utf8')),mb=JSON.parse(await readFile(b+'/MANIFEST.json','utf8'));assert.deepEqual(ma,mb)
for(const [file,h]of Object.entries(ma.files))for(const root of [a,b])assert.equal(sha(await readFile(root+'/'+file)),h)
let nested=0;async function check(root){for(const d of await readdir(root,{withFileTypes:true})){if(d.isDirectory())await check(root+'/'+d.name);else if(/manifest\.json$/i.test(d.name)){const m=JSON.parse(await readFile(root+'/'+d.name,'utf8'));if(m.files){for(const [p,h]of Object.entries(m.files))assert.equal(sha(await readFile(root+'/'+p)),h,p);nested++}}}}await check(a)
let frozenCases=0;for(const service of ['bt-cp05-documents','bt-final-archive','bt-commercial-documents','bt-multipunto-documents','bt-workshop-branding']){
 const code=await readFile(a+'/freeze/supabase/functions/'+service+'/index.js','utf8');let handler;new Function('Deno',code)({serve:h=>handler=h});const response=await handler(new Request('https://synthetic.invalid/',{method:'POST',body:'unparsed-synthetic'}));assert.equal(response.status,503);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.equal(await response.text(),'');frozenCases++
}
const entries=['documents/ready/supabase/functions/bt-cp05-documents/index.js','documents/ready/supabase/functions/bt-final-archive/index.js','multipunto/supabase/functions/bt-multipunto-documents/index.js','branding/supabase/functions/bt-workshop-branding/index.js'];const deno=process.env.DENO_BIN||'deno',r=spawnSync(deno,['check','--no-remote','--cached-only',...entries.map(p=>a+'/'+p)],{encoding:'utf8'});await writeFile(out+'/deno-packages.log',(r.stdout||'')+(r.stderr||''));assert.equal(r.status,0,'native Deno package check')
await writeFile(out+'/package-delta-results.json',JSON.stringify({status:'PASS',reproducibleFiles:Object.keys(ma.files).length,nestedReceipts:nested,denyAllSyntheticCases:frozenCases,nativeDenoEntries:entries.length,nativeDenoExit:r.status,network:false,deployed:false},null,2)+'\n');console.log('BRANDING_DELTA_PACKAGES_REPRODUCIBLE_NATIVE_PASS',Object.keys(ma.files).length,nested,frozenCases)
