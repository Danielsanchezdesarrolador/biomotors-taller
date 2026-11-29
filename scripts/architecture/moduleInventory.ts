import {relativeModule} from './paths.ts'

/** Inventory identity only: authorization remains in the existing build guards. */
export function relativeModuleIds(root:string,ids:readonly string[]):string[]{
 return ids.map(id=>{
  const relative=relativeModule(root,id)
  if(relative===undefined||relative==='')throw Error('MODULE_INVENTORY_OUTSIDE_PROJECT_ROOT: '+id)
  return relative
 })
}
