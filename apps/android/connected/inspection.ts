import { latestForMultipuntoItem, multipuntoFinding, multipuntoTemplateItems } from '../../../src/ordenes/cp04Multipunto'
import type { Result } from '../../../src/informes/multipunto/multipuntoTemplate'
import type { Finding, NewFinding, OrderWithVehicle } from '../../../src/ordenes/cp04Contracts'

import type { Vault } from './secureJournal'
import { UUID } from '../../../src/clientes/cp03PilotContracts'
export type { Vault } from './secureJournal'
import {cp04OperationId,cp04RevisionPattern,cp04VisibleRevision,reconcileDurableCp04,type Cp04Capabilities,type Cp04VersionedWrite} from '../../../src/ordenes/cp04VersionedWrite'
type Repo = {getOrder(id:string, lifecycle?:boolean):Promise<OrderWithVehicle|null>;findingsForOrder(id:string):Promise<Finding[]>;createFinding(input:NewFinding):Promise<Finding>}
type Scope = {userId:string;workshopId:string;orderId:string;vehicleId:string}
type Intent = {phase:'editing'|'draft'|'submitted';baseline:string;digest:string;note?:string;result:Result;receiptId?:string;
  version?: {id:string;expected:string}; terminal?:'conflict'|'rejected'; createdAt?:number}

export const pointItems=multipuntoTemplateItems()
const activeWrites=new Set<string>()
const pointById=new Map(pointItems.map(i=>[i.id,i]))
const fingerprint=(row:Finding|null)=>row?row.id+':'+row.updated_at:'empty'
export const writable=(row:OrderWithVehicle|null,scope:Scope)=>
  !!row && row.order.workshop_id===scope.workshopId && row.vehicle.workshop_id===scope.workshopId &&
  row.order.id===scope.orderId && row.order.vehicle_id===scope.vehicleId &&
  row.vehicle.id===scope.vehicleId && row.order.status!=='closed' && row.order.status!=='ready' &&
  !row.order.cancelled_at && (!row.order.intake_phase||row.order.intake_phase==='received')

export function inspectionWriter(repo:Repo,store:Vault,scope:Scope,assertCurrent:()=>void,digest:(text:string)=>Promise<string>,
 versioned?:{transport:Cp04VersionedWrite;newId:()=>string;requireVerifiedMode?:boolean}){
 let capabilities:Cp04Capabilities|null=null
 async function refresh(){
   if(!versioned)return true
   capabilities=await versioned.transport.capabilities(scope)
   assertCurrent()
   return modeVerified()
 }
 function modeVerified(){
   return !versioned?.requireVerifiedMode || capabilities?.mode==='cp04-write-v1' ||
    (capabilities?.mode==='legacy'&&capabilities.serverVerified===true)
 }
 function bind(id:string,baseline:Finding|null){
   if(!modeVerified())throw Error('CP04_CAPABILITY_UNAVAILABLE')
   const expected=capabilities && cp04VisibleRevision(capabilities,id,baseline)
   if(!expected || !versioned)return undefined
   const operation=versioned.newId()
   if(!cp04OperationId.test(operation))throw Error('INVALID_OPERATION')
   return {id:operation,expected}
 }
 const identity=(id:string)=> {
   if(!pointById.has(id))throw Error('INVALID_COMPONENT')
   return ['bt.cp04',scope.userId,scope.workshopId,scope.orderId,scope.vehicleId,id.replace('/','.')].join('.')
 }
 const latest=(id:string,rows:Finding[])=>latestForMultipuntoItem(pointById.get(id)!,rows,scope)
 async function read(id:string):Promise<Intent|null>{
   const raw=await store.getItem(identity(id));assertCurrent()
   if(raw===null)return null
   const data=JSON.parse(raw) as Intent
   if(!['editing','draft','submitted'].includes(data.phase)||typeof data.baseline!=='string'||!(/^[a-f0-9]{64}$/.test(data.digest))||
    !['ok','unreviewed','attention','immediate'].includes(data.result)||
    (data.phase==='editing'&&(typeof data.note!=='string'||!['attention','immediate'].includes(data.result)||
      await digest(JSON.stringify([data.result,data.note]))!==data.digest))||
    (data.receiptId!==undefined&&(data.phase!=='submitted'||!UUID.test(data.receiptId)))||
    (data.version!==undefined&&(!cp04OperationId.test(data.version.id)||!cp04RevisionPattern.test(data.version.expected)||typeof data.note!=='string'))||
    (data.terminal!==undefined&&(data.phase!=='draft'||!['conflict','rejected'].includes(data.terminal))))throw Error('DRAFT_CORRUPT')
   assertCurrent()
   return data
 }
 function input(id:string,result:Result,note:string):NewFinding{
   return result==='unreviewed'
    ? {order_id:scope.orderId,vehicle_id:scope.vehicleId,category:'Multipunto · '+pointById.get(id)!.name,result:'not_checked',note:null}
    : multipuntoFinding(id,result,note,scope.orderId,scope.vehicleId)
 }
 const payload=(value:NewFinding)=>JSON.stringify([value.category,value.result,value.note??null])
 async function secureWrite(key:string, value:Intent){
   const raw=JSON.stringify(value)
   await store.setItem(key,raw)
 }
 async function matches(id:string,intent:Intent,row:Finding){
   return UUID.test(row.id) && row.workshop_id===scope.workshopId &&
     row.order_id===scope.orderId && row.vehicle_id===scope.vehicleId &&
     row.recorded_by===scope.userId && row.category===input(id,'unreviewed','').category &&
     row.id!==intent.baseline.split(':',1)[0] && await digest(payload(row))===intent.digest
 }
 async function reconcile(id:string,intent:Intent,rows:Finding[]){
   assertCurrent()
   // Only the exact insert receipt can attribute a historical row to this write.
   const candidate=intent.receiptId ? rows.find(row=>row.id===intent.receiptId) : undefined
   if(candidate && await matches(id,intent,candidate)){
     assertCurrent()
     await store.removeItem(identity(id));assertCurrent()
     return 'confirmed' as const
   }
   return 'uncertain' as const
 }
 async function exclusive<T>(id:string,fn:()=>Promise<T>){
   const key=identity(id)
   if(activeWrites.has(key))throw Error('WRITE_IN_PROGRESS')
   activeWrites.add(key)
   try{return await fn()}finally{activeWrites.delete(key)}
 }
 async function stage(id:string,result:Result,note:string,baseline:Finding|null){
   return exclusive(id,async()=>{
     assertCurrent()
     if(!modeVerified())throw Error('CP04_CAPABILITY_UNAVAILABLE')
     const previous=await read(id)
     if(previous&&(previous.phase!=='editing'||previous.result!==result||previous.note!==note))throw Error('DRAFT_EXISTS')
     const value=input(id,result,note)
     const saved:Intent={phase:'draft',baseline:previous?.baseline??fingerprint(baseline),
      version:previous?previous.version:bind(id,baseline),digest:await digest(payload(value)),result,note,
      createdAt:previous?.createdAt??Date.now()}
     assertCurrent();await secureWrite(identity(id),saved);assertCurrent()
   })
 }
 async function edit(id:string,result:'attention'|'immediate',note:string,baseline:Finding|null){
   return exclusive(id,async()=>{
     assertCurrent()
     if(!modeVerified())throw Error('CP04_CAPABILITY_UNAVAILABLE')
     const previous=await read(id)
     if(previous&&(previous.phase!=='editing'||previous.result!==result))throw Error('DRAFT_EXISTS')
     let version=previous?.version
     if(!previous){
      try{version=bind(id,baseline)}catch(error){
       // Preserve the text when the visible row and server revision differ. A later write must reconcile the conflict explicitly.
       if(!(error instanceof Error)||error.message!=='CP04_VISIBLE_REVISION_CHANGED')throw error
      }
     }
     const draft:Intent={phase:'editing',baseline:previous?.baseline??fingerprint(baseline),
      digest:await digest(JSON.stringify([result,note])),result,note,version,createdAt:previous?.createdAt??Date.now()}
     assertCurrent();await secureWrite(identity(id),draft);assertCurrent()
   })
 }
 async function sync(id:string){
   return exclusive(id,async()=>{
    assertCurrent()
    const intent=await read(id);if(!intent||intent.phase==='editing')return 'empty' as const
    if(intent.terminal)return intent.terminal
    if(intent.version){
     if(!versioned)throw Error('CP04_OPERATION_UNAVAILABLE')
     const value=input(id,intent.result,intent.note!)
     if(await digest(payload(value))!==intent.digest)throw Error('DRAFT_CORRUPT')
     assertCurrent()
     const pending:Intent={...intent,phase:'submitted'}
     const receipt=await reconcileDurableCp04(versioned.transport,{
      ...scope,operationId:intent.version.id,componentId:id,expectedRevision:intent.version.expected,
      change:{kind:'mark',state:intent.result,note:intent.note!},
     },async()=>{
      if(intent.phase==='draft')await secureWrite(identity(id),pending)
      assertCurrent()
     })
     assertCurrent()
     if(receipt.status==='applied'){
      await store.removeItem(identity(id));assertCurrent()
      return 'confirmed' as const
     }
     if(receipt.status==='conflict'||receipt.status==='rejected'){
      await secureWrite(identity(id),{...pending,phase:'draft',terminal:receipt.status});assertCurrent()
      return receipt.status
     }
     return 'uncertain' as const
    }
    const order=await repo.getOrder(scope.orderId,true);assertCurrent()
    if(!order||order.order.workshop_id!==scope.workshopId||order.order.id!==scope.orderId||
       order.order.vehicle_id!==scope.vehicleId||order.vehicle.id!==scope.vehicleId||order.vehicle.workshop_id!==scope.workshopId)
      throw Error('SCOPE_CHANGED')
    const rows=await repo.findingsForOrder(scope.orderId);assertCurrent()
    if(intent.phase==='submitted')return reconcile(id,intent,rows)
    if(!writable(order,scope))return 'read-only' as const
    if(versioned){
     if(!await refresh())return 'read-only' as const
     if((capabilities as Cp04Capabilities|null)?.mode==='cp04-write-v1')return 'conflict' as const
    }
    if(fingerprint(latest(id,rows))!==intent.baseline)return 'conflict' as const
    const value=input(id,intent.result,intent.note??'')
    if(await digest(payload(value))!==intent.digest)throw Error('DRAFT_CORRUPT')
    assertCurrent()
    // Write the fence before sending. A relaunch after this point can only reconcile.
    const submitted:Intent={...intent,phase:'submitted'}
    await secureWrite(identity(id),submitted);assertCurrent()
    let receipt:Finding|undefined
    try{receipt=await repo.createFinding(value)}catch{/* Outcome may be ambiguous. Read back only. */}
    assertCurrent()
    if(!receipt||!await matches(id,submitted,receipt))return 'uncertain' as const
    assertCurrent()
    const acknowledged={...submitted,receiptId:receipt.id}
    await secureWrite(identity(id),acknowledged);assertCurrent()
    return reconcile(id,acknowledged,await repo.findingsForOrder(scope.orderId))
   })
 }
 async function rebase(id:string,displayed:Finding|null){
   return exclusive(id,async()=>{
     assertCurrent()
     const intent=await read(id)
     if(intent?.phase!=='draft')throw Error('SUBMISSION_FENCED')
     const row=await repo.getOrder(scope.orderId,true)
     const rows=await repo.findingsForOrder(scope.orderId)
     assertCurrent()
     if(!writable(row,scope)||fingerprint(latest(id,rows))!==fingerprint(displayed))throw Error('BASELINE_CHANGED')
     await refresh()
     const version=bind(id,displayed)
     if(intent.version&&!version)throw Error('CP04_OPERATION_UNAVAILABLE')
     assertCurrent()
     await secureWrite(identity(id),{...intent,baseline:fingerprint(displayed),version,terminal:undefined})
     assertCurrent()
   })
 }
 return {edit,stage,sync,read,rebase,refresh,discard:async(id:string)=>exclusive(id,async()=>{
   assertCurrent();const intent=await read(id)
   if(intent?.phase!=='draft'&&intent?.phase!=='editing')throw Error('SUBMISSION_FENCED')
   await store.removeItem(identity(id));assertCurrent()
 })}
}
