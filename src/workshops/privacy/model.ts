import type { SelfregOperations } from '../../selfreg/operations'
import { rutKey } from '../../lib/chileanRut'

export const profileFields = {
  name: 'Nombre comercial', legalName: 'Razón social', rut: 'RUT', trade: 'Giro comercial',
  representative: 'Representante legal', address: 'Domicilio comercial', commune: 'Comuna',
  region: 'Región', phone: 'Teléfono', email: 'Correo comercial', privacyEmail: 'Correo de privacidad',
} as const

export const fieldKeys = Object.keys(profileFields) as (keyof typeof profileFields)[]
export type Profile = Record<keyof typeof profileFields, string> & {kind: 'person' | 'company'; useCommercial: boolean}
export const blankProfile: Profile = {
  name:'', legalName:'', rut:'', trade:'', representative:'', address:'', commune:'', region:'',
  phone:'', email:'', privacyEmail:'', kind:'company', useCommercial:false,
}
const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export function requiredField(field: keyof typeof profileFields, p: Profile) {
  return !(field === 'representative' && p.kind === 'person' || field === 'privacyEmail' && p.useCommercial)
}
export function validField(field: keyof typeof profileFields, p: Profile) {
  const value = p[field].trim()
  if (value.length > 254 || /[\x00-\x1f\x7f]/.test(value)) return false
  if (!requiredField(field,p)) return true
  switch (field) {
    case 'rut': try { rutKey(value); return true } catch { return false }
    case 'email': case 'privacyEmail': return email.test(value)
    case 'phone': return /^\+?[0-9 ()-]{7,30}$/.test(value)
    case 'name': return value.length >= 2 && value.length <= 120
    case 'address': return value.length >= 3 && value.length <= 240
    default: return value.length >= 2
  }
}
export function normalizedProfile(profile: Profile): Profile {
  if (!fieldKeys.every(key=>validField(key,profile))) throw Error('PRIVACY_FIELDS')
  const p = {...profile}
  for (const key of fieldKeys) p[key] = p[key].trim()
  p.rut = rutKey(p.rut)
  p.email = p.email.toLowerCase()
  p.privacyEmail = p.useCommercial ? '' : p.privacyEmail.toLowerCase()
  if (p.kind === 'person') p.representative = ''
  return p
}
export type Notice = {revision:number;version:string;template_version:string;status:'pending'|'approved'|'superseded';rendered:string;sha256:string;approved_at:string|null;terms_ref:string|null;terms_version:string|null;terms_sha256:string|null}
export type PrivacyState = {
  workshopId:string;profile:Partial<Profile>;revision:number;complete:boolean;templateApproved:boolean;
  preview:string|null;previewHash:string|null;notice:Notice|null;
  history:{version:string;status:string;sha256:string;approvedAt:string|null}[];
  termsAccepted:boolean;technicalAuthorized:boolean;eligible:boolean;operations:SelfregOperations;
}
