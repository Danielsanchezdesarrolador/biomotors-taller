import { useEffect, useRef, useState, type FormEvent } from 'react'
import { CarFront, CircleCheck, ShieldCheck } from 'lucide-react'
import { approvedNoticePattern, emptyFields, isUUID, normalizeSelfreg, sha256, tokenPattern } from './contracts'
import { RegistrationFields } from './Fields'
import './selfreg.css'

const noticeVersion=import.meta.env.VITE_BT_SELFREG_NOTICE_VERSION??''
const noticeText=(import.meta.env.VITE_BT_SELFREG_NOTICE_TEXT??'').trim()
const dynamicNotice=import.meta.env.VITE_BT_SELFREG_WORKSHOP_NOTICE_ENABLED==='true'
const noticeApproved=import.meta.env.VITE_BT_SELFREG_NOTICE_APPROVED==='true'&&approvedNoticePattern.test(noticeVersion)&&noticeText.length>=200

function perimeterUrl(){
  try{
    const url=new URL(import.meta.env.VITE_BT_SELFREG_PERIMETER_URL??'')
    if(url.protocol==='https:'&&!url.username&&!url.password&&!url.search&&!url.hash&&url.pathname==='/client-selfreg')return url.href
  }catch{return null}
  return null
}

type PublishedNotice={name:string;version:string;hash:string;text:string}

export default function PublicRegistration({ token }: { token:string }) {
  const [published,setPublished]=useState<PublishedNotice|null>(null)
  const [refresh,setRefresh]=useState(0)
  const [noticeError,setNoticeError]=useState(false)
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
  useEffect(()=>{
    if(!dynamicNotice||!url||!tokenPattern.test(token))return
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),12000)
    let current=true
    setConsent(false);setPublished(null);setNoticeError(false)
    void fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',
      body:JSON.stringify({action:'notice',token}),signal:controller.signal})
      .then(async response=>{
        if(!response.ok)throw Error('NOTICE_UNAVAILABLE')
        const n=await response.json() as PublishedNotice
        if(typeof n.name!=='string'||!approvedNoticePattern.test(n.version)||typeof n.text!=='string'||await sha256(n.text)!==n.hash)
          throw Error('NOTICE_UNVERIFIED')
        if(current)setPublished(n)
      }).catch(()=>{if(current)setNoticeError(true)}).finally(()=>clearTimeout(timer))
    return ()=>{current=false;clearTimeout(timer);controller.abort()}
  },[refresh,token,url])
  const ready=dynamicNotice?published!==null:noticeApproved
  async function submit(event:FormEvent) {
    event.preventDefault()
    if(pending.current||receipt||!tokenPattern.test(token)||!ready||!url)return
    setError('')
    let payload
    try{payload=normalizeSelfreg({...fields,noticeVersion:published?.version??noticeVersion,consent})}catch{
      setError('Revisa el RUT, el contacto y los datos del vehículo. Debes confirmar el aviso para enviar.');return
    }
    const key=JSON.stringify([payload,published?.hash])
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
        body:JSON.stringify({version:dynamicNotice?2:1,token,requestId:attempt.current.id,payload,trap,...(published?{noticeHash:published.hash}:{})}),signal:controller.signal
      })
      if(!response.ok){
        if(dynamicNotice&&response.status===409){
          const problem=await response.json().catch(()=>null)
          if(problem?.error==='NOTICE_CHANGED'){
            attempt.current=null;setConsent(false);setPublished(null);setRefresh(n=>n+1)
            setError('El aviso cambió. Revísalo y confirma la nueva versión antes de enviar.')
            return
          }
        }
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
    <div className="selfreg-brand">{published?<strong>{published.name}</strong>:<img src="/brand/logo-horizontal.webp" alt="ByteTorque · Gestión de talleres" />}</div>
    <section className="selfreg-card">
      {!receipt&&<header className="selfreg-heading"><span><CarFront aria-hidden="true"/></span><div><h1>Registra tu solicitud de servicio</h1><p>Completa tus datos y los de tu vehículo. El taller revisará la solicitud.</p></div></header>}
      {!receipt&&ready&&<img className="selfreg-public-hero" src="/hero-workshop.webp" alt=""/>}
      {!tokenPattern.test(token)?<p role="alert">El enlace no está disponible. Solicita uno nuevo al taller.</p>
      :!ready||!url?<p role="status">{dynamicNotice&&!noticeError&&url?'Verificando el aviso de privacidad…':'El registro aún no está disponible. Contacta al taller.'}</p>
      :receipt?<div className="selfreg-received" role="status"><CircleCheck aria-hidden size={62}/><h2>Tu solicitud fue recibida correctamente.</h2>
        <p>El taller revisará tus datos.</p><p className="selfreg-received-note">Aún no estás registrado por completo.</p>
        <p>Comprobante: <code>{receipt}</code></p><a className="selfreg-primary" href="/">Volver al inicio</a></div>
      :<form onSubmit={submit}>
        <RegistrationFields value={fields} change={setFields} disabled={busy} grouped/>
        <input className="selfreg-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={e=>setTrap(e.target.value)}/>
        <section className="selfreg-public-notice"><h2><ShieldCheck aria-hidden size={20}/> Aviso de privacidad</h2>
          <details><summary>Leer aviso de tratamiento de datos</summary><p style={{whiteSpace:'pre-line'}}>{published?.text??noticeText}</p></details>
          <label className="selfreg-check"><input type="checkbox" required checked={consent} disabled={busy} onChange={e=>setConsent(e.target.checked)}/>
            <span>Acepto el aviso de privacidad y el tratamiento de mis datos personales.</span></label>
        </section>
        {error&&<p role="alert">{error}</p>}
        <button className="cp03-primary selfreg-primary" disabled={busy} type="submit">{busy?'Enviando…':'Enviar solicitud'}</button>
      </form>}
    </section>
    <footer className="selfreg-footer">Tecnología proporcionada por <img src="/brand/logo-horizontal.webp" alt="ByteTorque"/></footer>
  </main>
}
