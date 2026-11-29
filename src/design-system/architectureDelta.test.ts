import {describe,it,expect} from 'vitest'
import ts from 'typescript'
import {readFileSync,existsSync} from 'node:fs'
import {DOCUMENT_DEPENDENCIES,documentDependencyKind} from '../../scripts/architecture/documentDependencies'
import {modulePath,projectRoot,relativeModule,projectFile} from '../../scripts/architecture/paths'
import {classifyImpact,dependencyGraph,assertPresentation,assertStudio} from '../../scripts/architecture/impact'
import {visualBoundaries} from '../../scripts/architecture/boundaries'

describe('DELTA-01 contract: functional regressions are mandatory for presentation',()=>{
 it.each(['src/design-system/primitives.tsx','src/layout/shell/AppShellView.tsx','src/workshops/presentation/WorkshopHomeView.tsx'])('%s retains functionality, boundary and browser checks',path=>{
  const result=classifyImpact([path]);expect(result.categories).toEqual(['presentation']);expect(result.checks).toEqual(expect.arrayContaining(['affected-functional-regressions','boundary-negative','public-private-studio-builds','chromium-webkit-parity-a11y']));expect(result.gates).toEqual([])
 })
 it('retains the union when a view and recovery change together',()=>{
  const result=classifyImpact(['src/design-system/primitives.tsx','scripts/backup/sec07_multipunto_recovery.py'])
  expect(result.checks).toEqual(expect.arrayContaining(['affected-functional-regressions','historical-hash-preservation','recovery-contract-review']));expect(result.gates).toEqual(expect.arrayContaining(['PDF_POLICY_EDGE_RECOVERY_REVIEW','RECOVERY_REVIEW']))
 })
})
describe('single documentary inventory drives fingerprints and escalation',()=>{
 it.each(DOCUMENT_DEPENDENCIES)('$path ($kind) is present and classified as pinned PDF',({path,kind})=>{
  expect(existsSync(path)).toBe(true);expect(documentDependencyKind(path)).toBe(kind)
  const result=classifyImpact([path]);expect(result.categories).toEqual(['pinned-pdf']);expect(result.gates).toContain('PDF_POLICY_EDGE_RECOVERY_REVIEW');expect(result.checks).toContain('historical-hash-preservation')
  if(kind==='recovery')expect(result.gates).toContain('RECOVERY_REVIEW')
  if(kind==='policy')expect(result.gates).toContain('PDF_POLICY_REVIEW')
  if(kind==='asset')expect(result.gates).toContain('PDF_ASSET_REVIEW')
  if(path.startsWith('docs/sql/'))expect(result.gates).toContain('SERVER_SECURITY_REVIEW')
  if(path.startsWith('scripts/'))expect(result.gates).toContain('TOOLING_REVIEW')
 })
 it('covers every literal source/asset/registry in the original policy and package procedures without executing them',()=>{
  const inventory=new Set(DOCUMENT_DEPENDENCIES.map(entry=>entry.path)),found=new Set<string>()
  for(const file of ['scripts/multipunto-policy.mjs','scripts/multipunto-pdf-policy.mjs','scripts/package-multipunto-final.mjs']){
   const ast=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true)
   const visit=(node:ts.Node)=>{if(ts.isStringLiteralLike(node)&&/^(?:server\/multipunto\/|public\/cp05\/|apps\/android\/assets\/brand\/|src\/(?:ordenes|informes)\/|docs\/sql\/)/.test(node.text))found.add(node.text);ts.forEachChild(node,visit)};visit(ast)
  }
  expect(found.size).toBeGreaterThan(15);for(const path of found)expect(inventory.has(path),path).toBe(true)
  expect(inventory.size).toBe(DOCUMENT_DEPENDENCIES.length)
 })
 it.each(['scripts/backup/new_check.py','scripts/recovery/new_pin.json','scripts/verify-multipunto-pdf-recovery-compat.py','scripts/multipunto-next-policy.mjs','docs/sql/BT_MULTIPUNTO_NEXT_POLICY.sql','public/cp05/new-font.ttf','apps/android/assets/brand/new-logo.png','server/multipunto/future.ts'])('escalates a newly added/deleted documentary path %s',path=>{
  expect(classifyImpact([path]).gates).toContain('PDF_POLICY_EDGE_RECOVERY_REVIEW')
 })
 it('keeps unrelated SQL security review instead of classifying all SQL as PDF',()=>{expect(classifyImpact(['docs/sql/unrelated.sql']).gates).toContain('SERVER_SECURITY_REVIEW')})
})
const roots=['/workspace/repo/','C:\\work\\repo\\','c:/work/repo/','\\\\host\\share\\repo\\']
describe('portable paths and actual plugin hook: no skipped presentation scan',()=>{
 it.each(roots)('resolves paths and rejects transitive Auth for root %s',root=>{
  const name='src/design-system/primitives.tsx',helper='src/shared/helper.ts',bad='src/AUTH/controller.ts'
  const files:Record<string,string>={[projectFile(root,name)]:'export {marker} from "../shared/helper"',[projectFile(root,helper)]:'export {marker} from "../AUTH/controller"',[projectFile(root,bad)]:'export const marker=1'}
  const graph=dependencyGraph([name],root,path=>files[path]);expect(graph.unknown).toEqual([])
  expect(()=>assertPresentation(graph)).toThrow('PRESENTATION_BOUNDARY');expect(()=>assertStudio(graph)).toThrow('STUDIO_BOUNDARY')
  expect(relativeModule(root,projectFile(root,name)+'?v=synthetic')).toBe(name)
  expect(relativeModule(root,projectFile(root,'../repo-neighbor/'+name))).toBeUndefined()
  expect(relativeModule(root,projectFile(root,'../repo-neighbor/../repo/../outside.ts'))).toBeUndefined()
 })
 it.each(roots)('the plugin scans rather than silently dropping a missing pure module under %s',root=>{
  const plugin=visualBoundaries(false,root),generate=plugin.generateBundle as unknown as (this:unknown)=>void
  const id=projectFile(root,'src/design-system/nonexistent.tsx')+'?raw'
  const context={getModuleIds:()=>[id],emitFile:()=>{},error:(message:string)=>{throw Error(message)}}
  expect(()=>generate.call(context)).toThrow('PRESENTATION_BOUNDARY')
 })
 it.each(roots)('the plugin rejects a Studio module in a product under %s',root=>{
  const plugin=visualBoundaries(false,root),generate=plugin.generateBundle as unknown as (this:unknown)=>void
  const context={getModuleIds:()=>[projectFile(root,'tests/design-studio/entry.tsx')+'?v=1'],emitFile:()=>{},error:(message:string)=>{throw Error(message)}}
  expect(()=>generate.call(context)).toThrow('STUDIO_IN_PRODUCT')
 })
 it('normalizes file URLs, Vite fs IDs, separators, trailing roots and Windows drive casing',()=>{
  expect(relativeModule('C:\\Work\\Repo\\','file:///c:/work/repo/src/design-system/a.tsx?x=1')).toBe('src/design-system/a.tsx')
  expect(relativeModule('C:\\Work\\Repo','/@fs/c:/work/repo/src/design-system/a.tsx?x=1')).toBe('src/design-system/a.tsx')
  expect(relativeModule('/workspace/repo/','file:///workspace/repo/src/design-system/a.tsx')).toBe('src/design-system/a.tsx')
  expect(relativeModule('/workspace/repo','/@fs/workspace/repo/src/a.tsx')).toBe('src/a.tsx')
  expect(projectRoot('C:\\Work\\Repo\\')).toBe('C:/Work/Repo/')
  expect(modulePath('\0virtual:studio')).toBeUndefined()
 })
 it('does not treat Linux case differences or Windows/POSIX mixed roots as project membership',()=>{
  expect(relativeModule('/workspace/repo','/workspace/REPO/src/view.tsx')).toBeUndefined()
  expect(relativeModule('C:/work/repo','/work/repo/src/view.tsx')).toBeUndefined()
  expect(relativeModule('/workspace/repo','src/view.tsx')).toBeUndefined()
  expect(relativeModule('/workspace/repo','/workspace/repository/src/view.tsx')).toBeUndefined()
 })
 it('normalizes Windows relative diff paths before applying documentary gates',()=>{expect(classifyImpact(['src\\ordenes\\cp04InspectionPdf.ts']).gates).toContain('PDF_POLICY_EDGE_RECOVERY_REVIEW')})
 it('rejects a path escaping the source graph and makes unknown diff paths expensive',()=>{
  const graph=dependencyGraph(['../outside.ts'],'/workspace/repo',()=>{throw Error('MUST_NOT_READ_OUTSIDE')});expect(graph.unknown).toContain('../outside.ts:outside-root');expect(()=>assertPresentation(graph)).toThrow('PRESENTATION_BOUNDARY')
  expect(classifyImpact(['../outside.ts']).gates).toContain('UNKNOWN_CHANGE_REVIEW')
 })
 it('rejects transitive traversal before reading outside any POSIX/Windows/UNC root',()=>{
  for(const root of roots){
   const entry='src/design-system/view.tsx',absolute=projectFile(root,entry)
   const graph=dependencyGraph([entry],root,path=>{if(path===absolute)return 'import "../../../outside"';throw Error('MUST_NOT_READ_OUTSIDE')})
   expect(graph.unknown).toContain(entry+':outside-root:../../../outside');expect(()=>assertPresentation(graph)).toThrow('PRESENTATION_BOUNDARY')
  }
 })
})
