import type { SupabaseClient } from '@supabase/supabase-js'
import { UUID } from '../clientes/cp03PilotContracts'
import type { Result } from '../informes/multipunto/multipuntoTemplate'
import { compareFindingTimes, type Finding } from './cp04Contracts'
import { multipuntoTemplateItems } from './cp04Multipunto'

export type Cp04WriteScope = { workshopId: string; orderId: string; vehicleId: string }
export type Cp04Change =
  | { kind: 'mark'; state: Result; note: string }
  | { kind: 'general'; state: 'ok' | 'attention' | 'not_checked'; category: string; note: string }
  | { kind: 'note'; findingId: string; note: string; expectedFindingUpdatedAt?: string }
  | { kind: 'resolve'; findingId: string; resolved: boolean; expectedFindingUpdatedAt?: string }
export type Cp04Operation = Cp04WriteScope & {
  operationId: string
  componentId: string
  expectedRevision: string
  change: Cp04Change
}
const auxiliary = ['general-diagnosis','finding-history']

type Point = { revision: string; findingId: string | null; updatedAt: string | null }
export type Cp04Capabilities = { mode: 'legacy'; serverVerified?:true } | { mode: 'cp04-write-v1'; points: Record<string, Point>; generalRevision?: string; historyRevision?: string }
export type Cp04Receipt =
  | { status: 'applied'; operationId: string; revision: string; findingId: string }
  | { status: 'conflict' | 'rejected'; operationId: string; revision: string }
  | { status: 'unknown' | 'unavailable'; operationId: string }

const ids = multipuntoTemplateItems().map(item => item.id)
export const cp04RevisionPattern = /^[a-f0-9-]{36}\.[0-9]{1,19}$/
export const cp04OperationId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const object = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('CP04_INVALID_RESPONSE')
  return value as Record<string, unknown>
}
const revision = (value: unknown): string => {
  if (typeof value !== 'string' || !cp04RevisionPattern.test(value)) throw Error('CP04_INVALID_RESPONSE')
  return value
}
function capabilities(value: unknown): Cp04Capabilities {
  const response = object(value)
  if (response.mode === 'legacy') return { mode: 'legacy',serverVerified:true }
  if (response.mode !== 'cp04-write-v1') throw Error('CP04_INVALID_RESPONSE')
  const raw = object(response.points)
  if (Object.keys(raw).length !== ids.length) throw Error('CP04_INVALID_RESPONSE')
  const entries = ids.map(id => {
    const point = object(raw[id])
    const findingId = point.findingId
    const updatedAt = point.updatedAt
    if (!(findingId === null && updatedAt === null) &&
        !(typeof findingId === 'string' && UUID.test(findingId) &&
          typeof updatedAt === 'string' && Number.isFinite(Date.parse(updatedAt)))) throw Error('CP04_INVALID_RESPONSE')
    return [id, { revision: revision(point.revision), findingId, updatedAt } as Point] as const
  })
  return {
    mode:'cp04-write-v1',points:Object.fromEntries(entries),
    generalRevision:response.generalRevision===undefined ? undefined : revision(response.generalRevision),
    historyRevision:response.historyRevision===undefined ? undefined : revision(response.historyRevision),
  }
}
export function cp04VisibleRevision(caps: Cp04Capabilities, id: string, displayed: Finding | null) {
  if (caps.mode === 'legacy') return null
  const point = caps.points[id]
  if (point.findingId !== (displayed?.id ?? null) ||
      (displayed && compareFindingTimes(point.updatedAt!, displayed.updated_at) !== 0))
    throw Error('CP04_VISIBLE_REVISION_CHANGED')
  return point.revision
}
function receipt(value: unknown, operationId: string): Cp04Receipt {
  const v = object(value)
  if (v.operationId !== operationId) throw Error('CP04_INVALID_RESPONSE')
  if (v.status === 'unknown' || v.status === 'unavailable') return { status: v.status, operationId }
  const version = revision(v.revision)
  if (v.status === 'conflict' || v.status === 'rejected') return { status: v.status, operationId, revision: version }
  if (v.status === 'applied' && typeof v.findingId === 'string' && UUID.test(v.findingId))
    return { status: 'applied', operationId, revision: version, findingId: v.findingId }
  throw Error('CP04_INVALID_RESPONSE')
}

export function cp04VersionedWrite(client: Pick<SupabaseClient, 'rpc'>, assertCurrent: () => void) {
  const args = (scope: Cp04WriteScope) => ({
    p_workshop: scope.workshopId, p_order: scope.orderId, p_vehicle: scope.vehicleId,
  })
  async function rpc(name: string, params: Record<string, unknown>) {
    assertCurrent()
    const result = await client.rpc(name, params)
    assertCurrent()
    return result
  }
  async function available(scope: Cp04WriteScope): Promise<Cp04Capabilities> {
    const response = await rpc('bt_cp04_write_capabilities_v1', args(scope))
    // PostgREST N-1 lacks this function. Transport or authorization failures
    // must never downgrade a pending operation to a direct insert.
    if (response.error?.code === 'PGRST202') return { mode: 'legacy' }
    if (response.error) throw Error('CP04_CAPABILITY_UNAVAILABLE')
    return capabilities(response.data)
  }
  async function operation(op: Cp04Operation, apply: boolean) {
    const scope = { ...args(op), p_component: op.componentId, p_operation: op.operationId }
    const result = apply
      ? await rpc('bt_cp04_write_apply_v1', { ...scope, p_expected: op.expectedRevision, p_change: op.change })
      : await rpc('bt_cp04_write_operation_v1', scope)
    if (result.error) throw Error('CP04_OPERATION_UNAVAILABLE')
    return receipt(result.data, op.operationId)
  }
  return {
    capabilities: available,
    consult: (op: Cp04Operation) => operation(op, false),
    async reconcile(op: Cp04Operation): Promise<Cp04Receipt> {
      const known = await operation(op, false)
      if (known.status !== 'unknown') return known
      if ((await available(op)).mode !== 'cp04-write-v1') return known
      return operation(op, true)
    },
  }
}
export type Cp04VersionedWrite = ReturnType<typeof cp04VersionedWrite>

/** Web and native hosts supply an encrypted, scope-bound durable journal.
 * Never contact the endpoint until the immutable pending record is durable. */
export async function reconcileDurableCp04(
  transport: Pick<Cp04VersionedWrite, 'reconcile'>,
  op: Cp04Operation,
  persistPending: (op: Cp04Operation) => Promise<void>,
) {
  if (!cp04OperationId.test(op.operationId) || !cp04RevisionPattern.test(op.expectedRevision) ||
      !ids.includes(op.componentId) && !auxiliary.includes(op.componentId)) throw Error('CP04_INVALID_OPERATION')
  await persistPending(op)
  return transport.reconcile(op)
}
