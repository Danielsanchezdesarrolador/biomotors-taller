import {describe,it,expect} from 'vitest'
import {build} from 'vite'
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {visualBoundaries} from '../../scripts/architecture/boundaries'
async function fixture(files:Record<string,string>,studio=false){
 const root=await mkdtemp(join(tmpdir(),'bt-visual-boundary-'))
 for(const [name,value]of Object.entries(files)){await mkdir(join(root,name,'..'),{recursive:true});await writeFile(join(root,name),value)}
 return {run:()=>build({root,configFile:false,logLevel:'silent',plugins:[visualBoundaries(studio,root)],build:{outDir:join(root,'out'),rollupOptions:{input:join(root,'main.ts')}}}),close:()=>rm(root,{recursive:true,force:true})}
}
describe('actual Vite graph gates, not only path classification',()=>{
 it('builds a legitimate pure primitive',async()=>{const f=await fixture({'main.ts':'import {marker} from "./src/design-system/primitives";console.log(marker)','src/design-system/primitives.tsx':'export const marker="synthetic"'});try{await expect(f.run()).resolves.toBeDefined()}finally{await f.close()}})
 it('rejects a transitive repository import in a pure primitive',async()=>{const f=await fixture({'main.ts':'import {marker} from "./src/design-system/primitives";console.log(marker)','src/design-system/primitives.tsx':'export {marker} from "../workshops/client"','src/workshops/client.ts':'export const marker="synthetic"'});try{await expect(f.run()).rejects.toThrow(/PRESENTATION_BOUNDARY/)}finally{await f.close()}})
 it('rejects ambient network code in a pure primitive before emitting a product',async()=>{const f=await fixture({'main.ts':'import "./src/design-system/primitives"','src/design-system/primitives.tsx':'globalThis.fetch("https://synthetic.invalid");export const marker=1'});try{await expect(f.run()).rejects.toThrow(/PRESENTATION_BOUNDARY/)}finally{await f.close()}})
 it('rejects Auth behavior in the real Studio graph',async()=>{const f=await fixture({'main.ts':'import "./tests/harness/DesignStudioEntry"','tests/harness/DesignStudioEntry.tsx':'import "../design-studio/entry"','tests/design-studio/entry.tsx':'import {marker} from "../../src/auth/fake";console.log(marker)','src/auth/fake.ts':'export const marker="synthetic"'},true);try{await expect(f.run()).rejects.toThrow(/STUDIO_BOUNDARY.*src\/auth\/fake/)}finally{await f.close()}})
 it('rejects a Studio entry in a production graph even if it has no SDK',async()=>{const f=await fixture({'main.ts':'import {marker} from "./tests/design-studio/entry";console.log(marker)','tests/design-studio/entry.tsx':'export const marker="synthetic"'});try{await expect(f.run()).rejects.toThrow(/STUDIO_IN_PRODUCT/)}finally{await f.close()}})
})
