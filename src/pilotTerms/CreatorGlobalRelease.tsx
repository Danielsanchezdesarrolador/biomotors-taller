import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { AuthController } from '../auth/controller'
import { contractRpc, digest } from './repository'
import './pilotTerms.css'

const documents = [
  ['terms', 'Contrato y mandato', 'Texto del contrato SaaS y del mandato de tratamiento.'],
  ['annex', 'Anexo de proveedores', 'Texto del anexo de proveedores y tratamiento.'],
  ['commercial', 'Condiciones comerciales generales', 'Texto de las condiciones comerciales.'],
] as const

type DocumentKey = typeof documents[number][0]
type ReleaseDocument = { name: string; text: string; sha256: string }
type Review = {
  version: string
  approval: string
  noticeTemplate: string | null
  documentEmail: boolean
  documents: Record<DocumentKey, ReleaseDocument>
}

export default function CreatorGlobalRelease({ controller }: { controller: AuthController }) {
  const [active, setActive] = useState<string | null | undefined>(undefined)
  const [message, setMessage] = useState<{text: string; error: boolean} | null>(null)
  const [busy, setBusy] = useState(false)
  const [review, setReview] = useState<Review | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const sequence = useRef(0)
  const inFlight = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const reviewTitle = useRef<HTMLHeadingElement>(null)
  const editTitle = useRef<HTMLLegendElement>(null)

  useEffect(() => {
    const epoch = ++sequence.current
    setActive(undefined)
    setReview(null)
    setConfirmed(false)
    setMessage(null)
    void contractRpc<string | null>(controller, 'bt_pilot_terms_global_release', {}).then(version => {
      if (sequence.current === epoch) setActive(version)
    }).catch(() => {
      if (sequence.current === epoch) setMessage({text:'No se pudo confirmar la versión general vigente.', error:true})
    })
    return () => { sequence.current++ }
  }, [controller])

  useEffect(() => { if (review) reviewTitle.current?.focus() }, [review])

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active === undefined || inFlight.current) return
    const epoch = sequence.current
    const submitted = new FormData(event.currentTarget)
    const documentEmail = submitted.get('document_email')
    if (documentEmail !== 'included' && documentEmail !== 'excluded') return
    inFlight.current = true
    setBusy(true)
    setMessage(null)
    setConfirmed(false)
    try {
      const entries = await Promise.all(documents.map(async ([key, label]) => {
        const file = submitted.get(key)
        try {
          if (!(file instanceof File) || !file.size || file.size > 262144) throw Error()
          const text = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true }).decode(await file.arrayBuffer())
          if (text.startsWith('\uFEFF') || text.includes('\0') || !text.trim()) throw Error()
          return [key, {name:file.name, text, sha256:await digest(text)}] as const
        } catch {
          throw Error(label + ': selecciona un archivo UTF-8 sin BOM, con contenido y de hasta 256 KiB.')
        }
      }))
      if (epoch !== sequence.current) return
      setReview({
        version: String(submitted.get('v')),
        approval: String(submitted.get('approval')),
        noticeTemplate: String(submitted.get('notice_template') || '') || null,
        documentEmail: documentEmail === 'included',
        documents: Object.fromEntries(entries) as Review['documents'],
      })
    } catch (error) {
      if (epoch === sequence.current) setMessage({text:error instanceof Error ? error.message : 'Revisa los archivos seleccionados.', error:true})
    } finally {
      inFlight.current = false
      if (epoch === sequence.current) setBusy(false)
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (active === undefined || !review || !confirmed || inFlight.current) return
    const epoch = sequence.current
    const { version, approval, noticeTemplate, documentEmail, documents: {terms, annex, commercial} } = review
    inFlight.current = true
    setBusy(true)
    setMessage(null)
    try {
      const result = await contractRpc<string>(controller, 'bt_pilot_terms_publish_global_release', {
        v:version, expected:active, terms:terms.text, annex:annex.text, commercial:commercial.text,
        hashes:{terms:terms.sha256, annex:annex.sha256, commercial:commercial.sha256},
        approval, notice_template:noticeTemplate, document_email:documentEmail,
      })
      if (result !== version) throw Error('UNCONFIRMED')
      if (epoch === sequence.current) {
        setActive(result)
        setReview(null)
        setConfirmed(false)
        setMessage({text:'Versión general publicada.', error:false})
        form.current?.reset()
      }
    } catch {
      if (epoch === sequence.current) {
        setConfirmed(false)
        setMessage({text:'Publicación sin confirmar. Consulta nuevamente la versión vigente antes de reintentar.', error:true})
      }
    } finally {
      inFlight.current = false
      if (epoch === sequence.current) setBusy(false)
    }
  }

  return <section className="bt-terms-card bt-release" aria-labelledby="bt-global-release">
    <h2 id="bt-global-release">Condiciones generales</h2>
    {active !== undefined && <p>{active ? 'Versión vigente ' + active : 'Sin versión publicada'}</p>}
    <form ref={form} hidden={!!review} onSubmit={event => void prepare(event)}>
      <fieldset className="bt-release-fields" disabled={busy || active === undefined}>
        <legend tabIndex={-1} ref={editTitle}>Preparar publicación</legend>
        <label className="bt-terms-field">Versión <input name="v" required maxLength={48} pattern={'[A-Za-z0-9][A-Za-z0-9._\\-]{0,47}'} /></label>
        <label className="bt-terms-field">Referencia de aprobación <input name="approval" required minLength={6} maxLength={160} /></label>
        <label className="bt-terms-field">Versión de plantilla de privacidad aprobada <input name="notice_template" maxLength={50} /></label>
        <div className="bt-release-docs">
          {documents.map(([key, label, description]) => <label className="bt-terms-field bt-release-document" key={key}>
            <strong>{label}</strong><span>{description}</span>
            <input name={key} type="file" accept=".txt,.md" aria-label={label} required />
          </label>)}
        </div>
        <fieldset className="bt-release-delivery">
          <legend>Correo documental de los talleres nuevos elegibles</legend>
          <p>Indica si la aprobación incluye el aprovisionamiento para remisiones futuras.</p>
          <label className="bt-terms-consent"><input name="document_email" type="radio" value="included" required /> Incluido en la aprobación</label>
          <label className="bt-terms-consent"><input name="document_email" type="radio" value="excluded" /> Excluido de la aprobación</label>
        </fieldset>
        <button type="submit" className="bt-terms-primary">Revisar antes de publicar</button>
      </fieldset>
    </form>
    {review && <form className="bt-release-review" onSubmit={event => void publish(event)}>
      <h3 tabIndex={-1} ref={reviewTitle}>Resumen previo a publicar</h3>
      <dl>
        <div><dt>Versión nueva</dt><dd>{review.version}</dd></div>
        <div><dt>Referencia de aprobación</dt><dd>{review.approval}</dd></div>
        <div><dt>Plantilla de privacidad</dt><dd>{review.noticeTemplate ?? 'Sin plantilla indicada'}</dd></div>
        <div><dt>Correo documental</dt><dd>{review.documentEmail ? 'Incluido para talleres nuevos elegibles' : 'Excluido'}</dd></div>
      </dl>
      {documents.map(([key, label]) => <details key={key} className="bt-release-document">
        <summary>{label} · {review.documents[key].name}</summary>
        <p>SHA-256 <code>{review.documents[key].sha256}</code></p>
        <div className="bt-terms-text" tabIndex={0} aria-label={'Vista previa de ' + label}>{review.documents[key].text}</div>
      </details>)}
      <label className="bt-terms-consent"><input type="checkbox" required checked={confirmed} disabled={busy}
        onChange={event => setConfirmed(event.target.checked)} /> Confirmo la correspondencia de los tres archivos exactos y la opción de correo documental.</label>
      <div className="bt-terms-actions">
        <button type="button" disabled={busy} onClick={() => {
          setReview(null)
          setConfirmed(false)
          setMessage(null)
          requestAnimationFrame(() => editTitle.current?.focus())
        }}>Volver a editar</button>
        <button type="submit" disabled={!confirmed || busy} className="bt-terms-primary">Publicar versión general</button>
      </div>
    </form>}
    {message && <p className={message.error ? 'bt-release-error' : 'bt-release-confirmed'} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
  </section>
}
