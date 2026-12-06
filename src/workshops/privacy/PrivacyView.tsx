import { Building2, Check, ChevronRight, Clock3, FileText, Info, Link2, Lock, ShieldCheck, Store, UserRoundPlus } from 'lucide-react'
import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Button, Surface, StatusMessage } from '../../design-system/primitives'
import { fieldKeys, profileFields, requiredField, validField, type Notice, type PrivacyState, type Profile } from './model'
import './privacy.css'

export const BUSINESS_SAVED_MESSAGE = 'Datos comerciales guardados correctamente.'

export function PrivacyView({state,profile,onEdit,onSave,onCancel,onRequest,onTerms,busy,message,registration,digitalContract,automaticContract,contractStatus,onRefreshContract}:{
  state:PrivacyState;profile:Profile;onEdit:(profile:Profile)=>void;onSave:()=>void;onCancel:()=>void;
  onRequest:()=>void;onTerms:(rev:number,ref:string,version:string,digest:string)=>void;busy:boolean;message:string;registration?:ReactNode;digitalContract?:boolean;automaticContract?:boolean;contractStatus?:string;onRefreshContract?:()=>void
}) {
  const [page,setPage]=useState<'data'|'notice'|'registration'>('data')
  const [confirm,setConfirm]=useState(false)
  const [editing,setEditing]=useState(false)
  const [history,setHistory]=useState(false)
  const [submitted,setSubmitted]=useState(false)
  const fieldId=useId()
  const fieldStatus=(field:keyof typeof profileFields)=>{
    const inherited=field==='privacyEmail'&&profile.useCommercial
    const key=inherited?'email':field
    if(validField(key,profile))return 'valid'
    return profile[key].length>0||submitted?'invalid':'pending'
  }
  const fieldFeedback=(field:keyof typeof profileFields)=>{
    const status=fieldStatus(field)
    if(status==='pending')return null
    const key=field==='privacyEmail'&&profile.useCommercial?'email':field
    const message=status==='valid'?'Campo correcto.':!profile[key].trim()?'Completa este campo.':key==='rut'?'RUT inválido. Revisa el formato y el dígito verificador.':key==='email'||key==='privacyEmail'?'Ingresa un correo electrónico válido.':key==='phone'?'Revisa el formato del teléfono.':'Revisa el contenido de este campo.'
    return <span id={fieldId+'-'+field} className={'bt-privacy-feedback '+status} aria-hidden="true">{status==='valid'?'✓ ':'! '}{message}</span>
  }
  const navigate=(next:typeof page)=>{setPage(next);setConfirm(false)}
  const updated=(patch:Partial<Profile>)=>{onEdit({...profile,...patch});setConfirm(false)}
  const fields = fieldKeys.filter(field=>requiredField(field,profile))
  const complete = fields.filter(field=>validField(field,profile)).length + 1
  const total = fields.length + 1
  const progress = Math.round(complete*100/total)
  const notice=state.notice
  const approved=notice?.status==='approved'
  const contractPending=automaticContract&&contractStatus!=='accepted'
  const canConfirmNotice=!automaticContract||Boolean(state.complete&&state.templateApproved&&!contractPending)
  const noticeTitle=approved?'Aprobado':notice?.status==='pending'?'Pendiente de aprobación':notice?.status==='superseded'?'Sustituido':state.complete?'Borrador':'Incompleto'
  const steps = [
    ['Datos empresariales completos',state.complete],['Aviso de privacidad aprobado',approved],
    ['Condiciones contractuales aceptadas',state.termsAccepted],['Autorización de autorregistro',state.technicalAuthorized],
  ] as const
  const text=notice?.status==='superseded'?state.preview:notice?.rendered??state.preview
  const showContract=()=>{
    const title=document.getElementById('bt-terms-title')
    if(title){title.focus({preventScroll:true});title.scrollIntoView({block:'start'})}
    else document.getElementById('bt-workshop-terms-receipts')?.click()
  }
  return <div className="bt-privacy">
    <div className="bt-privacy-crumb"><Store size={18} aria-hidden /> Mi taller <ChevronRight size={14} aria-hidden/> Datos empresariales y privacidad</div>
    <header className={'bt-privacy-heading '+(page==='data'?'':'bt-privacy-hero')}>
      <div><h1>{page==='data'?'Datos empresariales y privacidad':page==='notice'?'Aviso de privacidad':'Preparación del autorregistro'}</h1>
      <p>{page==='data'?'Completa la información legal y de contacto de tu taller.':page==='notice'?'Revisa el documento generado con los datos de tu taller.':'Completa los requisitos previos para usar enlaces y códigos QR.'}</p></div>
    </header>
    <nav className="bt-privacy-tabs" aria-label="Datos empresariales y privacidad">
      {([['data','Datos',Building2],['notice','Aviso',FileText],['registration','Autorregistro',UserRoundPlus]] as const).map(([key,label,Icon])=>
        <Button key={key} aria-current={page===key?'page':undefined} onClick={()=>navigate(key)}><Icon aria-hidden size={19}/>{label}</Button>)}
    </nav>
    {message&&<StatusMessage className={message===BUSINESS_SAVED_MESSAGE?'bt-privacy-save-success':undefined}>{message===BUSINESS_SAVED_MESSAGE&&<Check size={20} aria-hidden/>}{message}</StatusMessage>}
    {page==='data'&&<>
      <p className="bt-privacy-info"><Info aria-hidden size={19}/> Los datos son autodeclarados. Su validación no verifica identidad ni representación.</p>
      <div className={'bt-privacy-mobile-summary '+(editing?'bt-privacy-mobile-editing':'')}>
        <Surface className="bt-privacy-card"><h2><Building2 aria-hidden/> Datos empresariales</h2>
          <p>{state.complete?'Guardados':'Incompletos'}</p>
          <dl className="bt-privacy-summary-grid">
            {(['legalName','rut','trade','address','commune','region'] as const).map(key=><div key={key}><dt>{profileFields[key]}</dt><dd>{state.profile[key]||'Pendiente'}</dd></div>)}
          </dl>
          <Button onClick={()=>setEditing(true)}>Editar datos</Button></Surface>
        <Surface className="bt-privacy-card"><h2><FileText aria-hidden/> Aviso de privacidad</h2>
          <p>{noticeTitle}{notice?' · '+notice.version:''}</p><Button onClick={()=>navigate('notice')}>Revisar aviso</Button></Surface>
        <Surface className="bt-privacy-card"><h2><UserRoundPlus aria-hidden/> Autorregistro de clientes</h2>
          <p>{state.operations.canAdmit?'Autorización confirmada':'Pendiente de autorización'}</p>
          <Button onClick={()=>navigate('registration')}>Ver requisitos</Button></Surface>
      </div>
      <div className={'bt-privacy-columns bt-privacy-data-editor '+(editing?'bt-privacy-mobile-editing':'')}>
        <Surface className="bt-privacy-card">
          <h2><Store aria-hidden/> Información empresarial del taller</h2>
          <p>Datos legales, de contacto y de privacidad.</p>
          <form onInvalidCapture={()=>setSubmitted(true)} onSubmit={e=>{e.preventDefault();setSubmitted(true);onSave()}}>
            <fieldset disabled={busy} className="bt-privacy-fields">
              <label>Nombre comercial *<input value={profile.name} required maxLength={120} data-validation={fieldStatus('name')} aria-invalid={fieldStatus('name')==='invalid'} aria-describedby={fieldStatus('name')==='pending'?undefined:fieldId+'-name'} onChange={e=>updated({name:e.target.value})}/>{fieldFeedback('name')}</label>
              <fieldset className="bt-privacy-kind"><legend>Tipo de responsable *</legend>
                <label><input type="radio" name="responsable" checked={profile.kind==='person'} onChange={()=>updated({kind:'person'})}/> Persona natural</label>
                <label><input type="radio" name="responsable" checked={profile.kind==='company'} onChange={()=>updated({kind:'company'})}/> Empresa</label>
              </fieldset>
              {fieldKeys.filter(field=>field!=='name'&&(field!=='representative'||profile.kind==='company')).map(field=><label key={field}
                className={['trade','representative'].includes(field)?'bt-privacy-wide':undefined}>
                {field==='legalName'&&profile.kind==='person'?'Nombre completo':profileFields[field]} {requiredField(field,profile)&&'*'}
                <input value={field==='privacyEmail'&&profile.useCommercial?profile.email:profile[field]}
                  type={field==='email'||field==='privacyEmail'?'email':field==='phone'?'tel':'text'}
                  disabled={field==='privacyEmail'&&profile.useCommercial} required={requiredField(field,profile)}
                  data-validation={fieldStatus(field)} aria-invalid={fieldStatus(field)==='invalid'} aria-describedby={fieldStatus(field)==='pending'?undefined:fieldId+'-'+field} maxLength={field==='rut'?16:field==='phone'?30:field==='address'?240:254}
                  onChange={e=>updated({[field]:e.target.value})}/>{fieldFeedback(field)}
              </label>)}
              <label className="bt-privacy-wide bt-privacy-check"><input type="checkbox" checked={profile.useCommercial}
                onChange={e=>updated({useCommercial:e.target.checked})}/> Usar el correo comercial como contacto de privacidad</label>
            </fieldset>
            <div className="bt-privacy-actions"><Button variant="primary" disabled={busy} type="submit">Guardar datos empresariales</Button>
              <Button type="button" disabled={busy} onClick={()=>{onCancel();setSubmitted(false);setEditing(false)}}>Cancelar</Button>
              <Button type="button" onClick={()=>navigate('notice')}>Ver aviso generado</Button></div>
          </form>
        </Surface>
        <aside className="bt-privacy-stack">
          <Surface className="bt-privacy-card"><h2>Progreso de configuración</h2>
            <div className="bt-privacy-progress"><progress value={complete} max={total} aria-label="Progreso de configuración"/>
              <strong className="bt-privacy-ring" aria-hidden style={{'--bt-progress':progress+'%'} as CSSProperties}><span>{progress} %</span></strong>
              <p>{complete} de {total} campos completados.</p></div>
            <ul><li>Información legal</li><li>Datos de contacto</li><li>Privacidad</li></ul></Surface>
          <Surface className="bt-privacy-card"><h2><ShieldCheck aria-hidden/> Privacidad y uso de datos</h2>
            <p>El correo de privacidad se utilizará para solicitudes relacionadas con el tratamiento de datos personales.</p>
            <Button onClick={()=>navigate('notice')}>Revisar el aviso</Button></Surface>
        </aside>
      </div>
    </>}
    {page==='notice'&&<div className="bt-privacy-columns bt-privacy-notice-layout">
      <Surface className="bt-privacy-card"><h2><ShieldCheck aria-hidden/> Estado del aviso</h2>
        <p className="bt-privacy-state"><Clock3 aria-hidden size={18}/> {noticeTitle}</p>
        <p>{state.templateApproved?'Confirma los datos que aparecerán en el aviso.':'Plantilla jurídica no aprobada. La publicación permanece bloqueada.'}</p>
        {notice&&<dl><dt>Versión</dt><dd>{notice.version}</dd><dt>Plantilla</dt><dd>{notice.template_version}</dd></dl>}
        <ol>{['Incompleto','Borrador','Pendiente de aprobación','Aprobado','Sustituido'].map(value=><li key={value} aria-current={noticeTitle===value?'step':undefined}>{value}</li>)}</ol>
        <Button onClick={()=>setHistory(!history)} aria-expanded={history}>Ver versiones</Button>
        {history&&<ul>{state.history.map(row=><li key={row.version}>{row.version} · {row.status==='superseded'?'Sustituido':row.status==='approved'?'Aprobado':'Pendiente'}</li>)}</ul>}
      </Surface>
      <Surface className="bt-privacy-card"><h2><FileText aria-hidden/> Vista previa del aviso de privacidad</h2>
        <p className="bt-privacy-info"><Lock aria-hidden size={17}/> Cláusulas jurídicas de solo lectura</p>
        {text?<article className="bt-privacy-document" tabIndex={0} aria-label="Documento de privacidad">
          <header><Store aria-hidden/><div><strong>{state.profile.name}</strong><p>{state.profile.address}</p></div></header>
          {text.split('\n\n').map((section,index)=>index===0?<h3 key={index}>{section}</h3>:<p key={index}>{section}</p>)}
        </article>:<p>Guarda los datos empresariales para generar el borrador.</p>}
        {automaticContract&&!approved ? <section className="bt-privacy-prerequisites" aria-label="Requisitos para confirmar el aviso">
          <h3>Antes de confirmar el aviso</h3>
          <ul>
            <li>Datos empresariales · {state.complete?'Guardados':'Completa y guarda los datos del taller'}</li>
            <li>Plantilla de privacidad · {state.templateApproved?'Aprobada':'Pendiente de aprobación'}</li>
            <li>Contrato y remisión del comprobante · {contractStatus==='accepted'?'Confirmados por el servidor':
              contractStatus==='delivery_pending'?'Aceptación registrada. Falta confirmar la remisión':
              contractStatus==='profile_changed'?'Revisa los datos empresariales y vuelve al contrato':
              contractStatus==='required'?'Pendiente de revisar y aceptar el contrato':'Estado pendiente de comprobar'}</li>
          </ul>
          <p>La confirmación del aviso y la autorización técnica de autorregistro son pasos separados.</p>
          <div className="bt-privacy-actions">
            {digitalContract&&<Button onClick={showContract}>Consultar contrato del taller</Button>}
            <Button disabled={busy} onClick={onRefreshContract}>Comprobar requisitos</Button>
          </div>
        </section> : digitalContract&&<Button onClick={showContract}>Consultar contrato del taller</Button>}
        {(!notice||notice.status==='superseded')&&state.previewHash&&<div className="bt-privacy-actions">
          <label className="bt-privacy-check"><input checked={confirm} type="checkbox" onChange={e=>setConfirm(e.target.checked)}/> Confirmo los datos mostrados y este texto exacto.</label>
          <Button variant="primary" disabled={busy||!confirm||!canConfirmNotice} onClick={onRequest}>{automaticContract ? 'Confirmar aviso' : 'Confirmar y solicitar aprobación'}</Button>
        </div>}
      </Surface>
    </div>}
    {page==='registration'&&<>
      <p className={'bt-privacy-info '+(state.operations.canAdmit?'bt-privacy-success':'bt-privacy-hold')}>
        {state.operations.canAdmit?<Check aria-hidden/>:<Lock aria-hidden/>} {state.operations.canAdmit?'Autorización del taller confirmada':'Servicio de autorregistro no activo'}
      </p>
      <ol className="bt-privacy-steps">{steps.map(([label,done])=><li key={label} data-complete={Boolean(done)}>{done?<Check aria-hidden/>:<Clock3 aria-hidden/>}<span>{label}</span></li>)}</ol>
      <div className="bt-privacy-columns"><Surface className="bt-privacy-card"><h2><Link2 aria-hidden/> Generación de enlaces y códigos QR</h2>
        <p>Comparte un enlace con tus clientes para que envíen los datos de su vehículo.</p>
        {registration||<><Button disabled>Generar enlaces y códigos QR</Button><p className="bt-privacy-info">Completa los requisitos pendientes y espera la autorización técnica del servicio.</p></>}
        {digitalContract&&<div className="bt-privacy-actions bt-privacy-contract">
          <h3>Condiciones contractuales</h3>
          <p>{state.termsAccepted?'Comprobante electrónico vinculado al aviso.':'El servidor vinculará el comprobante electrónico cuando coincidan taller, referencia, versión y huella.'}</p>
          <Button onClick={showContract}>Consultar contrato del taller</Button>
        </div>}
        {!digitalContract&&approved&&notice?.terms_ref&&notice.terms_version&&notice.terms_sha256&&!state.termsAccepted&&
          <ContractAcceptance key={notice.revision+'-'+notice.terms_sha256} notice={notice} busy={busy} onTerms={onTerms}/>}
      </Surface><Surface className="bt-privacy-card"><h2><ShieldCheck aria-hidden/> Estado del servicio</h2>
        <p>{state.operations.canAdmit?'Autorizado por servidor':'No activo'}</p><p>{state.eligible?'Plan comercial elegible.':'El plan actual no habilita la recepción por enlace.'}</p>
        <ul><li>Emisión: {state.operations.canIssue&&state.operations.canAdmit?'Autorizada':'Cerrada'}</li>
          <li>Admisión: {state.operations.canAdmit?'Autorizada':'Cerrada'}</li>
          <li>Consulta: {state.operations.canRead?'Autorizada':'Cerrada'}</li>
          <li>Revisión: {state.operations.canReview?'Autorizada':'Cerrada'}</li>
          <li>Revocación: {state.operations.canRevoke?'Autorizada':'Cerrada'}</li></ul>
        <Button onClick={()=>navigate('notice')}>Revisar aviso</Button></Surface></div>
      {!registration&&<Surface className="bt-privacy-card bt-privacy-link-preview">
        <h2><Link2 aria-hidden/> Enlaces del taller cuando el servicio esté autorizado</h2>
        <div className="bt-privacy-preview-grid">
          <div><h3>Enlace de autorregistro</h3><p>El servidor generará un enlace con vigencia y cupos.</p><Button disabled>Copiar enlace</Button></div>
          <div><h3>Código QR</h3><p>Disponible después de emitir un enlace.</p><Button disabled>Descargar código QR</Button></div>
          <div><h3>Gestión de enlaces</h3><p>Consulta su vigencia y revoca un enlace cuando corresponda.</p></div>
        </div>
      </Surface>}
    </>}
  </div>
}


function ContractAcceptance({notice,busy,onTerms}:{notice:Notice;busy:boolean;onTerms:(rev:number,ref:string,version:string,digest:string)=>void}) {
  const [verified,setVerified]=useState(false)
  const [accepted,setAccepted]=useState(false)
  const [result,setResult]=useState('')
  const check=useRef(0)
  async function verify(file:File|undefined){
    const current=++check.current
    setVerified(false);setAccepted(false);setResult('')
    if(!file)return
    try{
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),
        value=>value.toString(16).padStart(2,'0')).join('')
      if(current!==check.current)return
      const match=digest===notice.terms_sha256
      setVerified(match)
      setResult(match?'El archivo coincide con la versión registrada.':'El archivo no coincide con el documento registrado.')
    }catch{if(current===check.current)setResult('No se pudo verificar el archivo. Vuelve a seleccionarlo.')}
  }
  return <div className="bt-privacy-actions bt-privacy-contract">
    <h3>Condiciones contractuales</h3>
    <dl><dt>Referencia</dt><dd>{notice.terms_ref}</dd>
      <dt>Versión</dt><dd>{notice.terms_version}</dd><dt>SHA-256</dt><dd><code>{notice.terms_sha256}</code></dd></dl>
    <label>Verificar el documento contractual que recibiste <input type="file" disabled={busy} onChange={e=>void verify(e.target.files?.[0])}/></label>
    <p>El archivo se comprueba en este dispositivo.</p>
    {result&&<StatusMessage>{result}</StatusMessage>}
    <label className="bt-privacy-check"><input type="checkbox" disabled={!verified||busy} checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>
      He revisado y acepto la versión verificada.</label>
    <Button disabled={busy||!verified||!accepted} onClick={()=>{
      if(verified&&accepted&&notice.terms_ref&&notice.terms_version&&notice.terms_sha256)
        onTerms(notice.revision,notice.terms_ref,notice.terms_version,notice.terms_sha256)
    }}>Registrar aceptación</Button>
  </div>
}
