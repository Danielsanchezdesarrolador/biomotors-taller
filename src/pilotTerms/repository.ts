import type { AuthController } from '../auth/controller'

export type Offer = {
  id: string
  version: string
  terms: string
  annex: string
  order: string
  termsSha: string
  annexSha: string
  orderSha: string
}
export type State = {
  workshopId: string
  status: 'off' | 'required' | 'delivery_pending' | 'accepted' | 'profile_changed'
  onboarding?: 'release_required' | 'profile_required' | 'owner_required'
  enforced?: boolean
  offer?: Offer | null
  version?: string
}
export type Receipt = { id: string; sha256: string; contents: string; recipient?: string }
export type HistoryRow = { id: string; version: string; acceptedAt: string; delivered: boolean }

export async function contractRpc<T>(controller: AuthController, name: string, args: Record<string, unknown>): Promise<T> {
  const before = controller.getSnapshot()
  const scope = (x: ReturnType<AuthController['getSnapshot']>) =>
    JSON.stringify([x.phase, x.context?.userId ?? x.identityId, x.context?.workshop.id, x.context?.role, x.authorityVersion])
  const key = scope(before)
  const client = await controller.personalPlanClient()
  if (!client || scope(controller.getSnapshot()) !== key) throw Error('SESSION_CHANGED')
  const { data, error } = await client.rpc(name, args)
  if (error || scope(controller.getSnapshot()) !== key) throw Error('NOT_CONFIRMED')
  return data as T
}

export async function digest(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), value => value.toString(16).padStart(2, '0')).join('')
}

export async function verifyOffer(offer: Offer) {
  const hashes = await Promise.all([digest(offer.terms), digest(offer.annex), digest(offer.order)])
  if (!offer.id || !offer.version || hashes[0] !== offer.termsSha || hashes[1] !== offer.annexSha || hashes[2] !== offer.orderSha)
    throw Error('OFFER_INTEGRITY')
  return offer
}

export async function receipt(controller: AuthController, workshop: string, id: string, creator = false) {
  const item = await contractRpc<Receipt>(controller, 'bt_pilot_terms_receipt', { w: workshop, r: id, as_creator: creator })
  if (item?.id !== id || typeof item.contents !== 'string' || await digest(item.contents) !== item.sha256)
    throw Error('RECEIPT_INTEGRITY')
  const proof = JSON.parse(item.contents)
  if (proof.workshopId !== workshop || proof.receiptId !== id) throw Error('RECEIPT_SCOPE')
  return item
}

export function download(text: string, file: string, mime = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = file
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
