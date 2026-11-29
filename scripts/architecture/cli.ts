/** Offline impact report only. Never executes suites, SQL, deploys or service actions. */
import {dependencyGraph,classifyImpact} from './impact.ts'
import {readFileSync,writeFileSync} from 'node:fs'
import {DOCUMENT_DEPENDENCIES} from './documentDependencies.ts'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const args=process.argv.slice(2),option=(key:string)=>args[args.indexOf(key)+1]
const root=resolve(args.includes('--root')?option('--root'):process.cwd()),base=option('--base'),out=option('--out')
if(!/^[a-f0-9]{40}$/.test(base)||!out?.startsWith('/tmp/'))throw Error('EXACT_BASE_AND_ISOLATED_OUTPUT_REQUIRED')
const git=(...a:string[])=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).trim()
const paths=[...new Set([...git('diff','--no-renames','--name-only',base).split('\n'),...git('ls-files','--others','--exclude-standard').split('\n')].filter(Boolean))].sort()
const entries=['src/App.tsx','src/layout/AppShell.tsx','src/styles.css','src/premium.css',...DOCUMENT_DEPENDENCIES.map(entry=>entry.path)]
const graph=dependencyGraph(entries,root),fingerprints:Record<string,string>={}
for(const {path} of DOCUMENT_DEPENDENCIES)fingerprints[path]=createHash('sha256').update(readFileSync(resolve(root,path))).digest('hex')
const impact=classifyImpact(paths,root)
writeFileSync(out,JSON.stringify({base,head:git('rev-parse','HEAD'),rootScope:'local exact checkout',impact,graph,documentDependencies:DOCUMENT_DEPENDENCIES,pdfDependencyFingerprints:fingerprints,automaticActionsExecuted:false},null,2)+'\n')
console.log('VISUAL_IMPACT_REPORT',graph.nodes.length,'nodes',graph.edges.length,'edges',impact.categories.join(','))
