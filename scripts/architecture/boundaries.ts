import type {Plugin} from 'vite'
import {dependencyGraph,assertPresentation,assertStudio} from './impact.ts'
export function visualBoundaries(studio=false,root=process.cwd()):Plugin{
 return {name:'bt-visual-architecture-boundaries',generateBundle(){
  const ids=[...this.getModuleIds()].map(s=>s.replaceAll('\\','/')),presentation=ids.filter(s=>s.startsWith(root+'/src/')&&(/\/design-system\//.test(s)||/\/layout\/shell\/(?:AppShellView|contracts)\./.test(s)||/\/workshops\/presentation\//.test(s))).map(s=>s.slice(root.length+1).split('?')[0])
  for(const path of new Set(presentation))assertPresentation(dependencyGraph([path],root))
  if(studio){assertStudio(dependencyGraph(['tests/harness/DesignStudioEntry.tsx'],root));if(ids.some(id=>/@supabase|\/server\/|\/src\/auth\//.test(id)))this.error('STUDIO_RUNTIME_BOUNDARY')}
  else if(ids.some(id=>/\/tests\/design-studio\/|\/tests\/architecture\/|\/scripts\/architecture\/|\/tests\/harness\//.test(id)))this.error('STUDIO_IN_PRODUCT')
  this.emitFile({type:'asset',fileName:'.vite/visual-boundary.json',source:JSON.stringify({mode:studio?'studio':'product',presentation,modules:ids.filter(s=>s.startsWith(root+'/')).map(s=>s.slice(root.length+1))},null,2)})
 }}
}
