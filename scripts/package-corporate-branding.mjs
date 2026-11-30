/** Reuse DTK packagers. New enclosing manifest; historical nested receipts unchanged. */
import {offlineOutput} from './cp05-offline-output.mjs'
import {execFileSync} from 'node:child_process'
import {readFile,writeFile,readdir,mkdir,copyFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const out=offlineOutput(process.argv[2]||'',process.cwd())
const expected=execFileSync(process.execPath,['scripts/corporate-policy.mjs'],{encoding:'utf8'})
if(expected!==await readFile('docs/sql/BT_WORKSHOP_BRANDING_03_POLICY_CANDIDATE.sql','utf8'))throw Error('CORPORATE_SOURCE_DRIFT')
execFileSync(process.execPath,['scripts/package-branding-delta.mjs',out],{stdio:'pipe'})
await mkdir(out+'/corporate-incremental')
for(const name of ['POLICY_',''])await copyFile('docs/sql/BT_WORKSHOP_BRANDING_03_'+name+'CANDIDATE.sql',out+'/corporate-incremental/'+(name?'01-policy.sql':'02-contract.sql'))
const files={};async function walk(root,p=''){for(const d of await readdir(root,{withFileTypes:true})){if(d.isDirectory())await walk(root+'/'+d.name,p+d.name+'/');else if(d.isFile())files[p+d.name]=createHash('sha256').update(await readFile(root+'/'+d.name)).digest('hex');else throw Error('NON_REGULAR')}}await walk(out)
await writeFile(out+'/CORPORATE_MANIFEST.json',JSON.stringify({contract:'BT-WORKSHOP-BRANDING-03/1',scope:'OFFLINE_CANDIDATE',corporateEnabled:false,files,policy:JSON.parse(await readFile('server/branding/corporate/policy.json','utf8')),installServices:['bt-cp05-documents','bt-final-archive','bt-commercial-documents','bt-multipunto-documents'],unchangedService:'bt-workshop-branding',historicalPoliciesPreserved:true,privateRecoveryExecutorIncluded:false},null,2)+'\n')
console.log('CORPORATE_PACKAGE_PASS',Object.keys(files).length)
