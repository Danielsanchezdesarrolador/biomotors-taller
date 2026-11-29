/** Reuse approved offline packagers; no hosted state, install, download or deploy. */
import {readFile,writeFile,mkdir,readdir,copyFile,cp} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {offlineOutput} from './cp05-offline-output.mjs'
const out=offlineOutput(process.argv[2]||'',process.cwd());await mkdir(out)
const policy=execFileSync(process.execPath,['scripts/branding-document-policy.mjs'],{encoding:'utf8'});if(policy!==await readFile('docs/sql/BT_WORKSHOP_BRANDING_01_DELTA_01_POLICY_CANDIDATE.sql','utf8'))throw Error('BR_POLICY_SOURCE_DRIFT')
for(const [name,script]of [['documents','package-commercial-handlers.mjs'],['multipunto','package-multipunto-final.mjs'],['branding','package-workshop-branding.mjs']])execFileSync(process.execPath,['scripts/'+script,out+'/'+name],{stdio:'pipe'})
// Reuse the existing deny-all maintenance entry for MP and uploader too.
await cp(out+'/documents/freeze',out+'/freeze',{recursive:true,errorOnExist:true,force:false})
const frozen=await readFile(out+'/freeze/supabase/functions/bt-final-archive/index.js','utf8')
let config=await readFile(out+'/freeze/supabase/config.toml','utf8')
for(const service of ['bt-multipunto-documents','bt-workshop-branding']){await mkdir(out+'/freeze/supabase/functions/'+service,{recursive:true});await writeFile(out+'/freeze/supabase/functions/'+service+'/index.js',frozen);config+='[functions.'+service+']\nverify_jwt = true\nentrypoint = "./functions/'+service+'/index.js"\n'}
await writeFile(out+'/freeze/supabase/config.toml',config)
// A new enclosing hash receipt covers the extended freeze; nested manifest remains the unchanged three-handler receipt.
await mkdir(out+'/incremental-sql')
for(const name of ['CORE','POLICY','DOCUMENTS','SESSION'])await copyFile('docs/sql/BT_WORKSHOP_BRANDING_01_DELTA_01_'+name+'_CANDIDATE.sql',out+'/incremental-sql/'+name+'.sql')
const hash=b=>createHash('sha256').update(b).digest('hex'),files={},sources={}
async function walk(root,p=''){for(const d of await readdir(root,{withFileTypes:true})){if(d.isDirectory())await walk(root+'/'+d.name,p+d.name+'/');else if(d.isFile())files[p+d.name]=hash(await readFile(root+'/'+d.name));else throw Error('NON_REGULAR_PACKAGE_ENTRY')}}await walk(out)
for(const p of ['server/branding/headerRenderer.ts','server/branding/headerPolicy.json','server/branding/multipuntoRenderer.ts','server/branding/closingRenderer.ts','server/multipunto/renderer.ts','server/multipunto/rendererV1.ts','server/multipunto/pdfLayout.ts','src/cp05/pdf.ts','src/entrega/finalPdf.ts','scripts/backup/sec07_multipunto_recovery.py','package-lock.json'])sources[p]=hash(await readFile(p))
await writeFile(out+'/MANIFEST.json',JSON.stringify({contract:'BT-WORKSHOP-BRANDING-DELTA-1',scope:'OFFLINE_REVIEW_ONLY',deployed:false,gates:'OFF',files:Object.fromEntries(Object.entries(files).sort()),sources,newPolicies:['BT-BRANDING-HEADER-1','MP-V2-4-BRANDING'],newClosingEngine:'BT-CLOSING-BRANDING-1',historicalEnginesPreserved:true,activation:'External HTTP closure + drain mandatory for all original egress, then CORE, POLICY, DOCUMENTS, SESSION, coordinated handlers; recovery verified before activation. No cross-provider atomicity assumed.'},null,2)+'\n');console.log('BRANDING_DELTA_PACKAGE_PASS',Object.keys(files).length)
