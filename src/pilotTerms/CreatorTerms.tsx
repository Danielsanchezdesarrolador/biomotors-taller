import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { AuthController } from '../auth/controller'
import { contractRpc, download, receipt } from './repository'
import './pilotTerms.css'

type CreatorState = { currentOffer: string | null; version?: string; receiptId?: string | null; delivered?: boolean; enforced?: boolean }
const documentFields = [['terms', 'Contrato y mandato'], ['annex', 'Anexo de proveedores'], ['purchase_order', 'Ficha de oferta']] as const

export default function CreatorTerms({ controller, workshop }: { controller: AuthController; workshop: string }) {
  const [state, setState] = useState<CreatorState | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const mounted = useRef(false)
  const pending = useRef(false)

  const reload = useCallback(async () => {
    const value = await contractRpc<CreatorState>(controller, 'bt_pilot_terms_creator_state', { w: workshop })
    if (!value || !(value.currentOffer === null || typeof value.currentOffer === 'string')) throw Error('STATE')
    if (mounted.current) { setState(value); setConfirm(false) }
  }, [controller, workshop])

  useEffect(() => {
    mounted.current = true
    void reload().catch(() => { if (mounted.current) setMessage('No se pudo validar el acceso contractual.') })
    return () => { mounted.current = false }
  }, [reload])

  async function execute(work: () => Promise<void>) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setMessage('')
    try { await work() } catch {
      if (mounted.current) setMessage('Operación sin confirmación. Actualiza el estado antes de reintentar.')
    } finally { pending.current = false; if (mounted.current) setBusy(false) }
  }

  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!state || !confirm) return
    const form = event.currentTarget
    const data = new FormData(form)
    const files = documentFields.map(([name]) => data.get(name))
    void execute(async () => {
      const docs = await Promise.all(files.map(async file => {
        if (!(file instanceof File) || !file.size || file.size > 262144) throw Error('DOCUMENT')
        const bytes = new Uint8Array(await file.arrayBuffer())
        const text = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(bytes)
        if (text.startsWith('\uFEFF') || text.includes('\0')) throw Error('DOCUMENT')
        return text
      }))
      await contractRpc(controller, 'bt_pilot_terms_publish', {
        w: workshop, expected: state.currentOffer, representative: data.get('representative'),
        version: data.get('version'), approval: data.get('approval'),
        terms: docs[0], annex: docs[1], purchase_order: docs[2],
      })
      await reload()
      if (mounted.current) { setMessage('Oferta disponible para el representante.'); form.reset() }
    })
  }

  return <section className="bt-terms-card" aria-labelledby="bt-creator-terms">
    <h2 id="bt-creator-terms">Contratación del taller</h2>
    {state?.currentOffer && <p>Oferta {state.version} · {state.receiptId ? 'Aceptada por el representante' : 'Aceptación pendiente'}</p>}
    <button type="button" disabled={busy} onClick={() => void execute(reload)}>Actualizar estado contractual</button>
    {state?.receiptId && <>
      <p>{state.delivered ? 'Remisión comprobada' : 'Remisión automática pendiente'}</p>
      <button type="button" disabled={busy} onClick={() => void execute(async () => {
        const saved = await receipt(controller, workshop, state.receiptId!, true)
        if (mounted.current) download(saved.contents, 'confirmacion-contractual.json', 'application/json')
      })}>Descargar confirmación escrita</button>
    </>}
    {state && <details>
      <summary>{state.currentOffer ? 'Preparar una nueva versión' : 'Registrar oferta aprobada'}</summary>
      <form onSubmit={publish}>
        <label className="bt-terms-field">Versión <input name="version" required maxLength={80} /></label>
        <label className="bt-terms-field">ID de la cuenta propietaria facultada <input name="representative" required maxLength={36} /></label>
        <label className="bt-terms-field">Referencia privada de la aprobación
          <input name="approval" required maxLength={160} />
        </label>
        {documentFields.map(([name, title]) => <label className="bt-terms-field" key={name}>{title}
          <input type="file" accept=".txt,.md,text/plain" name={name} required />
        </label>)}
        <label className="bt-terms-consent"><input type="checkbox" checked={confirm}
          onChange={event => setConfirm(event.target.checked)} />Confirmo los textos aprobados, la oferta efectiva y la facultad del representante.</label>
        <button className="bt-terms-primary" disabled={busy || !confirm}>Registrar versión</button>
      </form>
    </details>}
    {message && <p role="status">{message}</p>}
  </section>
}
