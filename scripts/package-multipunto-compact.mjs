/** DTK package procedure reused: two expanded readers, no installation/activation. */
import {readFile,mkdir,copyFile,writeFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {build} from 'rolldown'
import {offlineOutput} from './cp05-offline-output.mjs'
assert.equal(execFileSync(process.execPath,['scripts/compact-policy.mjs'],{encoding:'utf8'}),await readFile('docs/sql/MP_PDF_COMPACT_01_POLICY_CANDIDATE.sql','utf8'))
const out=offlineOutput(process.argv[2]||'',process.cwd());await mkdir(out)
for(const [name,entry]of [['bt-multipunto-documents','server/multipunto/edgeEntryCandidate.ts'],['bt-multipunto-documents-v3','server/multipunto/compactEdgeEntry.ts']]){
 const root=join(out,'supabase/functions',name);await mkdir(join(root,'assets'),{recursive:true})
 await build({input:entry,platform:'neutral',external:['npm:@supabase/supabase-js@2.119.0','pdf-lib','@pdf-lib/fontkit','@pdf-lib/upng','node:buffer'],output:{file:join(root,'index.js'),format:'esm'},plugins:[{name:'pinned-edge-dependencies',renderChunk(code){return {code:code.replaceAll('from "pdf-lib"','from "npm:pdf-lib@1.17.1"').replaceAll('from "@pdf-lib/fontkit"','from "npm:@pdf-lib/fontkit@1.1.1"').replaceAll('from "@pdf-lib/upng"','from "npm:@pdf-lib/upng@1.0.1"'),map:null}}}]})
 for(const [src,dest]of [['public/cp05/DejaVuSans.ttf','DejaVuSans.ttf'],['apps/android/assets/brand/logo-horizontal.png','logo-light.png'],['apps/android/assets/brand/logo-horizontal-dark.png','logo-dark.png'],['public/cp05/FONT-LICENSE.txt','FONT-LICENSE.txt']])await copyFile(src,join(root,'assets',dest))
}
await writeFile(join(out,'supabase/config.toml'),['bt-multipunto-documents','bt-multipunto-documents-v3'].map(name=>`[functions.${name}]\nverify_jwt = true\nentrypoint = "./functions/${name}/index.js"\nstatic_files = ["./functions/${name}/assets/*"]\n`).join('\n'))
for(const [src,dest]of [['docs/sql/MP_PDF_COMPACT_01_POLICY_CANDIDATE.sql','01-policy.sql'],['docs/sql/MP_PDF_COMPACT_01_CANDIDATE.sql','02-contract.sql']])await copyFile(src,join(out,dest))
const files={};async function walk(root,p=''){for(const e of await readdir(root,{withFileTypes:true})){if(e.isDirectory())await walk(join(root,e.name),p+e.name+'/');else files[p+e.name]=createHash('sha256').update(await readFile(join(root,e.name))).digest('hex')}}await walk(out)
await writeFile(join(out,'manifest.json'),JSON.stringify({version:1,scope:'OFFLINE_REVIEW_ONLY',files:Object.fromEntries(Object.entries(files).sort()),cohorts:'OFF',frontendFlag:false,deployed:false},null,2)+'\n');console.log('COMPACT_DUAL_OFFLINE_PACKAGE',Object.keys(files).length)
