import type {Plugin} from 'vite'
import {dependencyGraph,assertPresentation,assertStudio} from './impact.ts'
import {modulePath,projectRoot,relativeModule} from './paths.ts'
export function visualBoundaries(studio=false,root=process.cwd()):Plugin{
 const normalizedRoot=projectRoot(root)
 return {name:'bt-visual-architecture-boundaries',generateBundle(){
  const raw=[...this.getModuleIds()],ids=raw.map(modulePath).filter((id):id is string=>id!==undefined),modules=raw.map(id=>relativeModule(normalizedRoot,id)).filter((id):id is string=>id!==undefined),presentation=modules.filter(s=>/^src\/(?:design-system\/|layout\/shell\/(?:AppShellView|contracts)\.|workshops\/presentation\/)/i.test(s))
  for(const path of new Set(presentation))assertPresentation(dependencyGraph([path],normalizedRoot))
  if(studio){assertStudio(dependencyGraph(['tests/harness/DesignStudioEntry.tsx'],normalizedRoot));if(ids.some(id=>/@supabase|\/server\/|\/src\/auth\//i.test(id)))this.error('STUDIO_RUNTIME_BOUNDARY')}
  else if(ids.some(id=>/\/tests\/design-studio\/|\/tests\/architecture\/|\/scripts\/architecture\/|\/tests\/harness\//i.test(id)))this.error('STUDIO_IN_PRODUCT')
  this.emitFile({type:'asset',fileName:'.vite/visual-boundary.json',source:JSON.stringify({mode:studio?'studio':'product',presentation,modules},null,2)})
 }}
}
