import type { SupabaseClient } from '@supabase/supabase-js'
import type { AuthController, Context } from '../auth/controller'
import type { Result } from '../informes/multipunto/multipuntoTemplate'
import { WorkOrderFailure, compareFindingTimes, findingInput, type Finding, type NewFinding } from './cp04Contracts'
import { cp04DesktopIndexedDb, cp04DesktopPrefix, cp04DesktopWrite, cp04Retention } from './cp04DesktopWrite'
import { cp04Repository } from './cp04Repository'
import { cp04VersionedWrite, type Cp04Change, type Cp04WriteScope } from './cp04VersionedWrite'
import { CP04_IMMEDIATE_PREFIX, multipuntoSavedState } from './cp04Multipunto'
import { CP04_PROVISIONAL_NOTE } from './cp04Contracts'

export type PcPending = {pending:number;notice:number;review:number;terminal:number;changed:boolean}

const pcQueues=new Map<string,Promise<unknown>>()
async function serialPc<T>(key:string,fn:()=>Promise<T>):Promise<T>{
  if(typeof navigator!=='undefined'&&navigator.locks)return await navigator.locks.request(key,fn)
  const task=(pcQueues.get(key)??Promise.resolve()).catch(()=>{}).then(fn)
  pcQueues.set(key,task)
  return task.finally(()=>{if(pcQueues.get(key)===task)pcQueues.delete(key)})
}

export function cp04PcRepository(client:SupabaseClient, context:Context, controller:AuthController) {
  const original=cp04Repository(client,context)
  const initial=controller.getSnapshot()
  let active=true
  let db:ReturnType<typeof cp04DesktopIndexedDb>|undefined
  function assertCurrent() {
    const now=controller.getSnapshot(), c=now.context
    if(!active || (now.phase!=='authorized' && now.phase!=='restricted') ||
        initial.authorityVersion!==now.authorityVersion || c?.userId!==context.userId ||
        c.workshop.id!==context.workshop.id || c.role!==context.role)
      throw new WorkOrderFailure('denied')
  }
  function dispose() {
    if(!active)return
    active=false
    unsubscribe()
    original.dispose()
    void db?.then(value=>value.close(),()=>{})
    db=undefined
  }
  const unsubscribe=controller.subscribe(()=>{
    try{assertCurrent()}catch{dispose()}
  })
  const transport=cp04VersionedWrite(client,assertCurrent)
  function scope(orderId:string,vehicleId:string) {
    return {workshopId:context.workshop.id,orderId,vehicleId}
  }
  async function authorize() {
    assertCurrent()
    if(controller.getSnapshot().context?.inspectionEnabled===false)throw new WorkOrderFailure('denied')
    const {data,error}=await client.auth.getUser()
    assertCurrent()
    if(error || data.user?.id!==context.userId || !data.user.email_confirmed_at)
      throw new WorkOrderFailure('denied')
  }
  async function journal() {
    assertCurrent()
    db??=cp04DesktopIndexedDb().catch(error=>{db=undefined;throw error})
    const value=await db
    assertCurrent()
    return value
  }
  async function hasPending(identity:Cp04WriteScope) {
    const value=await journal()
    const keys=await value.journal.keys(cp04DesktopPrefix({...identity,userId:context.userId}))
    assertCurrent()
    return keys.length>0
  }
  async function adapter(identity:Cp04WriteScope) {
    await authorize()
    const access=await transport.capabilities(identity)
    if(access.mode==='legacy'&&!access.serverVerified)throw new WorkOrderFailure('unavailable')
    const value=await journal()
    const key=await value.keyFor(context.userId,context.workshop.id,assertCurrent)
    return cp04DesktopWrite({client,scope:{...identity,userId:context.userId},assertCurrent,journal:value.journal,key})
  }
  async function readReceipt(identity:Cp04WriteScope,id:string) {
    const rows=await original.findingsForOrder(identity.orderId)
    assertCurrent()
    const match=rows.find(row=>row.id===id&&row.vehicle_id===identity.vehicleId)
    if(!match)throw new WorkOrderFailure('unavailable')
    return match
  }
  const lock=(identity:Cp04WriteScope)=>'cp04:'+context.userId+':'+identity.workshopId+':'+identity.orderId
  function perform(identity:Cp04WriteScope,component:string,shown:Finding|null,change:Cp04Change) {
    return serialPc(lock(identity),()=>performLocked(identity,component,shown,change))
  }
  async function performLocked(identity:Cp04WriteScope,component:string,shown:Finding|null,change:Cp04Change) {
    const mode=(await transport.capabilities(identity)).mode
    // OFF readers should not create a key or journal. An existing journal is
    // re-opened if present so a versioned intent never falls back to legacy.
    const existingDb=mode==='legacy'&&!db&&typeof indexedDB!=='undefined'&&
      (typeof indexedDB.databases!=='function' || (await indexedDB.databases()).some(d=>d.name==='bytetorque-cp04-operations'))
    if(mode==='legacy'&&((!db&&!existingDb)||!await hasPending(identity)))return null
    const port=await adapter(identity)
    for(const id of await port.pendingIds()){
      const pending=await port.pending(id)
      if(pending.componentId!==component)continue
      const receipt=await port.reconcile(id)
      if(receipt.status!=='applied')throw new WorkOrderFailure(receipt.status==='conflict'?'conflict':'unavailable')
      const exact=JSON.stringify(pending.change)===JSON.stringify(change)
      const row=await readReceipt(identity,receipt.findingId)
      await port.removeResolved(id,false)
      if(!exact)throw new WorkOrderFailure('conflict')
      return row
    }
    if(mode==='legacy')return null
    const prepared=await port.prepare(component,shown,change)
    if(prepared.mode!=='cp04-write-v1')throw new WorkOrderFailure('conflict')
    const receipt=await port.reconcile(prepared.operationId)
    if(receipt.status!=='applied')throw new WorkOrderFailure(receipt.status==='conflict'?'conflict':'unavailable')
    const row=await readReceipt(identity,receipt.findingId)
    await port.removeResolved(prepared.operationId,false)
    return row
  }
  async function createFinding(data:NewFinding) {
    const input=findingInput(data)
    if(input.category.startsWith('Multipunto · '))return original.createFinding(data)
    return await perform(scope(input.order_id,input.vehicle_id),'general-diagnosis',null,
      {kind:'general',state:input.result,category:input.category,note:data.note??''}) ?? original.createFinding(data)
  }
  async function saveVersionedPoint(orderId:string,vehicleId:string,id:string,state:Result,note:string,shown:Finding|null) {
    const effective=(state==='attention'||state==='immediate')&&!note.trim()?CP04_PROVISIONAL_NOTE:note
    // Preserve the existing in-place note semantics when the displayed diagnosis is unchanged.
    const change:Cp04Change=shown&&state!=='unreviewed'&&shown.resolution!=='resolved'&&multipuntoSavedState(shown)===state
      ? {kind:'note',findingId:shown.id,note:state==='immediate'?CP04_IMMEDIATE_PREFIX+effective:effective}
      : {kind:'mark',state,note:effective}
    return perform(scope(orderId,vehicleId),id,shown,change)
  }
  async function history(record:Finding,change:Cp04Change) {
    if(record.workshop_id!==context.workshop.id)throw new WorkOrderFailure('denied')
    return perform(scope(record.order_id,record.vehicle_id),'finding-history',record,change)
  }
  async function markResolved(id:string,stamp:string,resolved:boolean,shown?:Finding) {
    if(!shown)return original.markResolved(id,stamp,resolved)
    if(shown.id!==id||compareFindingTimes(shown.updated_at,stamp)!==0)throw new WorkOrderFailure('conflict')
    return await history(shown,{kind:'resolve',findingId:id,resolved,expectedFindingUpdatedAt:stamp})
      ??original.markResolved(id,stamp,resolved)
  }
  function recoverPc(orderId:string,vehicleId:string,discardTerminal=false) {
    return serialPc(lock(scope(orderId,vehicleId)),()=>recoverLocked(orderId,vehicleId,discardTerminal))
  }
  async function recoverLocked(orderId:string,vehicleId:string,discardTerminal:boolean):Promise<PcPending>{
    const info={pending:0,notice:0,review:0,terminal:0,changed:false}
    if(typeof indexedDB==='undefined')return info
    if(!db&&typeof indexedDB.databases==='function'&&!(await indexedDB.databases()).some(d=>d.name==='bytetorque-cp04-operations'))
      return info
    const identity=scope(orderId,vehicleId)
    if(!await hasPending(identity))return info
    const port=await adapter(identity)
    for(const id of await port.pendingIds()){
      const saved=await port.pending(id)
      const age=cp04Retention(saved.createdAt)
      // Query exact receipt before writing. An unacknowledged operation stays encrypted.
      let terminal=false
      try {
        const receipt=await port.reconcile(id)
        if(receipt.status==='applied'){await port.removeResolved(id,false);info.changed=true;continue}
        terminal=receipt.status==='conflict'||receipt.status==='rejected'
        if(terminal&&discardTerminal){await port.removeResolved(id,true);continue}
      } catch {assertCurrent()}
      if(terminal)info.terminal++
      info.pending++
      if(age==='notice')info.notice++
      if(age==='review')info.review++
    }
    return info
  }
  return Object.freeze({...original,createFinding,markResolved,saveVersionedPoint,recoverPc,dispose,
    pcMode:async (orderId:string,vehicleId:string)=>(await transport.capabilities(scope(orderId,vehicleId))).mode})
}
