import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CarFront } from 'lucide-react'
import { approvedNoticePattern, emptyFields, isUUID, normalizeSelfreg, tokenPattern } from './contracts'
import { RegistrationFields } from './Fields'
import './selfreg.css'

const noticeVersion=import.meta.env.VITE_BT_SELFREG_NOTICE_VERSION??''
const noticeText=(import.meta.env.VITE_BT_SELFREG_NOTICE_TEXT??'').trim()
const noticeApproved=import.meta.env.VITE_BT_SELFREG_NOTICE_APPROVED==='true'&&approvedNoticePattern.test(noticeVersion)&&noticeText.length>=200

function perimeterUrl(){
  try{
    const url=new URL(import.meta.env.VITE_BT_SELFREG_PERIMETER_URL??'')
    if(url.protocol==='https:'&&!url.username&&!url.password&&!url.search&&!url.hash&&url.pathname==='/client-selfreg')return url.href
  }catch{return null}
  return null
}

export default function PublicRegistration({ token }: { token:string }) {
  const [fields,setFields]=useState(emptyFields)
  const [consent,setConsent]=useState(false)
  const [trap,setTrap]=useState('')
  const [busy,setBusy]=useState(false)
  const [receipt,setReceipt]=useState('')
  const [error,setError]=useState('')
  const attempt=useRef<{payload:string;id:string}|null>(null)
  const pending=useRef<AbortController|null>(null)
  useEffect(()=>()=>pending.current?.abort(),[])
  const url=perimeterUrl()
  async function submit(event:FormEvent) {
    event.preventDefault()
    if(pending.current||receipt||!tokenPattern.test(token)||!noticeApproved||!url)return
    setError('')
    let payload
    try{payload=normalizeSelfreg({...fields,noticeVersion,consent})}catch{
      setError('Revisa el RUT, el contacto y los datos del vehículo. Debes confirmar el aviso para enviar.');return
    }
    const key=JSON.stringify(payload)
    if(attempt.current&&attempt.current.payload!==key){
      setError('El envío anterior aún no se confirma. Restablece esos datos o consulta al taller antes de enviar otra solicitud.');return
    }
    attempt.current??={payload:key,id:crypto.randomUUID()}
    const controller=new AbortController()
    pending.current=controller;setBusy(true)
    const timer=setTimeout(()=>controller.abort(),12000)
    try{
      const response=await fetch(url,{
        method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',credentials:'omit',redirect:'error',
        body:JSON.stringify({version:1,token,requestId:attempt.current.id,payload,trap}),signal:controller.signal
      })
      if(!response.ok){
        setError(response.status===429?'El registro está temporalmente ocupado. Inténtalo más tarde.':'No se pudo confirmar el envío. Revisa el enlace o contacta al taller.')
        return
      }
      const value=await response.json()
      if(value.status!=='received'||!isUUID(value.receipt))throw Error('UNCONFIRMED')
      setReceipt(value.receipt);setFields(emptyFields);attempt.current=null
    }catch{setError('Aún no pudimos confirmar el envío. Puedes reintentar con los mismos datos.')}
    finally{clearTimeout(timer);pending.current=null;setBusy(false)}
  }
  return <main className="selfreg-public">
    <div className="selfreg-brand"><img src="/brand/logo-horizontal.webp" alt="ByteTorque · Gestión de talleres" /></div>
    <section className="selfreg-card">
      <header className="selfreg-heading"><span><CarFront aria-hidden="true"/></span><div><h1>Registra tu vehículo</h1><p>Envía tus datos para que el taller revise tu solicitud.</p></div></header>
      {!tokenPattern.test(token)?<p role="alert">El enlace no está disponible. Solicita uno nuevo al taller.</p>
      :!noticeApproved||!url?<p role="status">El registro aún no está disponible. Contacta al taller.</p>
      :receipt?<div role="status"><h2>Solicitud recibida</h2><p>Tu taller revisará los datos antes de incorporarlos.</p><p>Comprobante: <code>{receipt}</code></p></div>
      :<form onSubmit={submit}>
        <RegistrationFields value={fields} change={setFields} disabled={busy}/>
        <input className="selfreg-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={e=>setTrap(e.target.value)}/>
        <details><summary>Aviso de tratamiento de datos</summary><p style={{whiteSpace:'pre-line'}}>{noticeText}</p></details>
        <label className="selfreg-check"><input type="checkbox" required checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/><span>Autorizo al taller que compartió este enlace a revisar estos datos para gestionar mi ficha y la de mi vehículo.</span></label>
        {error&&<p role="alert">{error}</p>}
        <button className="cp03-primary selfreg-primary" disabled={busy} type="submit">{busy?'Enviando…':'Enviar solicitud'}</button>
      </form>}
    </section>
  </main>
}
