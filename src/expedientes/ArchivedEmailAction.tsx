import { useEffect, useState } from 'react'
import type { DocumentKind } from './contracts'
import type { FinalArchivePort } from './repository'

export const emailStateLabel: Record<string, string> = {
 accepted: 'Aceptado por el servicio de correo.',
 delivered: 'Entrega confirmada por el servicio de correo.',
 delayed: 'La entrega está demorada.',
 bounced: 'El buzón rechazó el mensaje.',
 complained: 'El destinatario marcó el mensaje como no deseado.',
 suppressed: 'El servicio de correo bloqueó esta entrega.',
 failed_review: 'La entrega requiere revisión.',
 unknown: 'Envío sin confirmar. Consulta su estado antes de tomar otra acción.',
 pending_confirmation: 'Solicitud en proceso. Puedes consultar su estado.',
 queued: 'Solicitud en espera.',
 failed: 'El envío fue bloqueado antes de contactar al servicio de correo.',
 not_requested: 'Todavía no hay un envío registrado.',
 mailbox_pending: 'El destinatario debe verificar su buzón y autorizar el envío. Consulta el estado cuando haya respondido.',
 mailbox_authorized: 'El destinatario autorizó el envío y verificó su buzón.',
 verification_limited: 'Se alcanzó el límite temporal de solicitudes de verificación.',
 proof_required: 'Falta verificar el buzón y autorizar el envío de este documento.',
}

export function ArchivedEmailAction({ repository, revisionId, kind }: {
 repository: FinalArchivePort; revisionId: string; kind: DocumentKind
}) {
 const [state, setState] = useState('')
 const [busy, setBusy] = useState(false)
 const [refresh, setRefresh] = useState(0)
 const [intent] = useState(() => crypto.randomUUID())

 useEffect(() => {
  let current = true
  void repository.emailStatus?.(revisionId, kind).then(result => {
   if (current) setState(result)
  }, () => {
   if (current) setState('unavailable')
  })
  return () => { current = false }
 }, [repository, revisionId, kind, refresh])

 async function send() {
  if (!repository.sendEmail || busy) return
  setBusy(true)
  try {
   setState(await repository.sendEmail(revisionId, kind, intent))
  } catch {
   setState('unknown')
  } finally {
   setBusy(false)
  }
 }

 return <div>
  {(state === 'not_requested' || state === 'queued' || state === 'mailbox_authorized' || state === 'proof_required') &&
   <button className="cp03-secondary" type="button" disabled={busy} onClick={() => void send()}>
    {state === 'queued' ? 'Continuar solicitud' : state === 'mailbox_authorized' ? 'Enviar PDF original' : 'Solicitar autorización de envío'}
   </button>}
  <button className="cp03-secondary" type="button" disabled={busy} onClick={() => setRefresh(value => value + 1)}>
   Consultar estado del correo
  </button>
  <p role="status">{busy ? 'Verificando autorización…' :
   emailStateLabel[state] ?? (state ? 'No se pudo consultar el estado del correo.' : '')}</p>
 </div>
}
