/** Lab-only expand-before-activate gate. No hosting SDK, SQL, network or production flag. */
export type Reader={id:string;source:string;generation:number;checkedAt:number;renderPolicies:readonly string[];readProtocols:readonly number[]}
export type Readiness={generation:number;now:number;readers:readonly Reader[];recordReady:boolean;recoveryTables:number;policy:string}
export function requireReadiness(r:Readiness){
 if(!Number.isSafeInteger(r.generation)||r.generation<1||!Number.isFinite(r.now)||!r.recordReady||r.recoveryTables!==19||!r.readers.length)throw Error('ZD_READINESS_MISSING')
 const ids=new Set<string>()
 for(const w of r.readers){
  if(!w.id||ids.has(w.id)||!/^[a-f0-9]{40}$/.test(w.source)||w.generation!==r.generation||!Number.isFinite(w.checkedAt)||w.checkedAt>r.now||r.now-w.checkedAt>30000||!w.renderPolicies.includes(r.policy)||![2,3].every(p=>w.readProtocols.includes(p)))throw Error('ZD_INCOMPATIBLE_OR_STALE_READER')
  ids.add(w.id)
 }
 return Object.freeze({generation:r.generation,policy:r.policy,readers:Object.freeze([...ids])})
}
