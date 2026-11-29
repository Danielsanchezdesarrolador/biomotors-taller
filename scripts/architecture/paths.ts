/** Filesystem identity, independent of the host running the verifier. */
import {posix,win32,resolve} from 'node:path'
const slash=(path:string)=>path.replaceAll('\\','/')
const windows=(path:string)=>/^(?:[A-Za-z]:\/|\/\/)/.test(path)
export function modulePath(id:string):string|undefined{
 if(id.includes('\0'))return undefined // Vite virtual modules have no filesystem identity.
 let value=id
 if(value.startsWith('file:')){
  const url=new URL(value)
  value=(url.hostname?'//'+url.hostname:'')+decodeURIComponent(url.pathname)
 }else value=value.split(/[?#]/)[0]
 value=slash(value)
 if(value.startsWith('/@fs/'))value=value.slice(4)
 if(/^\/[A-Za-z]:\//.test(value))value=value.slice(1)
 return slash((windows(value)?win32:posix).normalize(value))
}
export function projectRoot(root:string):string{
 const path=modulePath(root)
 if(!path)throw Error('FILESYSTEM_ROOT_REQUIRED')
 return windows(path)||posix.isAbsolute(path)?path:slash(resolve(path))
}
export function relativeModule(root:string,id:string):string|undefined{
 const base=projectRoot(root),path=modulePath(id)
 if(!path||windows(base)!==windows(path))return undefined
 const api=windows(base)?win32:posix
 if(!api.isAbsolute(path))return undefined
 const result=slash(api.relative(base,path))
 if(api.isAbsolute(result)||result==='..'||result.startsWith('../'))return undefined
 return result
}
export function projectFile(root:string,file:string):string{
 const base=projectRoot(root),api=windows(base)?win32:posix
 return slash(api.resolve(base,slash(file)))
}
export function relativeSource(file:string):string|undefined{
 const path=modulePath(file)
 if(!path||windows(path)||posix.isAbsolute(path)||path==='..'||path.startsWith('../'))return undefined
 return path
}
