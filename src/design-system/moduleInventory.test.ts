import {describe,it,expect} from 'vitest'
import {mkdtemp,mkdir,writeFile,readFile,copyFile,symlink,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {build} from 'vite'
import {relativeModuleIds} from '../../scripts/architecture/moduleInventory'

describe('RENDER-FIX-01: project-relative inventory without changing permissions',()=>{
 const cases=[
  ['/opt/render/project/src/','/opt/render/project/src/src/design-system/tokens.ts'],
  ['/opt/render/project/src/','/opt/render/project/src/src/design-system/primitives.tsx'],
  ['/home/runner/work/biomotors-taller/biomotors-taller/','/home/runner/work/biomotors-taller/biomotors-taller/src/design-system/tokens.ts'],
  ['/workspace/src/customer/src/','/workspace/src/customer/src/src/design-system/tokens.ts'],
  ['C:\\a\\biomotors-taller\\biomotors-taller\\','C:/a/biomotors-taller/biomotors-taller/src/design-system/tokens.ts'],
  ['C:\\render\\project\\src\\','c:/render/project/src/src/design-system/primitives.tsx?v=synthetic'],
  ['\\\\host\\share\\src\\','//host/share/src/src/design-system/tokens.ts'],
  ['/opt/render/project/src/','file:///opt/render/project/src/src/design-system/tokens.ts']
 ]
 it.each(cases)('normalizes %s with %s', (root,id)=>{
  const result=relativeModuleIds(root,[id]);expect(result).toEqual([id.includes('primitives')?'src/design-system/primitives.tsx':'src/design-system/tokens.ts'])
 })
 it.each([
  ['/opt/render/project/src/','/opt/render/project/src-neighbor/src/design-system/tokens.ts'],
  ['/opt/render/project/src/','/opt/render/project/src/../private/src/design-system/tokens.ts'],
  ['C:\\render\\project\\src\\','D:/render/project/src/src/design-system/tokens.ts'],
  ['C:\\render\\project\\src\\','C:/render/project/src-neighbor/src/design-system/tokens.ts'],
  ['/opt/render/project/src/','src/design-system/tokens.ts'],
  ['/opt/render/project/src/','\0virtual:src/design-system/tokens.ts'],
  ['/opt/render/project/src/','/opt/render/project/src/']
 ])('rejects non-project identity for %s with %s', (root,id)=>{
  expect(()=>relativeModuleIds(root,[id])).toThrow('MODULE_INVENTORY_OUTSIDE_PROJECT_ROOT')
 })
 it('does not slice away tests/server identities to disguise them as src',()=>{
  expect(relativeModuleIds('/opt/render/project/src/',['/opt/render/project/src/tests/fixture.ts','/opt/render/project/src/server/handler.ts'])).toEqual(['tests/fixture.ts','server/handler.ts'])
 })
})

/** Actual production config + Vite hooks, with synthetic tiny modules and real path layout. */
async function fixture(moduleName:string){
 const temp=await mkdtemp(join(tmpdir(),'bt-render-inventory-')),root=join(temp,'opt/render/project/src')
 await mkdir(join(root,'src/design-system'),{recursive:true})
 for(const file of ['vite.config.ts','scripts/architecture/moduleInventory.ts','scripts/architecture/paths.ts','scripts/architecture/impact.ts','scripts/architecture/boundaries.ts','scripts/architecture/documentDependencies.ts']){
  await mkdir(resolve(root,file,'..'),{recursive:true});await copyFile(resolve(process.cwd(),file),join(root,file))
 }
 await symlink(resolve('node_modules'),join(root,'node_modules'),'dir')
 await writeFile(join(root,'index.html'),'<script type="module" src="/src/main.tsx"></script>')
 await writeFile(join(root,'src/main.tsx'),'import {marker} from "./design-system/'+moduleName+'";console.log(marker)')
 await writeFile(join(root,'src/design-system/'+moduleName+'.ts'),'export const marker="synthetic"')
 return {run:()=>build({root,configFile:join(root,'vite.config.ts'),logLevel:'silent'}),root,close:()=>rm(temp,{recursive:true,force:true})}
}
describe('real Vite inventory emitter and unchanged module guards',()=>{
 it('emits correct src paths from a real Render-like config root',async()=>{
  const f=await fixture('tokens');try{
   await f.run();const modules=JSON.parse(await readFile(join(f.root,'dist/.vite/public-modules.json'),'utf8'))
   expect(modules).toContain('src/design-system/tokens.ts');expect(modules).not.toContain('src/src/design-system/tokens.ts');expect(modules.every((id:string)=>id.startsWith('src/')&&!id.startsWith('src/src/'))).toBe(true)
  }finally{await f.close()}
 })
 it('still rejects a non-authorized Design System module before emitting a product',async()=>{
  const f=await fixture('unapproved');try{await expect(f.run()).rejects.toThrow('Public build imported non-public modules')}finally{await f.close()}
 })
})
