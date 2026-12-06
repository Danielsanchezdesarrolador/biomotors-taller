import { useEffect, useRef, useState } from 'react'
import type { DocumentKind } from './contracts'
import type { FinalArchivePort } from './repository'
import './archivedEmailAction.css'

const authorization = 'Autorización de envío'
const verification = 'Verificación del destinatario'
const dispatch = 'Envío del PDF'
const delivery = 'Entrega del PDF'
type EmailView = {stage: string; detail: string; action?: string; tone?: 'error' | 'confirmed'}

const emailViews: Record<string, EmailView> = {
 not_requested: {stage:authorization, detail:'Todavía no hay una solicitud o envío vigente. Solicita autorización para que el destinatario pueda verificar su buzón.', action:'Solicitar autorización de envío'},
 proof_required: {stage:authorization, detail:'Falta una autorización vigente para este documento. El PDF sigue pendiente de envío.', action:'Solicitar autorización de envío'},
 verification_limited: {stage:authorization, detail:'Se alcanzó el límite temporal de solicitudes de verificación. Inténtalo más tarde.', tone:'error'},
 mailbox_pending: {stage:verification, detail:'Solicitud registrada. Falta que el destinatario verifique su buzón y autorice el envío. Consulta el estado tras su respuesta.'},
 mailbox_authorized: {stage:verification, detail:'El servidor confirmó la verificación del buzón y la autorización. Ya puedes enviar el PDF original.', action:'Enviar PDF original', tone:'confirmed'},
 queued: {stage:dispatch, detail:'La solicitud de envío figura en cola. Continúa la operación existente o consulta su estado.', action:'Continuar solicitud'},
 pending_confirmation: {stage:dispatch, detail:'La solicitud está en proceso. Consulta el estado para conocer el resultado.'},
 unknown: {stage:dispatch, detail:'Envío sin confirmar. Consulta el estado antes de tomar otra acción.'},
 accepted: {stage:dispatch, detail:'El servicio de correo aceptó el mensaje con el PDF. La entrega al buzón sigue pendiente de confirmación.'},
 delivered: {stage:delivery, detail:'El servicio de correo confirmó la entrega del PDF al buzón.', tone:'confirmed'},
 delayed: {stage:delivery, detail:'El servicio de correo informa que la entrega está demorada.'},
 bounced: {stage:delivery, detail:'El buzón rechazó el mensaje.', tone:'error'},
 complained: {stage:delivery, detail:'El destinatario marcó el mensaje como no deseado.', tone:'error'},
 suppressed: {stage:delivery, detail:'El servicio de correo bloqueó esta entrega.', tone:'error'},
 failed_review: {stage:delivery, detail:'La entrega requiere revisión.', tone:'error'},
 failed: {stage:dispatch, detail:'El envío fue bloqueado antes de contactar al servicio de correo.', tone:'error'},
}

export function ArchivedEmailAction({ repository, revisionId, kind }: {
 repository: FinalArchivePort; revisionId: string; kind: DocumentKind
}) {
 const [state, setState] = useState('')
 const [busy, setBusy] = useState(false)
 const [refresh, setRefresh] = useState(0)
 const [intent] = useState(() => crypto.randomUUID())
 const epoch = useRef(0)
 const sending = useRef(false)

 useEffect(() => {
  const current = ++epoch.current
  setState('')
  void repository.emailStatus?.(revisionId, kind).then(result => {
   if (current === epoch.current) setState(result)
  }, () => {
   if (current === epoch.current) setState('unavailable')
  })
  return () => { epoch.current++ }
 }, [repository, revisionId, kind, refresh])

 async function send() {
  if (!repository.sendEmail || sending.current) return
  const current = epoch.current
  sending.current = true
  setBusy(true)
  try {
   const result = await repository.sendEmail(revisionId, kind, intent)
   if (current === epoch.current) setState(result)
  } catch {
   if (current === epoch.current) setState('unknown')
  } finally {
   sending.current = false
   setBusy(false)
  }
 }

 const view = Object.hasOwn(emailViews, state) ? emailViews[state] : undefined
 return <section className="bt-archive-email" aria-label="Correo del documento">
  <div className="bt-archive-email-status" data-tone={busy?undefined:view?.tone} role="status">
   <strong>{view?.stage ?? 'Estado del correo'}</strong>
   <p>{busy ? 'Consultando la solicitud…' : view?.detail ??
    (state ? 'No se pudo consultar el estado del correo.' : 'Consultando estado del correo…')}</p>
  </div>
  <div className="bt-archive-email-actions">
   {view?.action && <button className="cp03-secondary" type="button" disabled={busy} onClick={() => void send()}>{view.action}</button>}
   <button className="cp03-secondary" type="button" disabled={busy||!state} onClick={() => setRefresh(value => value + 1)}>
    Consultar estado del correo
   </button>
  </div>
 </section>
}
