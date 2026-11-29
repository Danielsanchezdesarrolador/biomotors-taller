// Focal native runner: same offline rolldown + Node/Deno identity procedure as multipunto.
import {build} from 'rolldown'
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import imported from '@pdf-lib/upng'
const out=resolve(process.env.BT_BRANDING_EVIDENCE||'/tmp/bt-branding-evidence'),root=process.cwd(),deno=process.env.DENO_BIN||'deno';assert.ok(out.startsWith('/tmp/'))
await mkdir(join(out,'deno-documents'),{recursive:true});const codec=imported.encode?imported:imported.default
await writeFile(join(out,'logo-input.png'),new Uint8Array(codec.encode([new Uint8Array([0,90,255,255,255,255,255,255]).buffer],2,1,0)))
await copyFile(join(out,'logo-input.png'),join(out,'deno-documents/logo-input.png'))
for(const name of ['documents','imageRuntime'])await build({input:'tests/branding/'+name+'.ts',platform:'node',output:{file:join(out,name+'-test.mjs'),format:'es'}})
const run=(bin,args,log)=>{const r=spawnSync(bin,args,{encoding:'utf8'});return writeFile(join(out,log),(r.stdout||'')+(r.stderr||'')).then(()=>{assert.equal(r.status,0,log+': native command failed');return r})}
await run(process.execPath,[join(out,'documents-test.mjs'),out],'runtime-node-documents.log');await run(process.execPath,[join(out,'imageRuntime-test.mjs'),join(out,'node-images')],'runtime-node-images.log')
const version=spawnSync(deno,['--version'],{encoding:'utf8'});if(version.status!==0){await writeFile(join(out,'native-runtime-results.json'),JSON.stringify({status:'BLOCKED_ENVIRONMENT',missing:'native Deno runtime',node:process.version})+'\n');throw Error('DENO_NATIVE_REQUIRED')}
for(const [name,destination]of [['documents','deno-documents'],['imageRuntime','deno-images']])await run(deno,['run','--no-remote','--cached-only','--no-npm','--allow-read='+root+'/public/cp05,'+out,'--allow-write='+join(out,destination),join(out,name+'-test.mjs'),join(out,destination)],'runtime-deno-'+name+'.log')
const hash=b=>createHash('sha256').update(b).digest('hex'),results=[]
for(const family of ['quote','multipunto','execution','delivery']){const name='branded-'+family+'.pdf',node=await readFile(join(out,name)),native=await readFile(join(out,'deno-documents',name));assert.equal(hash(node),hash(native));results.push({file:name,nodeSHA256:hash(node),denoSHA256:hash(native),bytes:node.length,status:'PASS'})}
const images=JSON.parse(await readFile(join(out,'node-images/image-runtime.json'),'utf8')),nativeImages=JSON.parse(await readFile(join(out,'deno-images/image-runtime.json'),'utf8'));assert.deepEqual(images,nativeImages)
await writeFile(join(out,'native-runtime-results.json'),JSON.stringify({status:'PASS',node:process.version,deno:version.stdout.trim(),results,images,nodeDenoIdentity:true,repeatability:'Each document rendered twice per native runtime, strict SHA assertions',network:false},null,2)+'\n');console.log('BRANDING_NATIVE_NODE_DENO_IDENTITY_PASS',results.length,images.length)
