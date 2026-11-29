/** Offline impact report only. Never executes suites, SQL, deploys or service actions. */
import {dependencyGraph,classifyImpact} from './impact.ts'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const args=process.argv.slice(2),option=(key:string)=>args[args.indexOf(key)+1]
const root=resolve(args.includes('--root')?option('--root'):process.cwd()),base=option('--base'),out=option('--out')
if(!/^[a-f0-9]{40}$/.test(base)||!out?.startsWith('/tmp/'))throw Error('EXACT_BASE_AND_ISOLATED_OUTPUT_REQUIRED')
const git=(...a:string[])=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).trim()
const paths=[...new Set([...git('diff','--no-renames','--name-only',base).split('\n'),...git('ls-files','--others','--exclude-standard').split('\n')].filter(Boolean))].sort()
const entries=['src/App.tsx','src/layout/AppShell.tsx','src/styles.css','src/premium.css','server/multipunto/renderer.ts','server/multipunto/pdfLayout.ts','server/multipunto/rendererV1.ts','scripts/multipunto-pdf-policy.mjs','scripts/package-multipunto-final.mjs']
const graph=dependencyGraph(entries,root),fingerprints:Record<string,string>={}
for(const path of ['server/multipunto/renderer.ts','server/multipunto/pdfLayout.ts','server/multipunto/rendererV1.ts','server/multipunto/snapshot.ts','src/ordenes/cp04InspectionPdf.ts','src/ordenes/cp04Multipunto.ts','src/informes/multipunto/multipuntoTemplate.ts','scripts/multipunto-pdf-policy.mjs','scripts/multipunto-policy.mjs','scripts/package-multipunto-final.mjs','scripts/backup/sec07_multipunto_recovery.py','public/cp05/DejaVuSans.ttf','apps/android/assets/brand/logo-horizontal.png','apps/android/assets/brand/logo-horizontal-dark.png'])if(existsSync(resolve(root,path)))fingerprints[path]=createHash('sha256').update(readFileSync(resolve(root,path))).digest('hex')
const impact=classifyImpact(paths,root)
writeFileSync(out,JSON.stringify({base,head:git('rev-parse','HEAD'),rootScope:'local exact checkout',impact,graph,pdfDependencyFingerprints:fingerprints,automaticActionsExecuted:false},null,2)+'\n')
console.log('VISUAL_IMPACT_REPORT',graph.nodes.length,'nodes',graph.edges.length,'edges',impact.categories.join(','))
