import type { SupabaseClient } from '@supabase/supabase-js'
import { UUID } from '../clientes/cp03PilotContracts'
import type { Finding } from './cp04Contracts'
import {
  cp04OperationId, cp04VersionedWrite, cp04VisibleRevision, reconcileDurableCp04,
  type Cp04Change, type Cp04Operation, type Cp04WriteScope,
} from './cp04VersionedWrite'
import { multipuntoFinding, multipuntoTemplateItems } from './cp04Multipunto'

export function cp04Retention(createdAt: number | undefined, now = Date.now()) {
  const days = createdAt===undefined ? 0 : Math.max(0,now-createdAt)/86_400_000
  return days>=30 ? 'review' : days>=7 ? 'notice' : 'current'
}

type SealedDraft = { iv: Uint8Array<ArrayBuffer>; ciphertext: ArrayBuffer }
export type Cp04DesktopJournal = {
  keys: (prefix: string) => Promise<string[]>
  get: (key: string) => Promise<SealedDraft | null>
  putNew: (key: string, value: SealedDraft) => Promise<void>
  remove: (key: string) => Promise<void>
}

const points = new Set(multipuntoTemplateItems().map(point => point.id))
const utf8 = new TextEncoder()
export const cp04DesktopPrefix=(scope:Cp04WriteScope&{userId:string})=>
  ['bt-cp04-v1',scope.userId,scope.workshopId,scope.orderId,scope.vehicleId,''].join(':')

/** Binding for the approved PC CP04 host. The host owns durable IndexedDB
 * transactions and a scope-specific protected CryptoKey. No legacy plaintext
 * draft or auth token belongs in this port. */
export function cp04DesktopWrite(options: {
  client: Pick<SupabaseClient, 'rpc'>
  scope: Cp04WriteScope & { userId: string }
  assertCurrent: () => void
  journal: Cp04DesktopJournal
  key: CryptoKey
  crypto?: Crypto
}) {
  const { client, assertCurrent, journal, key } = options
  const scope = { ...options.scope }
  const crypto = options.crypto ?? globalThis.crypto
  const transport = cp04VersionedWrite(client, assertCurrent)
  if (!Object.values(scope).every(id => UUID.test(id)) ||
      key.extractable || key.type !== 'secret' || key.algorithm.name !== 'AES-GCM' ||
      !key.usages.includes('encrypt') || !key.usages.includes('decrypt'))
    throw Error('CP04_DESKTOP_CUSTODY')
  const allowedScope = (displayed: Finding | null) =>
    !displayed || displayed.workshop_id === scope.workshopId &&
      displayed.order_id === scope.orderId && displayed.vehicle_id === scope.vehicleId
  const prefix=cp04DesktopPrefix(scope)
  function path(id: string) {
    if (!cp04OperationId.test(id)) throw Error('CP04_INVALID_OPERATION')
    return prefix+id
  }
  async function load(id: string): Promise<Cp04Operation & {createdAt?:number}> {
    assertCurrent()
    const record = await journal.get(path(id))
    assertCurrent()
    if (!record) throw Error('CP04_DRAFT_MISSING')
    const clear = await crypto.subtle.decrypt({
      name:'AES-GCM',iv:record.iv,additionalData:utf8.encode(path(id)),
    },key,record.ciphertext)
    assertCurrent()
    const op = JSON.parse(new TextDecoder().decode(clear)) as Cp04Operation & {createdAt?:number}
    if (op.operationId !== id || op.workshopId !== scope.workshopId ||
        op.vehicleId !== scope.vehicleId || op.orderId !== scope.orderId)
      throw Error('CP04_DRAFT_SCOPE')
    return op
  }
  return {
    capabilities: () => transport.capabilities(scope),
    async pendingIds() {
      assertCurrent()
      const keys = await journal.keys(prefix)
      assertCurrent()
      return keys.filter(key => key.startsWith(prefix)).map(key => key.slice(prefix.length)).filter(id => cp04OperationId.test(id))
    },
    async prepare(id: string, displayed: Finding | null, change: Cp04Change) {
      assertCurrent()
      const general=id==='general-diagnosis' && change.kind==='general'
      const historical=id==='finding-history' &&
        (change.kind==='note'||change.kind==='resolve') && displayed?.updated_at===change.expectedFindingUpdatedAt
      if (!allowedScope(displayed) || !(points.has(id) || general || historical) ||
          ((change.kind==='note'||change.kind==='resolve') && displayed?.id!==change.findingId))
        throw Error('CP04_DRAFT_SCOPE')
      if (change.kind === 'mark' && change.state !== 'unreviewed')
        multipuntoFinding(id,change.state,change.note,scope.orderId,scope.vehicleId)
      if (change.kind === 'note' && (change.note.trim().length > 2000 ||
          (displayed?.result === 'attention' && !change.note.trim()))) throw Error('CP04_DRAFT_NOTE')
      const planned = { ...change }
      const caps = await transport.capabilities(scope)
      if(caps.mode==='legacy')return {mode:'legacy'} as const
      const revision=general ? caps.generalRevision : historical ? caps.historyRevision : cp04VisibleRevision(caps,id,displayed)
      if(!revision)throw Error('CP04_CAPABILITY_UNAVAILABLE')
      const operationId = crypto.randomUUID()
      const op: Cp04Operation & {createdAt:number} = {
        createdAt:Date.now(),
        workshopId:scope.workshopId,orderId:scope.orderId,vehicleId:scope.vehicleId,
        componentId:id,expectedRevision:revision,operationId,change:planned,
      }
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const draftKey = path(operationId)
      const ciphertext = await crypto.subtle.encrypt({
        name:'AES-GCM',iv,additionalData:utf8.encode(draftKey),
      },key,utf8.encode(JSON.stringify(op)))
      assertCurrent()
      await journal.putNew(draftKey,{iv,ciphertext})
      assertCurrent()
      return { mode:'cp04-write-v1',operationId } as const
    },
    pending: load,
    async reconcile(operationId: string) {
      const op = await load(operationId)
      // The record has already been read from a committed journal entry.
      // Recheck authority before contacting the API with the same payload.
      return reconcileDurableCp04(transport,op,async () => {assertCurrent()})
    },
    async removeResolved(operationId: string, allowDiscard: boolean) {
      const op = await load(operationId)
      const receipt = await transport.consult(op)
      if (receipt.status !== 'applied' &&
          !(allowDiscard && (receipt.status === 'conflict' || receipt.status === 'rejected')))
        throw Error('CP04_SUBMISSION_FENCED')
      assertCurrent()
      await journal.remove(path(operationId))
    },
  }
}

/** Isolated browser store. The caller retains the non-extractable key in its
 * approved custody provider and supplies it only after reauthorization. */
export async function cp04DesktopIndexedDb(factory: IDBFactory = indexedDB) {
  const db = await new Promise<IDBDatabase>((resolve,reject) => {
    const req = factory.open('bytetorque-cp04-operations',2)
    req.onupgradeneeded = () => {
      if(!req.result.objectStoreNames.contains('encrypted'))req.result.createObjectStore('encrypted')
      req.result.createObjectStore('keys')
    }
    req.onerror = req.onblocked = () => reject(Error('CP04_JOURNAL_OPEN'))
    req.onsuccess = () => resolve(req.result)
  })
  db.onversionchange = () => db.close()
  function request<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>, table='encrypted') {
    return new Promise<T>((resolve,reject) => {
      const tx = db.transaction(table,mode,{durability:'strict'})
      const req = operation(tx.objectStore(table))
      // Await commit, not the earlier request-level success event.
      tx.oncomplete = () => resolve(req.result)
      tx.onabort = () => reject(Error('CP04_JOURNAL_ABORT'))
      tx.onerror = () => reject(Error('CP04_JOURNAL_WRITE'))
    })
  }
  const journal: Cp04DesktopJournal = {
    keys: async prefix => (await request('readonly',store =>
      store.getAllKeys(IDBKeyRange.bound(prefix,prefix+'\uffff')))).map(String),
    get: async key => (await request('readonly',store => store.get(key))) ?? null,
    putNew: async (key,value) => { await request('readwrite',store => store.add(value,key)) },
    remove: async key => { await request('readwrite',store => store.delete(key)) },
  }
  async function keyFor(user: string, workshop: string, assertCurrent: () => void) {
    if(!UUID.test(user)||!UUID.test(workshop))throw Error('CP04_DESKTOP_CUSTODY')
    const id=user+':'+workshop
    assertCurrent()
    const read=()=>request<CryptoKey|undefined>('readonly',store=>store.get(id),'keys')
    let key=await read()
    assertCurrent()
    if(!key){
      const proposed=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
      assertCurrent()
      try{
        await request('readwrite',store=>store.add(proposed,id),'keys')
        key=proposed
      }catch{
        key=await read()
        if(!key)throw Error('CP04_DESKTOP_CUSTODY')
      }
    }
    assertCurrent()
    return key
  }
  return {journal,keyFor,close:() => db.close()}
}
