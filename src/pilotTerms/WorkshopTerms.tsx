import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { FileCheck2, Download } from 'lucide-react'
import type { AuthController } from '../auth/controller'
import { contractRpc, download, receipt, verifyOffer, type HistoryRow, type Offer, type State } from './repository'
import './pilotTerms.css'

const documents = [
  ['terms', 'Contrato SaaS y mandato de tratamiento', 'contrato-y-mandato.txt'],
  ['annex', 'Anexo de proveedores y tratamiento', 'anexo.txt'],
  ['order', 'Ficha de la oferta', 'oferta.txt'],
] as const

export default function WorkshopTerms({ controller, workshop, owner, onAccepted, children }: {
  controller: AuthController; workshop: string; owner: boolean; onAccepted: () => void; children: ReactNode
}) {
  const [state, setState] = useState<State | null>(null)
  const [acceptance, setAcceptance] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [details, setDetails] = useState(false)
  const [history, setHistory] = useState<HistoryRow[] | null>(null)
  const mounted = useRef(false)
  const active = useRef(false)
  const readEpoch = useRef(0)
  const notifyAccepted = useRef(onAccepted)
  useEffect(() => { notifyAccepted.current = onAccepted }, [onAccepted])

  const reload = useCallback(async (): Promise<State> => {
    const read = ++readEpoch.current
    const next = await contractRpc<State>(controller, 'bt_pilot_terms_state', { w: workshop })
    if (next?.workshopId !== workshop || !['off', 'required', 'delivery_pending', 'accepted', 'profile_changed'].includes(next.status)) throw Error('SCOPE')
    if (next.offer) await verifyOffer(next.offer)
    if (mounted.current && read === readEpoch.current) {
      setState(next)
      setAcceptance(prior => next.offer?.id === prior ? prior : null)
    }
    return next
  }, [controller, workshop])

  useEffect(() => {
    mounted.current = true
    void reload().catch(() => {
      if (mounted.current) setMessage('No pudimos comprobar el estado del contrato.')
    })
    return () => { mounted.current = false; readEpoch.current++ }
  }, [reload])

  useEffect(() => {
    if (!state || (!state.onboarding && !['delivery_pending', 'profile_changed'].includes(state.status))) return
    let waiting = false
    let disposed = false
    const refresh = () => {
      if (document.visibilityState !== 'visible' || active.current || waiting) return
      waiting = true
      void reload().then(next => {
        if (!disposed && next.status === 'accepted') notifyAccepted.current()
      }).catch(() => {}).finally(() => { waiting = false })
    }
    const timer = window.setInterval(refresh, 8000)
    window.addEventListener('focus', refresh)
    return () => {
      disposed = true
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [reload, state?.status, state?.onboarding])

  useEffect(() => {
    const refresh = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== workshop) return
      void reload().catch(() => { if (mounted.current) setMessage('No pudimos actualizar las condiciones.') })
    }
    window.addEventListener('bt:workshop-privacy-saved', refresh)
    return () => window.removeEventListener('bt:workshop-privacy-saved', refresh)
  }, [reload, workshop])

  async function execute(work: () => Promise<void>, error = 'No se pudo confirmar la operación. Vuelve a intentarlo.') {
    if (active.current) return
    active.current = true
    setBusy(true)
    setMessage('')
    try { await work() } catch { if (mounted.current) setMessage(error) }
    finally { active.current = false; if (mounted.current) setBusy(false) }
  }

  function accept(offer: Offer) {
    void execute(async () => {
      if (acceptance !== offer.id) return
      let acknowledged = false
      try {
        const result = await contractRpc<string>(controller, 'bt_pilot_terms_accept', {
          w: workshop, offer: offer.id, version: offer.version, terms_sha: offer.termsSha,
          annex_sha: offer.annexSha, order_sha: offer.orderSha, affirmative: true, authority: true,
        })
        acknowledged = typeof result === 'string' && result.length > 0
      } catch { /* A lost acknowledgement is resolved by an authoritative read. */ }
      const next = await reload()
      if (!acknowledged && (next.version !== offer.version || !['accepted', 'delivery_pending'].includes(next.status)))
        throw Error('NOT_RECORDED')
      if (!mounted.current) return
      setAcceptance(null)
      if (next.status === 'accepted') onAccepted()
    }, 'No se pudo confirmar la aceptación. Revisa la versión vigente y vuelve a intentarlo.')
  }

  function loadHistory() {
    setDetails(true)
    void execute(async () => {
      const rows = await contractRpc<HistoryRow[]>(controller, 'bt_pilot_terms_receipts', { w: workshop })
      if (!Array.isArray(rows)) throw Error('RECEIPTS')
      if (mounted.current) setHistory(rows)
    })
  }

  if (state?.status === 'off') return children
  const required = state && state.status !== 'accepted'
  const gate = required && state.enforced
  const showCard = !state || required || details
  return <>
    <div className="bt-terms-toolbar" hidden={showCard}>
      {owner && <button id="bt-workshop-terms-receipts" type="button" onClick={loadHistory}>Comprobantes del contrato</button>}
    </div>
    {showCard && <section className="bt-terms-card" aria-labelledby="bt-terms-title">
      <header><FileCheck2 aria-hidden="true" /><div>
        <h1 id="bt-terms-title" tabIndex={-1}>Contrato del taller</h1>
        {state?.version && <p>Versión {state.version}</p>}
      </div></header>
      {!state && !message && <p role="status">Consultando el estado del contrato…</p>}
      {state?.status === 'profile_changed' && <p>El perfil del taller cambió. Revisa los datos empresariales para actualizar las condiciones.</p>}
      {state?.status === 'delivery_pending' && <p>Tu aceptación quedó registrada. Puedes guardar el comprobante. El sistema actualizará el estado cuando se confirme la remisión.</p>}
      {state?.onboarding === 'profile_required' && <p>Completa los datos empresariales en Mi taller para ver las condiciones.</p>}
      {state?.onboarding === 'release_required' && <p>Las condiciones generales todavía no están publicadas.</p>}
      {state?.status === 'required' && !state.offer && !['profile_required', 'release_required'].includes(state.onboarding ?? '') &&
        <p>El representante propietario del taller debe revisar y aceptar las condiciones.</p>}
      {state?.status === 'accepted' && <p>El contrato vigente está confirmado.</p>}
      {state?.offer && <>
        <p>Lee y guarda los documentos completos. La aceptación corresponde al taller.</p>
        {documents.map(([key, label, file]) => <details key={key}>
          <summary>{label}</summary>
          <div className="bt-terms-text" tabIndex={0} aria-label={label}>{state.offer?.[key]}</div>
          <button type="button" onClick={() => state.offer && download(state.offer[key], file)}><Download size={16} aria-hidden="true" /> Descargar</button>
        </details>)}
        <label className="bt-terms-consent">
          <input type="checkbox" checked={acceptance === state.offer.id} disabled={busy}
            onChange={event => setAcceptance(event.target.checked ? state.offer?.id ?? null : null)} />
          Declaro que estoy facultado para representar al taller y acepto el contrato, el mandato, el anexo y la oferta indicados.
        </label>
        <button className="bt-terms-primary" type="button" disabled={busy || acceptance !== state.offer.id}
          onClick={() => state.offer && accept(state.offer)}>Aceptar y comenzar</button>
      </>}
      <div className="bt-terms-actions">
        <button type="button" disabled={busy} onClick={() => void execute(async () => {
          const next = await reload()
          if (next.status === 'accepted') onAccepted()
        })}>Actualizar estado</button>
        {owner && !details && <button type="button" disabled={busy} onClick={loadHistory}>Ver comprobantes</button>}
        {details && <button type="button" onClick={() => setDetails(false)}>Cerrar comprobantes</button>}
      </div>
      {details && history && <ul className="bt-terms-history">{history.map(row => <li key={row.id}>
        <div><strong>{row.version}</strong><span>{new Date(row.acceptedAt).toLocaleString('es-CL')} · {row.delivered ? 'Remisión confirmada' : 'Remisión pendiente'}</span></div>
        <button type="button" disabled={busy} onClick={() => void execute(async () => {
          const saved = await receipt(controller, workshop, row.id)
          if (mounted.current) download(saved.contents, 'comprobante-del-taller.json', 'application/json')
        })}>Descargar comprobante</button>
      </li>)}</ul>}
      {message && <p role="alert">{message}</p>}
      {gate && <p>La configuración y las consultas siguen disponibles. Las escrituras operativas están restringidas hasta confirmar el contrato.</p>}
    </section>}
    {children}
  </>
}
