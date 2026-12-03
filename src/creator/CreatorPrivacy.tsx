import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import type {AuthController} from '../auth/controller'
import {ShieldCheck,FileText,RefreshCw,ArrowLeft} from 'lucide-react'
import './creatorPrivacy.css'

const keys=['purpose','providers','transfers','retention','rights'] as const
type Clauses=Record<typeof keys[number],string>
const labels=['Datos y finalidades','Acceso y proveedores','Transferencias','Conservación','Derechos y consentimiento']
const digest=/^[a-f0-9]{64}$/
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const versionPattern=/^[A-Za-z0-9.-]{1,50}$/
const refPattern=/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,179}$/
const docVersionPattern=/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/
type Notice={workshopId:string;name:string;revision:number;version:string;templateVersion:string;templateApproved:boolean;status:'pending'|'approved'|'superseded';sha256:string;requestedAt:string;approvedAt:string|null;currentProfile:boolean;latest:boolean;termsAccepted:boolean;technicalAuthorized:boolean;admissionConfigured:boolean;rendered:string|null;termsRef:string|null;termsVersion:string|null;termsSha256:string|null}
type Overview={template:{version:string;approved:boolean;approvedAt:string|null;clauses:unknown}|null;pending:number;approved:number;authorized:number;hasMore:boolean;rows:Notice[]}
function parseClauses(value:unknown):Clauses{
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('TEMPLATE')
  const v=value as Record<string,unknown>
  if(Object.keys(v).length!==5||!keys.every(k=>typeof v[k]==='string'&&(v[k] as string).trim().length>=10&&!/pendiente de aprobación jurídica|por definir|\{\{/i.test(v[k] as string)))throw Error('TEMPLATE')
  if(new TextEncoder().encode(JSON.stringify(v,null,2)).length>5000)throw Error('TEMPLATE_SIZE')
  return Object.fromEntries(keys.map(k=>[k,v[k]])) as Clauses
}
function parseOverview(value:unknown,workshopId:string|null):Overview{
  if(!value||typeof value!=='object')throw Error('RESPONSE')
  const x=value as Overview
  if(![x.pending,x.approved,x.authorized].every(n=>Number.isSafeInteger(n)&&n>=0)||typeof x.hasMore!=='boolean'||!Array.isArray(x.rows)||x.rows.length>25)throw Error('RESPONSE')
  if(x.template!==null&&(!x.template||typeof x.template.version!=='string'||typeof x.template.approved!=='boolean'))throw Error('RESPONSE')
  for(const n of x.rows){
    if(!n||!uuid.test(n.workshopId)||!Number.isInteger(n.revision)||n.revision<1||n.revision>999||typeof n.name!=='string'||typeof n.version!=='string'||typeof n.templateVersion!=='string'||!digest.test(n.sha256)||!['pending','approved','superseded'].includes(n.status)||![n.templateApproved,n.currentProfile,n.latest,n.termsAccepted,n.technicalAuthorized,n.admissionConfigured].every(v=>typeof v==='boolean')||!(n.rendered===null||typeof n.rendered==='string'))throw Error('RESPONSE')
  }
  for(const row of x.rows){
    if(workshopId===null){
      if([row.rendered,row.termsRef,row.termsVersion,row.termsSha256].some(field=>field!==null))throw Error('SCOPE')
    }else if(row.workshopId!==workshopId||typeof row.rendered!=='string'){
      throw Error('SCOPE')
    }
  }
  return x
}
async function hashBytes(bytes:ArrayBuffer){
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}
async function rpc(controller:AuthController,name:string,args:Record<string,unknown>){
  const before=controller.getSnapshot()
  const client=await controller.personalPlanClient()
  if(!client||before!==controller.getSnapshot())throw Error('SESSION')
  const auth=await client.auth.mfa.getAuthenticatorAssuranceLevel()
  if(auth.error||auth.data?.currentLevel!=='aal2'||before!==controller.getSnapshot())throw Error('MFA')
  const res=await client.rpc(name,args)
  if(res.error||before!==controller.getSnapshot())throw Error('UNCONFIRMED')
  return res.data as unknown
}
export default function CreatorPrivacy({controller,mfa}:{controller:AuthController;mfa:boolean}){
  const session=useSyncExternalStore(controller.subscribe,controller.getSnapshot,controller.getSnapshot)
  const actor=session.context?.userId??session.identityId
  const ready=mfa&&Boolean(actor)&&['authorized','restricted','no-membership'].includes(session.phase)
  return <section className="creator-section creator-privacy">
    <h2><ShieldCheck size={22} aria-hidden/> Privacidad y cumplimiento</h2>
    <p className="creator-help">Gestiona avisos y autorizaciones de talleres. No abre el registro público, no modifica planes ni consulta fichas de clientes.</p>
    {ready?<PrivacyPanel key={JSON.stringify([actor,session.phase,session.authorityVersion,session.context?.workshop.id])} controller={controller}/>:<p role="status" className="creator-help">Verifica el segundo factor para consultar y administrar esta sección.</p>}
  </section>
}
function PrivacyPanel({controller}:{controller:AuthController}){
  const [data,setData]=useState<Overview|null>(null)
  const [workshop,setWorkshop]=useState<string|null>(null)
  const [offset,setOffset]=useState(0)
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [clauses,setClauses]=useState<Clauses|null>(null)
  const [version,setVersion]=useState('')
  const [templateConfirmed,setTemplateConfirmed]=useState(false)
  const epoch=useRef(0)
  const templateFileEpoch=useRef(0)
  const lock=useRef(false)
  const mounted=useRef(true)
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;epoch.current++;templateFileEpoch.current++}},[])
  async function load(w=workshop,o=offset){
    const current=++epoch.current
    setData(null);setBusy(true);setError('')
    try{
      const x=parseOverview(await rpc(controller,'bt_creator_privacy_read',{w,page_offset:o}),w)
      if(mounted.current&&current===epoch.current)setData(x)
    }catch{if(mounted.current&&current===epoch.current)setError('No se pudo confirmar la consulta. Comprueba tu sesión MFA y vuelve a cargar.')}
    finally{if(mounted.current&&current===epoch.current)setBusy(false)}
  }
  useEffect(()=>{void load(workshop,offset);return()=>{epoch.current++}},[controller,workshop,offset])
  async function perform(name:string,args:Record<string,unknown>,verify:(x:Overview)=>boolean){
    if(lock.current||busy||!data)return
    lock.current=true;setBusy(true);setError('');setMessage('');setData(null)
    const current=++epoch.current
    try{
      await rpc(controller,name,args)
      const x=parseOverview(await rpc(controller,'bt_creator_privacy_read',{w:workshop,page_offset:offset}),workshop)
      if(!mounted.current||current!==epoch.current)return
      if(!verify(x))throw Error('READBACK')
      setData(x);setMessage('Operación registrada y comprobada. No se abrió el autorregistro público.')
      if(name==='bt_privacy_approve_template'){templateFileEpoch.current++;setClauses(null);setVersion('');setTemplateConfirmed(false)}
    }catch{if(mounted.current&&current===epoch.current)setError('Resultado no confirmado. Actualiza la consulta antes de decidir otro intento.')}
    finally{lock.current=false;if(mounted.current&&current===epoch.current)setBusy(false)}
  }
  async function readTemplate(file:File|undefined){
    const current=++templateFileEpoch.current
    setClauses(null);setTemplateConfirmed(false);setError('')
    if(!file)return
    try{
      if(file.size>6000)throw Error('SIZE')
      const next=parseClauses(JSON.parse(await file.text()))
      if(mounted.current&&current===templateFileEpoch.current){setClauses(next);setTemplateConfirmed(false)}
    }catch{if(mounted.current&&current===templateFileEpoch.current)setError('El archivo debe contener las cinco cláusulas válidas, sin marcadores pendientes, dentro del límite permitido.')}
  }
  function open(w:string|null){if(busy)return;setMessage('');setWorkshop(w);setOffset(0);setData(null)}
  const statusLabel={pending:'Pendiente de aprobación',approved:'Aprobado',superseded:'Sustituido'}
  return <>
    <div className="creator-privacy-toolbar">
      {workshop&&<button className="creator-refresh" type="button" disabled={busy} onClick={()=>open(null)}><ArrowLeft size={16}/> Todos los talleres</button>}
      <button className="creator-refresh" type="button" disabled={busy} onClick={()=>void load()}><RefreshCw size={16}/> Actualizar privacidad</button>
    </div>
    {error&&<p className="creator-error" role="alert">{error}</p>}
    {message&&<p className="creator-notice" role="status">{message}</p>}
    {busy&&<p role="status">Consultando operaciones de privacidad…</p>}
    {data&&<>
      <div className="creator-stats"><div><span>Última solicitud pendiente</span><strong>{data.pending}</strong></div><div><span>Último aviso aprobado</span><strong>{data.approved}</strong></div><div><span>Autorizaciones técnicas</span><strong>{data.authorized}</strong></div></div>
      {!workshop&&<details className="creator-privacy-block"><summary><FileText size={18}/> Plantilla legal central</summary>
        <p>Vigente: {data.template?.version??'Sin plantilla'} · {data.template?.approved?'Aprobada':'Borrador sin aprobación'}</p>
        {data.template?.approved&&<details><summary>Consultar cláusulas vigentes</summary><pre className="creator-privacy-text">{JSON.stringify(data.template.clauses,null,2)}</pre></details>}
        <p className="creator-help">Selecciona únicamente un JSON final aprobado por Dirección Corporativa. Un borrador no debe registrarse como aprobado.</p>
        <label>Archivo de cinco cláusulas<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>void readTemplate(e.target.files?.[0])}/></label>
        {clauses&&<div className="creator-privacy-fields">
          <label>Versión nueva<input value={version} maxLength={50} onChange={e=>{setVersion(e.target.value);setTemplateConfirmed(false)}}/></label>
          <div className="creator-privacy-text">{keys.map((k,i)=><p key={k}><strong>{labels[i]}</strong><br/>{clauses[k]}</p>)}</div>
          <label className="creator-privacy-check"><input type="checkbox" checked={templateConfirmed} onChange={e=>setTemplateConfirmed(e.target.checked)}/> Confirmo que estas cláusulas exactas han sido aprobadas y sus condiciones reales están completas.</label>
          <button className="creator-submit" type="button" disabled={!templateConfirmed||!versionPattern.test(version)||version==='draft-1'||version===data.template?.version||busy}
            onClick={()=>{if(clauses&&window.confirm('¿Registrar esta versión central aprobada? No habilita SELFREG.'))void perform('bt_privacy_approve_template',{v:version,c:clauses},x=>x.template?.approved===true&&x.template.version===version&&keys.every(k=>(x.template?.clauses as Clauses)?.[k]===clauses[k]))}}>Registrar plantilla aprobada</button>
        </div>}
      </details>}
      <h3>{workshop?'Historial y revisión del taller':'Solicitudes de talleres'}</h3>
      {!data.rows.length&&<p className="creator-help">No hay solicitudes en esta página.</p>}
      <div className="creator-privacy-list">{data.rows.map(n=><article className="creator-privacy-block" key={n.workshopId+':'+n.revision}>
        <div className="creator-privacy-title"><strong>{n.name}</strong><span>{statusLabel[n.status]}</span></div>
        <p className="creator-help">{n.version} · Plantilla {n.templateVersion} · {n.templateApproved?'Aprobada':'Sin aprobación'}</p>
        {!n.currentProfile&&<p role="status">La identidad cambió. Debe solicitarse un nuevo aviso.</p>}
        {n.status==='pending'&&!n.templateApproved&&<p>El taller debe solicitar otra versión con una plantilla aprobada.</p>}
        <p className="creator-help">Condiciones: {n.termsAccepted?'Aceptadas':'Pendientes'} · Autorización: {n.technicalAuthorized?'Registrada':'No registrada'} · Admisión SQL: {n.admissionConfigured?'Configurada':'Cerrada'}</p>
        {!workshop?<button className="creator-refresh" type="button" onClick={()=>open(n.workshopId)}>Revisar solicitud e historial</button>:<NoticeActions key={n.version+':'+n.sha256+':'+n.status+':'+n.technicalAuthorized} notice={n} busy={busy} run={perform} controller={controller}/>}
      </article>)}</div>
      <div className="creator-privacy-toolbar">
        <button className="creator-refresh" type="button" disabled={busy||offset===0} onClick={()=>setOffset(Math.max(0,offset-25))}>Anterior</button>
        <span>Página {offset/25+1}</span>
        <button className="creator-refresh" type="button" disabled={busy||!data.hasMore} onClick={()=>setOffset(offset+25)}>Siguiente</button>
      </div>
    </>}
  </>
}
type Run=(name:string,args:Record<string,unknown>,verify:(x:Overview)=>boolean)=>Promise<void>
function NoticeActions({notice:n,busy,run,controller}:{notice:Notice;busy:boolean;run:Run;controller:AuthController}){
  const [digital,setDigital]=useState<{ref:string;version:string;hash:string}|null|undefined>(
    import.meta.env.VITE_BT_PILOT_TERMS_ENABLED==='true'?undefined:null)
  const [verified,setVerified]=useState(false)
  const [ref,setRef]=useState('')
  const [version,setVersion]=useState('')
  const [docHash,setDocHash]=useState('')
  const [confirmed,setConfirmed]=useState(false)
  const [authConfirmed,setAuthConfirmed]=useState(false)
  const [fileError,setFileError]=useState('')
  const [fileBusy,setFileBusy]=useState(false)
  const fileEpoch=useRef(0)
  useEffect(()=>{let active=true;setVerified(false)
    if(n.rendered!==null)void hashBytes(new TextEncoder().encode(n.rendered).buffer).then(h=>{if(active)setVerified(h===n.sha256)}).catch(()=>{})
    return()=>{active=false;fileEpoch.current++}
  },[n.rendered,n.sha256])
  useEffect(()=>{
    if(import.meta.env.VITE_BT_PILOT_TERMS_ENABLED!=='true')return
    let active=true
    void rpc(controller,'bt_pilot_terms_creator_state',{w:n.workshopId}).then(value=>{
      if(!active)return
      const next=value as {currentOffer:unknown;privacyRef:string;version:string;termsSha:string}
      if(next.currentOffer===null)setDigital(null)
      else if(refPattern.test(next.privacyRef)&&docVersionPattern.test(next.version)&&digest.test(next.termsSha))
        setDigital({ref:next.privacyRef,version:next.version,hash:next.termsSha})
    }).catch(()=>{})
    return()=>{active=false}
  },[controller,n.workshopId])
  async function hashDocument(file:File|undefined){
    const current=++fileEpoch.current
    setDocHash('');setConfirmed(false);setFileError('');setFileBusy(false)
    if(!file)return
    setFileBusy(true)
    try{
      if(file.size===0||file.size>20*1024*1024)throw Error('SIZE')
      const h=await hashBytes(await file.arrayBuffer())
      if(current===fileEpoch.current)setDocHash(h)
    }catch{if(current===fileEpoch.current)setFileError('No se pudo verificar el documento local (máximo 20 MB).')}
    finally{if(current===fileEpoch.current)setFileBusy(false)}
  }
  const match=(x:Overview)=>x.rows.find(row=>row.workshopId===n.workshopId&&row.revision===n.revision)
  const canApprove=n.latest&&n.currentProfile&&n.templateApproved&&n.status==='pending'&&verified
  const canAuthorize=n.status==='approved'&&n.currentProfile&&n.termsAccepted&&verified&&!n.technicalAuthorized
  return <details><summary>Texto exacto e historial de condiciones</summary>
    <div className="creator-privacy-text">{n.rendered}</div>
    <p className="creator-help">SHA-256: <code>{n.sha256}</code> · {verified?'Texto verificado':'Texto no verificado'}</p>
    {n.termsRef&&<p className="creator-help">Referencia contractual: {n.termsRef} · {n.termsVersion} · <code>{n.termsSha256}</code></p>}
    {canApprove&&digital===undefined&&<p role="status">Verifica la oferta electrónica vigente antes de aprobar el aviso.</p>}
    {canApprove&&digital&&<div className="creator-privacy-fields">
      <p>Oferta {digital.version} · {digital.ref} · <code>{digital.hash}</code></p>
      <label className="creator-privacy-check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>
        Confirmo la revisión del aviso exacto para este taller.</label>
      <button className="creator-submit" type="button" disabled={busy||!confirmed}
        onClick={()=>void run('bt_pilot_terms_approve_notice',{w:n.workshopId,rev:n.revision},
          x=>match(x)?.status==='approved'&&match(x)?.termsRef===digital.ref&&match(x)?.termsSha256===digital.hash)}>Aprobar aviso</button>
    </div>}
    {canApprove&&digital===null&&<div className="creator-privacy-fields">
      <label>Referencia privada e inmutable del contrato<input value={ref} maxLength={180} onChange={e=>{setRef(e.target.value);setConfirmed(false)}}/></label>
      <label>Versión contractual<input value={version} maxLength={80} onChange={e=>{setVersion(e.target.value);setConfirmed(false)}}/></label>
      <label>Seleccionar ejemplar contractual exacto (no se sube)<input type="file" disabled={busy||fileBusy} onChange={e=>void hashDocument(e.target.files?.[0])}/></label>
      {fileError&&<p role="alert">{fileError}</p>}
      {docHash&&<p className="creator-help">SHA-256 contractual: <code>{docHash}</code></p>}
      <label className="creator-privacy-check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> Confirmo identidad, autoridad, documento exacto, entrega y revisión del aviso para este taller. La aceptación del taller se registra por separado.</label>
      <button className="creator-submit" type="button" disabled={busy||fileBusy||!confirmed||!refPattern.test(ref)||!docVersionPattern.test(version)||!digest.test(docHash)} onClick={()=>{if(window.confirm('¿Aprobar el aviso '+n.version+' de '+n.name+'?'))void run('bt_privacy_approve_notice',{w:n.workshopId,rev:n.revision,ref,document_version:version,document_sha:docHash},x=>{const row=match(x);return row?.status==='approved'&&row.termsRef===ref&&row.termsVersion===version&&row.termsSha256===docHash})}}>Aprobar aviso</button>
    </div>}
    {canAuthorize&&<div className="creator-privacy-fields">
      <label className="creator-privacy-check"><input type="checkbox" checked={authConfirmed} onChange={e=>setAuthConfirmed(e.target.checked)}/> Confirmo que las condiciones legales y técnicas de este taller están acreditadas y que esta autorización no abre por sí sola el registro.</label>
      <button className="creator-submit" type="button" disabled={busy||!authConfirmed} onClick={()=>{if(window.confirm('¿Autorizar técnicamente '+n.name+'?'))void run('bt_privacy_authorize',{w:n.workshopId,rev:n.revision,enable:true},x=>match(x)?.technicalAuthorized===true)}}>Autorizar taller</button>
    </div>}
    {n.technicalAuthorized&&<button className="creator-refresh" type="button" disabled={busy} onClick={()=>{if(window.confirm('¿Retirar la autorización técnica de '+n.name+'?'))void run('bt_privacy_authorize',{w:n.workshopId,rev:n.revision,enable:false},x=>match(x)?.technicalAuthorized===false)}}>Retirar autorización técnica</button>}
  </details>
}
