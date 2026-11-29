import ts from 'typescript'
import {readFileSync,existsSync,statSync} from 'node:fs'
import {resolve,dirname,relative,extname} from 'node:path'
export type Edge={from:string;to:string;specifier:string;external:boolean}
export type Graph={nodes:string[];edges:Edge[];unknown:string[];operations?:string[]}
const slash=(p:string)=>p.replaceAll('\\','/')
const sourceExtensions=['','.ts','.tsx','.mjs','.js','.cjs','.css','.json','/index.ts','/index.tsx']
export function dependencyGraph(entries:string[],root=process.cwd(),read:(p:string)=>string|undefined=p=>existsSync(p)&&statSync(p).isFile()?readFileSync(p,'utf8'):undefined):Graph{
 const nodes=new Set<string>(),edges:Edge[]=[],unknown:string[]=[],operations:string[]=[],queue=[...entries]
 while(queue.length){
  const file=slash(queue.pop()!);if(nodes.has(file))continue;nodes.add(file)
  if(!/\.(?:tsx?|m?js|cjs|css)$/.test(file))continue
  const absolute=resolve(root,file),text=read(absolute);if(text===undefined){unknown.push(file+':missing');continue}
  const imports:string[]=[]
  if(extname(file)==='.css')for(const match of text.matchAll(/@import\s+(?:url\()?['"]([^'"]+)['"]/g))imports.push(match[1])
  else{
   const ast=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true)
   const visit=(node:ts.Node)=>{
    if(ts.isIdentifier(node)&&['fetch','XMLHttpRequest','WebSocket','localStorage','sessionStorage','indexedDB','sendBeacon','cookie','eval','Function'].includes(node.text))operations.push(file+':'+node.text)
    if((ts.isImportDeclaration(node)||ts.isExportDeclaration(node))&&node.moduleSpecifier&&ts.isStringLiteral(node.moduleSpecifier))imports.push(node.moduleSpecifier.text)
    if(ts.isCallExpression(node)&&(node.expression.kind===ts.SyntaxKind.ImportKeyword||ts.isIdentifier(node.expression)&&node.expression.text==='require')){
     if(node.arguments.length===1&&ts.isStringLiteralLike(node.arguments[0]))imports.push(node.arguments[0].text);else unknown.push(file+':computed-import')
    }
    ts.forEachChild(node,visit)
   };visit(ast)
  }
  for(const specifier of new Set(imports)){
   if(!specifier.startsWith('.')&&!specifier.startsWith('/')&&!specifier.startsWith('#')){edges.push({from:file,to:specifier,specifier,external:true});continue}
   let target:string|undefined
   const path=specifier.split('?')[0],base=path.startsWith('/')?resolve(root,'.'+path):resolve(dirname(absolute),path)
   for(const suffix of sourceExtensions){const candidate=base+suffix;if(read(candidate)!==undefined){target=slash(relative(root,candidate));break}}
   if(path==='#test-records')target='src/data/emptyTestRecords.ts'
   if(!target||target.startsWith('../')){unknown.push(file+':unresolved:'+specifier);continue}
   edges.push({from:file,to:target,specifier,external:false});queue.push(target)
  }
 }
 return {nodes:[...nodes].sort(),edges:edges.sort((a,b)=>(a.from+a.to).localeCompare(b.from+b.to)),unknown:unknown.sort(),operations:[...new Set(operations)].sort()}
}
const forbiddenPresentation=/(?:^|\/)(?:auth|server|scripts|data|laboratory)(?:\/|$)|(?:Repository|repository|\/client\.|\/controller\.)|@supabase|node:/
export function assertPresentation(graph:Graph){
 const bad=graph.edges.filter(e=>forbiddenPresentation.test(e.to)||e.external&&!['react','react/jsx-runtime','lucide-react'].includes(e.to))
 if(bad.length||graph.unknown.length||graph.operations?.length)throw Error('PRESENTATION_BOUNDARY: '+JSON.stringify({bad,unknown:graph.unknown,operations:graph.operations}))
}
export function assertStudio(graph:Graph){
 const bad=graph.edges.filter(e=>/(?:^|\/)(?:auth|server|scripts|laboratory)(?:\/|$)|(?:Repository|repository|\/client\.|\/controller\.)|@supabase|node:/.test(e.to))
 if(bad.length||graph.unknown.length||graph.operations?.length)throw Error('STUDIO_BOUNDARY: '+JSON.stringify({bad,unknown:graph.unknown,operations:graph.operations}))
}
export type Impact={categories:string[];checks:string[];gates:string[];files:{path:string;category:string}[]}
export function classifyImpact(paths:string[],root=process.cwd()):Impact{
 const checks=new Set<string>(['typescript']),gates=new Set<string>(),categories=new Set<string>(),files:Impact['files']=[]
 for(const path of paths){
  let category='unknown'
  if(/\.test\.[cm]?[jt]sx?$/.test(path))category='tooling-and-tests'
  else if(/^docs\/(?!sql\/)|^(?:AGENTS|agent|roadmap)\.md$/.test(path))category='documentation'
  else if(/^server\/multipunto\/|^scripts\/(?:multipunto.*policy|package-multipunto)|^(?:public\/cp05|apps\/android\/assets\/brand)\//.test(path))category='pinned-pdf'
  else if(path==='src/auth/personal.css')category='global-visual'
  else if(/^docs\/sql\/|^src\/(?:auth|creator|.*Repository)|^server\//.test(path))category='security-or-domain'
  else if(path==='src/design-system/tokens.css'||path==='src/design-system/personalSurface.css'||path==='src/auth/personal.css')category='global-visual'
  else if(/^src\/design-system\/|^src\/layout\/shell\/(?:AppShellView|contracts)\.|^src\/workshops\/presentation\//.test(path))category='presentation'
  else if(/^src\/(?:layout\/AppShell|layout\/shell\/useShellState|workshops\/(?:WorkshopHome|useWorkshopHome))\./.test(path))category='functional-ui'
  else if(/^src\/(?:styles|premium)\.css$/.test(path))category='global-visual'
  else if(/^src\/documents\/architecture\/|^tests\/architecture\//.test(path))category='pdf-contract-laboratory'
  else if(/^tests\/design-studio\/|^tests\/harness\/design-studio/.test(path))category='studio'
  else if(/^tests\/harness\//.test(path))category='test-harness'
  else if(/^scripts\/|^vite.*\.ts$|^\.github\/|^package(?:-lock)?\.json$|\.test\.[cm]?[jt]sx?$/.test(path))category='tooling-and-tests'
  categories.add(category);files.push({path,category})
  if(['presentation','functional-ui','global-visual','studio'].includes(category)){checks.add('boundary-negative');checks.add('public-private-studio-builds');checks.add('chromium-webkit-parity-a11y')}
  if(category==='presentation'){
   const graph=dependencyGraph([path],root);try{assertPresentation(graph)}catch{checks.add('full-existing-controls-review');gates.add('CROSS_BOUNDARY_REVIEW')}
  }
  if(category==='global-visual'){checks.add('all-impacted-ui-review');gates.add('GLOBAL_VISUAL_REVIEW')}
  if(category==='functional-ui'){checks.add('navigation-draft-and-action-guards');checks.add('affected-functional-regressions')}
  if(category==='pdf-contract-laboratory'){checks.add('node-deno-byte-identity');checks.add('historical-hash-preservation');checks.add('studio-exclusion')}
  if(category==='pinned-pdf'){checks.add('native-pdf-and-package-contracts');gates.add('PDF_POLICY_EDGE_RECOVERY_REVIEW')}
  if(category==='security-or-domain'){checks.add('affected-server-isolation-revocation');gates.add('SERVER_SECURITY_REVIEW')}
  if(category==='unknown'){checks.add('full-existing-controls-review');gates.add('UNKNOWN_CHANGE_REVIEW')}
  if(category==='test-harness'){checks.add('synthetic-network-and-prod-exclusion');checks.add('affected-functional-regressions');gates.add('TEST_CONTRACT_REVIEW')}
  if(category==='tooling-and-tests'){checks.add('boundary-negative');checks.add('classifier-negative');checks.add('public-private-studio-builds');gates.add('TOOLING_REVIEW')}
 }
 return {categories:[...categories].sort(),checks:[...checks].sort(),gates:[...gates].sort(),files}
}
