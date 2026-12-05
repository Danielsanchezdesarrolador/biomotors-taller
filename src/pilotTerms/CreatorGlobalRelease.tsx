import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { AuthController } from '../auth/controller'
import { contractRpc, digest } from './repository'
import './pilotTerms.css'

const documents = [
  ['terms', 'Contrato y mandato'],
  ['annex', 'Anexo de proveedores'],
  ['commercial', 'Condiciones comerciales generales'],
] as const

export default function CreatorGlobalRelease({ controller }: { controller: AuthController }) {
  const [active, setActive] = useState<string | null | undefined>(undefined)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const sequence = useRef(0)
  const inFlight = useRef(false)

  useEffect(() => {
    const epoch = ++sequence.current
    setActive(undefined)
    void contractRpc<string | null>(controller, 'bt_pilot_terms_global_release', {}).then(version => {
      if (sequence.current === epoch) setActive(version)
    }).catch(() => {
      if (sequence.current === epoch) setMessage('No se pudo confirmar la versión general vigente.')
    })
    return () => { sequence.current++ }
  }, [controller])

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active === undefined || inFlight.current) return
    const epoch = sequence.current
    const form = event.currentTarget
    const submitted = new FormData(form)
    if (submitted.get('approved') !== 'on') return
    inFlight.current = true
    setBusy(true)
    setMessage('')
    try {
      const values = await Promise.all(documents.map(async ([key]) => {
        const file = submitted.get(key)
        if (!(file instanceof File) || !file.size || file.size > 262144) throw Error('DOCUMENT')
        const value = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(await file.arrayBuffer())
        if (value.startsWith('\uFEFF') || value.includes('\0') || !value.trim()) throw Error('DOCUMENT')
        return value
      }))
      const sums = await Promise.all(values.map(digest))
      if (epoch !== sequence.current) return
      const v = String(submitted.get('v'))
      const result = await contractRpc<string>(controller, 'bt_pilot_terms_publish_global_release', {
        v, expected: active, terms: values[0], annex: values[1], commercial: values[2],
        hashes: { terms: sums[0], annex: sums[1], commercial: sums[2] },
        approval: submitted.get('approval'), notice_template: submitted.get('notice_template') || null,
        document_email: submitted.get('document_email') === 'on',
      })
      if (result !== v) throw Error('UNCONFIRMED')
      if (epoch === sequence.current) {
        setActive(result)
        setMessage('Versión general publicada.')
        form.reset()
      }
    } catch {
      if (epoch === sequence.current) setMessage('Publicación sin confirmar. Consulta nuevamente la versión vigente antes de reintentar.')
    } finally {
      inFlight.current = false
      if (epoch === sequence.current) setBusy(false)
    }
  }

  return <section className="bt-terms-card" aria-labelledby="bt-global-release">
    <h2 id="bt-global-release">Condiciones generales</h2>
    {active !== undefined && <p>{active ? 'Versión vigente ' + active : 'Sin versión publicada'}</p>}
    <form onSubmit={event => void publish(event)}>
      <fieldset disabled={busy || active === undefined}>
        <label>Versión <input name="v" required maxLength={48} pattern="[A-Za-z0-9][A-Za-z0-9._\-]{0,47}" /></label>
        <label>Referencia de aprobación <input name="approval" required minLength={6} maxLength={160} /></label>
        <label>Versión de plantilla de privacidad aprobada <input name="notice_template" maxLength={50} /></label>
        {documents.map(([key, label]) => <label key={key}>{label} <input name={key} type="file" accept=".txt,.md" required /></label>)}
        <label><input name="document_email" type="checkbox" /> La aprobación incluye aprovisionar correo documental en talleres nuevos elegibles.</label>
        <label><input name="approved" type="checkbox" required /> Confirmo que la aprobación corresponde a estos archivos exactos.</label>
        <button type="submit">Publicar versión general</button>
      </fieldset>
    </form>
    {message && <p role="status">{message}</p>}
  </section>
}
