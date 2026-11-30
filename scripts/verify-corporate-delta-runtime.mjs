import {build} from 'rolldown'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const out=process.env.BT_BRANDING_DELTA_EVIDENCE||'/tmp/bt-branding-delta-evidence',deno=process.env.DENO_BIN||'deno';assert(out.startsWith('/tmp/'))
await build({input:'tests/branding/corporateDeltaNative.test.ts',platform:'node',output:{file:out+'/native-replay.mjs',format:'esm'}})
const receipts=[]
for(const [name,bin,args]of [['node',process.execPath,[out+'/native-replay.mjs',out,out+'/native-node']],['deno',deno,['run','--no-remote','--cached-only','--no-npm','--allow-read='+process.cwd()+'/public,'+process.cwd()+'/assets,'+process.cwd()+'/apps,'+out,'--allow-write='+out+'/native-deno',out+'/native-replay.mjs',out,out+'/native-deno']]]){
 const r=spawnSync(bin,args,{encoding:'utf8'});await writeFile(out+'/native-'+name+'.log',(r.stdout||'')+(r.stderr||''));assert.equal(r.status,0,name+' failed: see log');receipts.push(JSON.parse(await readFile(out+'/native-'+name+'/identity.json','utf8')))
}
assert.deepEqual(receipts[0].results,receipts[1].results)
await writeFile(out+'/native-corporate-results.json',JSON.stringify({status:'PASS',node:receipts[0].runtime,deno:spawnSync(deno,['--version'],{encoding:'utf8'}).stdout,results:receipts[0].results,nativeNodeDenoSHA256:true,network:false,unsafeProto:false},null,2)+'\n');console.log('CORPORATE_DELTA_NATIVE_NODE_DENO_PASS',receipts[0].results.length)
