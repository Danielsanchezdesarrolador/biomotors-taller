// Reuses the neutral rolldown/pinned Deno package procedure of package-commercial-edge.mjs.
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {build} from 'rolldown'
const out=resolve(process.argv[2]||'');assert.ok(out.startsWith('/tmp/')&&!out.includes('..'),'Exclusive /tmp output required')
await mkdir(out);const root=join(out,'supabase/functions/bt-workshop-branding');await mkdir(root,{recursive:true})
const packages={'@supabase/supabase-js':'npm:@supabase/supabase-js@2.119.0','@pdf-lib/upng':'npm:@pdf-lib/upng@1.0.1','jpeg-js':'npm:jpeg-js@0.4.4'}
await build({input:'server/branding/edgeEntryCandidate.ts',platform:'neutral',plugins:[{name:'pinned-deno-imports',resolveId(s){if(packages[s])return {id:packages[s],external:true}}}],output:{file:join(root,'index.js'),format:'es'}})
await writeFile(join(out,'supabase/config.toml'),'# OFFLINE CANDIDATE; no installation or activation.\n[functions.bt-workshop-branding]\nverify_jwt = true\nentrypoint = "./functions/bt-workshop-branding/index.js"\n')
const files={};for(const p of ['supabase/config.toml','supabase/functions/bt-workshop-branding/index.js'])files[p]=createHash('sha256').update(await readFile(join(out,p))).digest('hex')
const bundle=await readFile(join(root,'index.js'),'utf8');assert.ok(!bundle.includes('import.meta.env'));assert.ok(bundle.includes('BR_IMAGE_INFLATION_LIMIT')&&bundle.includes('upsert: false'));assert.ok(!bundle.includes('getPublicUrl'))
await writeFile(join(out,'MANIFEST.json'),JSON.stringify({contract:'BT-WORKSHOP-BRANDING-1',network:false,deployed:false,verifyJWT:true,imports:packages,files},null,2)+'\n');console.log('BRANDING_PACKAGE_PASS',Object.keys(files).length)
