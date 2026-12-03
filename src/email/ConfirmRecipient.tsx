import { useState } from 'react'
import './confirmRecipient.css'

const purposes: Record<string,string> = {
 verified_quote:'la cotización original',
 verified_report:'el informe de ejecución original',
 verified_handover:'la constancia de entrega original',
 verified_receipt:'la confirmación de recepción de tu solicitud',
}

function confirmEndpoint() {
 try {
  const url = new URL(import.meta.env.VITE_BT_EMAIL_CONFIRM_URL ?? '')
  if (url.protocol==='https:' && url.pathname==='/functions/v1/bt-email-confirm' &&
      !url.search && !url.hash && !url.username && !url.password) return url.href
 } catch { /* Configuration is closed. */ }
 return null
}

export default function ConfirmRecipient({token}: {token:string}) {
 const [state,setState]=useState('')
 const [accepted,setAccepted]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const endpoint=confirmEndpoint()
 const purpose=purposes[state]
 const invalid=!endpoint||!/^[A-Za-z0-9_-]{43}$/.test(token)

 async function act(action:'verify'|'authorize') {
  if (!endpoint||invalid||busy||(action==='authorize'&&!accepted)) return
  setBusy(true)
  setError('')
  try {
   const response=await fetch(endpoint,{
    method:'POST',redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    signal:AbortSignal.timeout(8000),headers:{'Content-Type':'application/json'},
    body:JSON.stringify({token,action,...(action==='authorize'?{terms:'BT-EMAIL-COMMUNICATION-1'}:{})}),
   })
   if (response.status===404) {setError('El enlace ya no está disponible.');return}
   if (!response.ok) throw Error('EMAIL_CONFIRM_UNAVAILABLE')
   const result=await response.json()
   if (result?.state!=='authorized'&&!purposes[result?.state]) throw Error('EMAIL_CONFIRM_RESPONSE')
   setState(result.state)
  } catch {setError('No se pudo confirmar la solicitud. Intenta nuevamente.')}
  finally {setBusy(false)}
 }

 return <main className="email-recipient-confirmation">
   <h1>Confirmar correo</h1>
   {invalid?<p role="status">El enlace no está disponible.</p>:
    state==='authorized'?<p role="status">Autorización registrada. Puedes cerrar esta página.</p>:
    purpose?<section aria-label="Autorización de envío">
     <p>Buzón verificado. El taller solicita autorización para enviarte {purpose} a este correo.</p>
     <label><input type="checkbox" checked={accepted} disabled={busy} onChange={event=>setAccepted(event.target.checked)}/> Autorizo este único envío a mi buzón.</label>
     <button type="button" className="cp03-primary" disabled={!accepted||busy} onClick={()=>void act('authorize')}>Autorizar envío</button>
    </section>:<section aria-label="Verificación de buzón">
     <p>Confirma que puedes acceder al correo que recibió este enlace.</p>
     <button type="button" className="cp03-primary" disabled={busy} onClick={()=>void act('verify')}>Verificar mi buzón</button>
    </section>}
   {error&&<p role="alert">{error}</p>}
 </main>
}
