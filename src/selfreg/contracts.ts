import { customerPayload, vehiclePayload, UUID } from '../clientes/cp03PilotContracts.ts'
import { parseKilometres } from '../clientes/kilometres.ts'

// The installed control row and the approved notice must agree before admission.
export const syntheticNoticeVersion = 'SELFREG-SYNTHETIC-1'
export const approvedNoticePattern = /^SELFREG-CL-[0-9]{8}-[1-9][0-9]{0,2}$/
export type Fields = { name: string; rut: string; phone: string; email: string; plate: string; make: string; model: string; year: string; mileage: string }
export type Payload = Fields & { consent: true; noticeVersion: string }
export const fieldNames = ['name','rut','phone','email','plate','make','model','year','mileage'] as const
export const labels: Record<keyof Fields,string> = {name:'Nombre completo',rut:'RUT',phone:'Teléfono móvil',email:'Correo electrónico',plate:'Patente',make:'Marca',model:'Modelo',year:'Año',mileage:'Kilometraje'}
export const emptyFields: Fields = { name:'',rut:'',phone:'',email:'',plate:'',make:'',model:'',year:'',mileage:'' }
export const selfregPath = '/registro-cliente'
export const tokenPattern = /^[A-Za-z0-9_-]{43}$/
export function selfregFragment(hash: string) {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  if (path !== selfregPath) return null
  const params = new URLSearchParams(query)
  const token = params.get('t') ?? ''
  return params.size === 1 && tokenPattern.test(token) ? token : ''
}
export function isUUID(s: unknown): s is string { return typeof s === 'string' && UUID.test(s) }
export const sha256 = async (value: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('')

export function rutKey(raw: string) {
  if(raw.length>16||!/^[0-9.]+-?[0-9kK]$/.test(raw))throw Error('INVALID_RUT')
  const value=raw.replaceAll('.','').replace('-','').toUpperCase(), body=value.slice(0,-1)
  if(!/^[1-9][0-9]{6,7}$/.test(body))throw Error('INVALID_RUT')
  let sum=0, multiplier=2
  for(const digit of [...body].reverse()){sum+=Number(digit)*multiplier;multiplier=multiplier===7?2:multiplier+1}
  const n=11-sum%11, check=n===11?'0':n===10?'K':String(n)
  if(check!==value.at(-1))throw Error('INVALID_RUT')
  return body+'-'+check
}

export function normalizeSelfreg(input: unknown): Payload {
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('INVALID')
  const p=input as Record<string,unknown>
  const keys=[...fieldNames,'noticeVersion','consent']
  if(Object.keys(p).length!==keys.length||Object.keys(p).some(key=>!keys.includes(key)))throw Error('INVALID')
  for(const field of fieldNames)if(typeof p[field]!=='string'||/[\x00-\x1f\x7f]/.test(p[field]))throw Error('INVALID')
  const noticeVersion=p.noticeVersion
  if(p.consent!==true||typeof noticeVersion!=='string'||(noticeVersion!==syntheticNoticeVersion&&!approvedNoticePattern.test(noticeVersion)))throw Error('CONSENT_REQUIRED')
  const fields=p as unknown as Fields
  if(!/^\d{4}$/.test(fields.year))throw Error('INVALID_YEAR')
  const customer=customerPayload({full_name:fields.name,email:fields.email,mobile_e164:fields.phone})
  const vehicle=vehiclePayload({customer_id:'00000000-0000-4000-8000-000000000001',plate:fields.plate,make:fields.make,model:fields.model,model_year:Number(fields.year),odometer_km:parseKilometres(fields.mileage)})
  if(!customer.email||!customer.mobile_e164||!vehicle.plate||!vehicle.model_year)throw Error('INVALID')
  return {name:customer.full_name,rut:rutKey(fields.rut),phone:customer.mobile_e164,email:customer.email,plate:vehicle.plate,make:vehicle.make,model:vehicle.model,year:String(vehicle.model_year),mileage:vehicle.odometer_km===null?'':String(vehicle.odometer_km),consent:true,noticeVersion}
}
