import withoutlogodraft from './assets/compact/without-logo-draft.pdf?url'
import withoutlogofinal from './assets/compact/without-logo-final.pdf?url'
import withlogodraft from './assets/compact/with-logo-draft.pdf?url'
import withlogofinal from './assets/compact/with-logo-final.pdf?url'
import quotewithoutlogo from './assets/corporate/without-logo-quote.pdf?url'
import quotewithlogo from './assets/corporate/with-logo-quote.pdf?url'
import multipuntowithoutlogo from './assets/corporate/without-logo-multipunto.pdf?url'
import multipuntowithlogo from './assets/corporate/with-logo-multipunto.pdf?url'
import reportwithoutlogo from './assets/corporate/without-logo-report.pdf?url'
import reportwithlogo from './assets/corporate/with-logo-report.pdf?url'
import handoverwithoutlogo from './assets/corporate/without-logo-handover.pdf?url'
import handoverwithlogo from './assets/corporate/with-logo-handover.pdf?url'
import {WorkshopLogoView} from '../../src/workshops/presentation/WorkshopLogoView'
import {StrictMode,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {AppShellView} from '../../src/layout/shell/AppShellView'
import type {Screen} from '../../src/layout/shell/contracts'
import {WorkshopHomeView} from '../../src/workshops/presentation/WorkshopHomeView'
import {Button,Surface,StatusMessage,SectionHeading} from '../../src/design-system/primitives'
import {resolveTokens} from '../../src/design-system/tokens'
import {shellFixture,studioItems,workshopFixture,type WorkshopState,type StudioRole} from './fixtures'
import pdf from './assets/multipunto-synthetic.pdf?url'
import '../../src/styles.css'
import '../../src/premium.css'
import '../../src/design-system/personalSurface.css'
import './studio.css'
function Studio(){
 const query=new URLSearchParams(location.search),embedded=query.get('frame')==='1'
 const [screen,setScreen]=useState<Screen>('mitaller'),[state,setState]=useState<WorkshopState>((query.get('state')||'eligible') as WorkshopState),[role,setRole]=useState<StudioRole>((query.get('role')||'owner') as StudioRole),[plan,setPlan]=useState<'basic'|'plus'|'full'>((query.get('plan')||'full') as 'basic'|'plus'|'full'),[mobile,setMobile]=useState(false),[account,setAccount]=useState(false),[notifications,setNotifications]=useState(false),[name,setName]=useState('Taller de laboratorio'),[message,setMessage]=useState(''),[tab,setTab]=useState(query.get('tab')||'components'),[size,setSize]=useState('responsive')
 const searchRef=useRef<HTMLInputElement>(null),[search,setSearch]=useState('')
 const controls=(<Surface className="dashboard-card studio-controls"><SectionHeading>ByteTorque Design Studio</SectionHeading><p>Laboratorio aislado · Datos exclusivamente sintéticos · Sin sesión ni operaciones de negocio.</p>
   <label>Rol de muestra<select value={role} onChange={e=>setRole(e.target.value as StudioRole)}><option value="owner">Administrador ficticio</option><option value="mechanic">Mecánico ficticio</option></select></label>
   <label>Plan de muestra<select value={plan} onChange={e=>setPlan(e.target.value as typeof plan)}>{['basic','plus','full'].map(p=><option key={p}>{p}</option>)}</select></label>
   <label>Estado de muestra<select value={state} onChange={e=>setState(e.target.value as WorkshopState)}>{['loading','eligible','owned','blocked','error','unavailable'].map(s=><option key={s}>{s}</option>)}</select></label>
   <label>Tamaño de muestra<select value={size} onChange={e=>setSize(e.target.value)}>{['responsive','desktop','notebook','tablet','phone'].map(s=><option key={s}>{s}</option>)}</select></label>
   <nav aria-label="Catálogo de laboratorio">{['components','tokens','pdf','branding','corporate','compact'].map(t=><Button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t==='components'?'Componentes':t==='tokens'?'Tokens R2':t==='branding'?'Logo del taller':t==='compact'?'Multipunto A4':t==='corporate'?'Corporate Premium':'PDF sintético'}</Button>)}</nav>
  </Surface>)
 const frames:Record<string,[number,number]>={desktop:[1440,900],notebook:[1366,650],tablet:[768,1024],phone:[390,844]}
 if(!embedded&&size!=='responsive'){const [width,height]=frames[size];const params=new URLSearchParams({frame:'1',state,role,plan,tab});return <main className="studio-viewport-lab">{controls}<div className="studio-viewport"><iframe title="Viewport sintético" width={width} height={height} src={'?'+params}/></div></main>}
 return <div className="studio-frame responsive" data-studio-only="BT-VISUAL-ARCHITECTURE-01"><AppShellView screen={screen} items={studioItems} copy={shellFixture(plan,role)} search={{value:search,onChange:setSearch,label:'Búsqueda sintética'}} searchRef={searchRef} preserveNavigationPosition={true} agendaEnabled={false} mobileMenuOpen={mobile} showAccount={account} showNotifications={notifications} onMenuChange={setMobile} onAccountChange={setAccount} onNotificationsChange={setNotifications} navigate={s=>{setScreen(s);setMobile(false);setAccount(false);setNotifications(false)}}>
  {!embedded&&controls}
  {tab==='components'&&<><WorkshopHomeView {...workshopFixture(state)} name={name} onNameChange={setName} onCreate={async e=>{e.preventDefault();setMessage('Acción sintética observada; no se creó un taller.')}} onRetry={()=>setMessage('Reintento sintético observado.')} onOpenOwn={()=>setMessage('Navegación sintética observada.')}/><Surface className="dashboard-card"><SectionHeading>Estados nativos reutilizables</SectionHeading><Button variant="primary" onClick={()=>setMessage('Acción de laboratorio observada.')}>Acción de muestra</Button><Button disabled>Acción bloqueada</Button><StatusMessage>{message}</StatusMessage></Surface></>}
  {tab==='branding'&&<Surface className="dashboard-card"><WorkshopLogoView url="" selected={false} busy={state==='loading'} enabled={state==='eligible'} canManage={role==='owner'} message={message} onSelect={()=>setMessage('Selección sintética observada; no se cargó ningún archivo.')} onSave={()=>setMessage('Acción sintética; sin operaciones de negocio.')} onCancel={()=>setMessage('Selección sintética cancelada.')}/></Surface>}
  {tab==='tokens'&&<Surface className="dashboard-card"><SectionHeading>Tokens semánticos R2</SectionHeading><dl>{Object.entries(resolveTokens(p=>getComputedStyle(document.documentElement).getPropertyValue(p))).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></Surface>}
  {tab==='compact'&&<Surface className="dashboard-card"><SectionHeading>Multipunto A4 · Sintético</SectionHeading><p>Una página resumen. Observaciones completas en el expediente inmutable autorizado.</p><article><h3>without-logo · draft</h3><a href={withoutlogodraft} download="without-logo-draft.pdf">Descargar muestra</a><iframe title="Compacto · without-logo · draft" src={withoutlogodraft}/></article><article><h3>without-logo · final</h3><a href={withoutlogofinal} download="without-logo-final.pdf">Descargar muestra</a><iframe title="Compacto · without-logo · final" src={withoutlogofinal}/></article><article><h3>with-logo · draft</h3><a href={withlogodraft} download="with-logo-draft.pdf">Descargar muestra</a><iframe title="Compacto · with-logo · draft" src={withlogodraft}/></article><article><h3>with-logo · final</h3><a href={withlogofinal} download="with-logo-final.pdf">Descargar muestra</a><iframe title="Compacto · with-logo · final" src={withlogofinal}/></article></Surface>}
  {tab==='corporate'&&<Surface className="dashboard-card"><SectionHeading>Corporate Premium · Muestras sintéticas</SectionHeading><p>Plantillas versionadas. Artefactos de prueba sin conexión, sesión ni generación de documentos.</p><article><h3>Cotización · sin logo</h3><a href={quotewithoutlogo} download="without-logo-quote.pdf">Descargar muestra</a><iframe title="Cotización · sin logo" src={quotewithoutlogo}/></article><article><h3>Cotización · con logo</h3><a href={quotewithlogo} download="with-logo-quote.pdf">Descargar muestra</a><iframe title="Cotización · con logo" src={quotewithlogo}/></article><article><h3>Inspección multipunto · sin logo</h3><a href={multipuntowithoutlogo} download="without-logo-multipunto.pdf">Descargar muestra</a><iframe title="Inspección multipunto · sin logo" src={multipuntowithoutlogo}/></article><article><h3>Inspección multipunto · con logo</h3><a href={multipuntowithlogo} download="with-logo-multipunto.pdf">Descargar muestra</a><iframe title="Inspección multipunto · con logo" src={multipuntowithlogo}/></article><article><h3>Trabajos realizados · sin logo</h3><a href={reportwithoutlogo} download="without-logo-report.pdf">Descargar muestra</a><iframe title="Trabajos realizados · sin logo" src={reportwithoutlogo}/></article><article><h3>Trabajos realizados · con logo</h3><a href={reportwithlogo} download="with-logo-report.pdf">Descargar muestra</a><iframe title="Trabajos realizados · con logo" src={reportwithlogo}/></article><article><h3>Entrega del vehículo · sin logo</h3><a href={handoverwithoutlogo} download="without-logo-handover.pdf">Descargar muestra</a><iframe title="Entrega del vehículo · sin logo" src={handoverwithoutlogo}/></article><article><h3>Entrega del vehículo · con logo</h3><a href={handoverwithlogo} download="with-logo-handover.pdf">Descargar muestra</a><iframe title="Entrega del vehículo · con logo" src={handoverwithlogo}/></article></Surface>}
  {tab==='pdf'&&<Surface className="dashboard-card"><SectionHeading>PDF de laboratorio · BORRADOR sintético</SectionHeading><p>Artefacto sintético reutilizado e inmutable. Esta vista no genera documentos ni consulta servicios.</p><a href={pdf} download="multipunto-sintetico-borrador.pdf">Descargar muestra sintética</a><iframe title="Vista previa PDF sintético" src={pdf}/></Surface>}
 </AppShellView></div>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Studio/></StrictMode>)
