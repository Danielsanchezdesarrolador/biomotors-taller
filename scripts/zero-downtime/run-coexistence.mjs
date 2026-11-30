/** Reuse native harness bundler. Override ONLY the frozen N-1 service bytes. */
import {build} from 'rolldown'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const out=process.env.BT_BRANDING_DELTA_EVIDENCE||'/tmp/bt-zdb-evidence';assert(out.startsWith('/tmp/'));await mkdir(out,{recursive:true})
const base='911f6fe073b5d1bae4add5b7385e624ce515644e',source=execFileSync('git',['cat-file','blob',base+':server/multipunto/service.ts']),h=b=>createHash('sha256').update(b).digest('hex')
await build({input:'server/multipunto/handler.ts',platform:'node',plugins:[{name:'exact-frozen-n-minus-one',load(id){if(id.replaceAll('\\','/').endsWith('/server/multipunto/service.ts'))return {code:source.toString(),map:null}}}],output:{file:out+'/old-handler.mjs',format:'esm'}})
await writeFile(out+'/N_MINUS_ONE_SOURCE.json',JSON.stringify({base,serviceBlob:execFileSync('git',['rev-parse',base+':server/multipunto/service.ts'],{encoding:'utf8'}).trim(),serviceSHA256:h(source),overriddenFiles:1,otherDependenciesUnchangedFromBase:true},null,2))
await build({input:'tests/multipunto/zdCoexistence.ts',platform:'node',output:{file:out+'/coexistence.mjs',format:'esm'}})
const r=spawnSync(process.execPath,[out+'/coexistence.mjs'],{stdio:'inherit',env:process.env});process.exitCode=r.status??1
