import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ArrowLeft, Link2 } from 'lucide-react'
import {closedOperations,type SelfregOperations} from './operations'
import { RegistrationFields } from './Fields'
import { isUUID, normalizeSelfreg, selfregPath, sha256, type Fields, type Payload } from './contracts'
import './selfreg.css'

const LinkQr = import.meta.env.VITE_BT_WORKSHOP_PRIVACY_ENABLED==='true'?lazy(()=>import('./LinkQr')):null

type Link = { id:string;expires_at:string;revoked_at:string|null;uses:number;max_uses:number }
type Row = { id:string;workshopId:string;version:number;status:string;payload:Omit<Payload,'year'|'mileage'>&{year:number;mileage:number|null};createdAt:string }
type Match = { id:string;archived_at:string|null }
type Matches = { customers:(Match & {full_name:string})[]; vehicles:(Match & {customer_id:string;plate:string})[] }

const reasons: Record<string,string> = {
  SELFREG_DUPLICATE_REVIEW:'Hay una coincidencia. Selecciona expresamente la ficha existente y verifica la titularidad.',
  SELFREG_IDENTITY_CONFLICT:'El RUT corresponde a otra ficha o no coincide con la identidad registrada.',
  SELFREG_VEHICLE_CLIENT_MISMATCH:'La patente seleccionada no pertenece al cliente seleccionado.',
  SELFREG_REVIEW_EXPIRED:'El plazo de revisión de esta solicitud expiró.',
  SELFREG_CONFLICT:'La solicitud cambió. Carga la bandeja de nuevo para revisar su estado.',
  SELFREG_DISABLED:'Esta operación no está habilitada para el taller.',
  PLAN_CAPABILITY_REQUIRED:'Tu plan no permite incorporar clientes mediante enlace.',
}
export default function WorkshopRegistration({client, workshopId, userId, onBack, onAccepted, managedHistory=false}:{
  client:SupabaseClient; workshopId:string;userId:string;onBack:()=>void;onAccepted:()=>void;managedHistory?:boolean
}){
  const [operations,setOperations]=useState(closedOperations)
  const usePrivacyPermissions=Boolean(LinkQr)||managedHistory
  const issuingAllowed=operations.canIssue&&(!usePrivacyPermissions||import.meta.env.VITE_BT_CLIENT_SELFREG_ENABLED==='true')
  const [links,setLinks]=useState<Link[]>([])
  const [rows,setRows]=useState<Row[]>([])
  const [cursor,setCursor]=useState<{at:string;id:string}|null>(null)
  const [selection,setSelection]=useState<Row|null>(null)
  const [fields,setFields]=useState<Fields|null>(null)
  const [matches,setMatches]=useState<Matches|null>(null)
  const [customer,setCustomer]=useState('')
  const [vehicle,setVehicle]=useState('')
  const [confirmed,setConfirmed]=useState({contact:false,vehicle:false})
  const [generated,setGenerated]=useState('')
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const inFlight=useRef(false), live=useRef(true)
  const command=useRef<{key:string;id:string}|null>(null)
  async function rpc<T>(name:string,args:Record<string,unknown>){
    const reply=await client.rpc(name,{...args,w:workshopId})
    if(!live.current)throw Error('SELFREG_INACTIVE')
    if(reply.error)throw Error(/(?:SELFREG|PLAN|COMMERCIAL)_[A-Z0-9_]+/.exec(reply.error.message)?.[0]??'UNAVAILABLE')
    return reply.data as T
  }
  async function checked<T extends {actorId:string}>(name:string,args:Record<string,unknown>){
    const data=await rpc<T>(name,args)
    if(data?.actorId!==userId)throw Error('UNAVAILABLE')
    return data
  }
  async function refresh(page:{at:string;id:string}|null=null){
    const [dashboard,inbox,privacy]=await Promise.all([
      checked<{actorId:string;links:Link[]}>('bt_selfreg_dashboard',{}),
      checked<{actorId:string;rows:Row[]}>('bt_selfreg_list',{before_at:page?.at??null,before_id:page?.id??null}),
      usePrivacyPermissions?rpc<{workshopId:string;operations:SelfregOperations}>('bt_privacy_read',{}).catch(()=>null):null
    ])

    if(!Array.isArray(inbox.rows)||inbox.rows.length>25||inbox.rows.some(row=>row.workshopId!==workshopId||!isUUID(row.id)))throw Error('UNAVAILABLE')
    if(!Array.isArray(dashboard.links)||dashboard.links.some(link=>!isUUID(link.id)))throw Error('UNAVAILABLE')
    const confirmed=privacy?.workshopId===workshopId?privacy.operations:undefined
    const next=usePrivacyPermissions?{
      canRead:true,canIssue:confirmed?.canIssue===true,canAdmit:confirmed?.canAdmit===true,
      canReview:confirmed?.canReview===true,canRevoke:confirmed?.canRevoke===true,
    }:{canRead:true,canIssue:true,canAdmit:true,canReview:true,canRevoke:true}
    setOperations(next)
    if(!next.canIssue)setGenerated('')
    setLinks(dashboard.links)
    setRows(previous=>page?[...previous,...inbox.rows]:inbox.rows)
    const last=inbox.rows.at(-1)
    setCursor(inbox.rows.length===25&&last?{at:last.createdAt,id:last.id}:null)
  }
  async function act(callback:()=>Promise<void>){
    if(inFlight.current)return
    inFlight.current=true;setBusy(true);setError('');setMessage('')
    try{await callback()}catch(e){if(live.current){
      if((e as Error).message==='UNAVAILABLE'||(e as Error).message==='SELFREG_DENIED'){
        setOperations(closedOperations);setGenerated('');setLinks([]);setRows([]);setCursor(null);setSelection(null);setFields(null);setMatches(null)
      }
      setError(reasons[(e as Error).message]??'No se pudo confirmar la operación. Verifica permisos o actualiza la bandeja.')
    }}
    finally{inFlight.current=false;if(live.current)setBusy(false)}
  }
  useEffect(()=>{
    live.current=true
    void act(()=>refresh())
    return ()=>{live.current=false}
  },[client,workshopId,userId])
  async function issue(){
    if(!issuingAllowed)return
    const token=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
    const id=await rpc<string>('bt_selfreg_issue',{token_hash:await sha256(token),hours:24,max_uses:20})
    if(!isUUID(id))throw Error('UNAVAILABLE')
    setGenerated(window.location.origin+'/#'+selfregPath+'?t='+token)
    setMessage('Enlace creado. Compártelo con las personas de tu taller.')
    await refresh()
  }
  function select(row:Row){
    void act(async()=>{
      const reply=await checked<{actorId:string;matches:Matches}>('bt_selfreg_dashboard',{submission:row.id})
      if(!Array.isArray(reply.matches?.customers)||!Array.isArray(reply.matches?.vehicles))throw Error('UNAVAILABLE')
      const {name,rut,phone,email,plate,make,model,year,mileage}=row.payload
      setSelection(row);setFields({name,rut,phone,email,plate,make,model,year:String(year),mileage:mileage===null?'':String(mileage)})
      setMatches(reply.matches);setCustomer('');setVehicle('');setConfirmed({contact:false,vehicle:false});command.current=null
    })
  }
  function review(event:FormEvent){
    event.preventDefault()
    if(!operations.canReview||!selection||!fields||!confirmed.contact||!confirmed.vehicle)return
    void act(async()=>{
      const body=normalizeSelfreg({...fields,consent:true,noticeVersion:selection.payload.noticeVersion})
      const args={sid_request:selection.id,expected:selection.version,body,cid:customer||null,vid:vehicle||null,confirm_contact:true,confirm_vehicle:true}
      const key=JSON.stringify(args)
      if(command.current&&command.current.key!==key)throw Error('SELFREG_CONFLICT')
      command.current??={key,id:crypto.randomUUID()}
      const reply=await checked<{actorId:string;status:string;customerId:string;vehicleId:string}>('bt_selfreg_review',{...args,cmd:command.current.id})
      if(reply.status!=='accepted'||!isUUID(reply.customerId)||!isUUID(reply.vehicleId))throw Error('UNAVAILABLE')
      setSelection(null);setFields(null);command.current=null
      onAccepted();setMessage('Cliente y vehículo incorporados al directorio.')
      await refresh()
    })
  }
  const pending=rows.filter(row=>row.status==='pending')
  const historical=rows.filter(row=>row.status!=='pending')
  return <section className="selfreg-card selfreg-admin" aria-label="Registro de clientes">
    {!managedHistory&&<button className="cp03-secondary" onClick={onBack}><ArrowLeft size={16} aria-hidden="true"/> Volver a clientes y vehículos</button>}
    <header className="selfreg-heading"><span><Link2 aria-hidden="true"/></span><div><h1>Registro de clientes</h1><p>Consulta el historial y administra cada operación conforme a los permisos del taller.</p></div></header>
    {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
    {!selection?<><div className="selfreg-actions">
      <button className="cp03-primary" disabled={busy||!issuingAllowed} onClick={()=>void act(issue)}>Crear enlace de 24 horas</button>
      <button className="cp03-secondary" disabled={busy} onClick={()=>void act(()=>refresh())}>Actualizar bandeja</button>
    </div>
    {generated&&<label className="selfreg-link">Enlace para compartir
      <input readOnly value={generated} onFocus={e=>e.target.select()}/>
      <button className="cp03-secondary" onClick={()=>void navigator.clipboard.writeText(generated).then(()=>setMessage('Enlace copiado.'),()=>setError('Selecciona y copia el enlace manualmente.'))}>Copiar enlace</button>
    </label>}
    {generated&&LinkQr&&<Suspense fallback={<p>Preparando código QR…</p>}><LinkQr key={generated} value={generated}/></Suspense>}
    <h2>Enlaces recientes</h2>
    {links.length===0?<p>Sin enlaces disponibles.</p>:<ul className="selfreg-list">{links.map(link=>{
      const expired=Date.parse(link.expires_at)<=Date.now()
      const state=link.revoked_at?'Revocado':expired?'Vencido':link.uses>=link.max_uses?'Cupo agotado':'Activo'
      return <li key={link.id}><span>{state} · {link.uses}/{link.max_uses} usos · {new Date(link.expires_at).toLocaleString('es-CL')}</span>
        {!link.revoked_at&&!expired&&<button className="cp03-secondary" disabled={busy||!operations.canRevoke} onClick={()=>void act(async()=>{
          await rpc('bt_selfreg_revoke',{lid:link.id});setGenerated('');setMessage('Enlace revocado.');await refresh()
        })}>Revocar enlace</button>}</li>
    })}</ul>}
    <h2>Solicitudes pendientes</h2>
    {operations.canRead&&!operations.canReview&&<p role="status">Puedes consultar la bandeja. La incorporación de solicitudes no está habilitada.</p>}
    {!pending.length?<p>No hay solicitudes pendientes en esta página.</p>:<ul className="selfreg-list">{pending.map(row=><li key={row.id}><span>{row.payload.name} · {row.payload.plate}</span><button className="cp03-secondary" disabled={busy} onClick={()=>select(row)}>Revisar</button></li>)}</ul>}
    {historical.length>0&&<><h2>Solicitudes históricas</h2>
      <ul className="selfreg-list">{historical.map(row=><li key={row.id}>
        <span>{row.payload.name} · {row.payload.plate}</span><span>
          {row.status==='accepted'?'Incorporada':row.status==='rejected'?'Rechazada':row.status==='expired'?'Vencida':'Archivada'}
          {' · '}{new Date(row.createdAt).toLocaleDateString('es-CL')}</span>
      </li>)}</ul></>}
    {cursor&&<button className="cp03-secondary" disabled={busy} onClick={()=>void act(()=>refresh(cursor))}>Ver más solicitudes</button>}
    </>:fields&&<form onSubmit={review}>
      <h2>Revisar solicitud</h2>
      <RegistrationFields value={fields} change={setFields} disabled={busy}/>
      <fieldset className="selfreg-fields" disabled={busy}>
        <legend>Coincidencias del directorio</legend>
        <label>Cliente<select aria-label="Cliente" value={customer} onChange={e=>{setCustomer(e.target.value);setVehicle('')}}><option value="">Crear cliente nuevo</option>{matches?.customers.map(c=><option key={c.id} value={c.id} disabled={!!c.archived_at}>{c.full_name}{c.archived_at?' · archivado':''}</option>)}</select></label>
        <label>Vehículo<select aria-label="Vehículo" value={vehicle} onChange={e=>setVehicle(e.target.value)}><option value="">Crear vehículo nuevo</option>{matches?.vehicles.map(v=><option key={v.id} value={v.id} disabled={!!v.archived_at||v.customer_id!==customer}>{v.plate}{v.archived_at?' · archivado':''}</option>)}</select></label>
      </fieldset>
      <label className="selfreg-check"><input type="checkbox" required disabled={busy} checked={confirmed.contact} onChange={e=>setConfirmed({...confirmed,contact:e.target.checked})}/>Verifiqué la identidad y los datos de contacto.</label>
      <label className="selfreg-check"><input type="checkbox" required disabled={busy} checked={confirmed.vehicle} onChange={e=>setConfirmed({...confirmed,vehicle:e.target.checked})}/>Verifiqué que el vehículo corresponde a este cliente.</label>
      <div className="selfreg-actions"><button className="cp03-primary" type="submit" disabled={busy||!operations.canReview}>Aceptar e incorporar</button><button className="cp03-secondary" type="button" disabled={busy} onClick={()=>setSelection(null)}>Volver a solicitudes</button></div>
    </form>}
  </section>
}
