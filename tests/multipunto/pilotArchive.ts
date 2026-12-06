/** Scoped custody proof on the accrued network-none fixture. No hosted clients. */
import assert from 'node:assert/strict'
import type {SupabaseClient} from '@supabase/supabase-js'
import {randomUUID,createHash} from 'node:crypto'
import {writeFile} from 'node:fs/promises'
import {assets,client,confirmed,fixture as f,lit,objects,post,sql} from './lab'
import {compactHandler} from '../../server/multipunto/compact/handler'
import {findInspectionOriginal,verifyInspectionBytes} from '../../src/expedientes/inspectionOriginal'
import type {ArchiveDocumentSet} from '../../src/expedientes/contracts'
import type {MPInfo} from '../../server/multipunto/protocol'

const out=process.env.BT_MPF_EVIDENCE
assert.ok(out&&/^bt-mpf-branding-delta-\d+$/.test(process.env.BT_MPF_LAB??''))
sql('UPDATE bt_multipunto_private.control SET read_enabled=true,write_enabled=true,recovery_ready=true;')
const user=client('authenticated')
const compactUser={...user,rpc:async(name:string,args:Record<string,unknown>)=>{
 const params=name==='bt_mp_compact_info'?['p_workshop_id','p_order_id']:
  name==='bt_mp_compact_prepare'?['p_workshop_id','p_order_id','p_request_id','p_kind','p_source_hash','p_snapshot_hash','p_max_additional_units','p_partial_ack','p_credit_id']:null
 if(!params)return user.rpc(name,args)
 try{return {data:sql(`SELECT public.${name}(${params.map(key=>lit(args[key]??null)).join(',')});`,'authenticated'),error:null}}
 catch(error){return {data:null,error:{message:String(error)}}}
}} as unknown as SupabaseClient
const compact=compactHandler({user:()=>compactUser,trusted:()=>client('service_role'),assets,origin:'https://synthetic.invalid',readEnabled:true,writeEnabled:true})
const request=(action:string,params:Record<string,unknown>)=>compact(new Request('https://synthetic.invalid',{
 method:'POST',headers:{origin:'https://synthetic.invalid',authorization:'Bearer synthetic','content-type':'application/json'},
 body:JSON.stringify({version:3,workshopId:f.wid,action,...params})
}))
const json=async(response:Response)=>{const data=await response.json();assert.equal(response.status,200,JSON.stringify(data));return data}
const base=await json(await request('info',{orderId:f.oid}))
assert.equal(base.originals.length,0)
const before=confirmed()
const common={orderId:f.oid,partialAck:true,sourceHash:base.sourceHash,snapshotHash:base.snapshotHash}
const draftId=randomUUID()
await json(await request('prepare',{...common,requestId:draftId,kind:'draft',maxAdditionalUnits:1}))
const draft=await request('read',{orderId:f.oid,jobId:draftId})
assert.equal(draft.status,200)
const state=await json(await request('info',{orderId:f.oid}))
assert.equal(state.originals.length,0)
assert.ok(state.eligibleCredit?.id)
const finalId=randomUUID()
await json(await request('prepare',{...common,requestId:finalId,kind:'final',maxAdditionalUnits:0,creditId:state.eligibleCredit.id}))
assert.equal(confirmed(),before+1)

const info=await json(await post('info',{orderId:f.oid})) as MPInfo
const selection=findInspectionOriginal(info,{workshopId:f.wid,orderId:f.oid} as ArchiveDocumentSet)
assert.ok(selection)
const scope=sql(`SELECT jsonb_build_object('workshopId',o.workshop_id,'orderId',o.id,'vehicleId',v.id,'customerId',v.customer_id)
 FROM public.work_orders o JOIN public.vehicles v ON (v.workshop_id,v.id)=(o.workshop_id,o.vehicle_id)
 WHERE o.workshop_id=${lit(f.wid)} AND o.id=${lit(f.oid)};`)
assert.deepEqual(scope,{workshopId:f.wid,orderId:f.oid,vehicleId:f.vid,customerId:f.cid})
const pdf=await post('read',{orderId:f.oid,documentId:selection.id})
assert.equal(pdf.status,200)
const bytes=new Uint8Array(await pdf.arrayBuffer())
await verifyInspectionBytes(bytes,selection)
const hash=createHash('sha256').update(bytes).digest('hex')
assert.equal(hash,selection.doc.sha256)
assert.equal(objects.size,1)
assert.deepEqual([...objects.values()][0],bytes)
const reopened=await post('read',{orderId:f.oid,documentId:selection.id})
assert.equal(reopened.status,200)
assert.deepEqual(new Uint8Array(await reopened.arrayBuffer()),bytes)
const wrongWorkshop=await post('read',{workshopId:randomUUID(),orderId:f.oid,documentId:selection.id})
assert.equal(wrongWorkshop.status,403)
const wrongOrder=await post('read',{orderId:randomUUID(),documentId:selection.id})
assert.equal(wrongOrder.status,404)
assert.equal(confirmed(),before+1)
await writeFile(out+'/draft.pdf',new Uint8Array(await draft.arrayBuffer()))
await writeFile(out+'/final.pdf',bytes)
await writeFile(out+'/custody.json',JSON.stringify({runtime:'Node '+process.version,storage:'synthetic private',scope,documentId:selection.id,sha256:hash,byteLength:bytes.length,creditDelta:1,reopened:true,wrongWorkshop:wrongWorkshop.status,wrongOrder:wrongOrder.status},null,2)+'\n')
