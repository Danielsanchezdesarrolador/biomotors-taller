import {StrictMode,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {AppShell,type Screen} from '../../src/layout/AppShell'
import {WorkshopHomeView} from '../../src/workshops/presentation/WorkshopHomeView'
import {shellFixture,workshopFixture,type WorkshopState,type StudioRole} from '../design-studio/fixtures'
import '../../src/styles.css'
import '../../src/premium.css'
import '../../src/auth/personal.css'
function Parity(){const query=new URLSearchParams(location.search),state=(query.get('state')||'eligible')as WorkshopState,plan=(query.get('plan')||'full')as 'basic'|'plus'|'full',role=(query.get('role')||'owner')as StudioRole
 const [screen,setScreen]=useState<Screen>('mitaller'),[search,setSearch]=useState(''),[name,setName]=useState('Taller de laboratorio'),[notice,setNotice]=useState('')
 return <AppShell screen={screen} onNavigate={setScreen} preserveNavigationPosition search={{value:search,onChange:setSearch,label:'Búsqueda sintética'}} copy={shellFixture(plan,role)} accountControls={<button type="button" onClick={()=>setNotice('Cuenta sintética')}>Cuenta de laboratorio</button>}><h1>Laboratorio de paridad R2</h1><p role="status" data-selected-screen>{screen}</p><label>Borrador no controlado<input aria-label="Borrador no controlado" defaultValue=""/></label><WorkshopHomeView {...workshopFixture(state)} name={name} onNameChange={setName} onCreate={async e=>{e.preventDefault();setNotice('Acción sintética')}} onRetry={()=>setNotice('Reintento sintético')} onOpenOwn={()=>setNotice('Entrar sintético')}/><p data-action-status>{notice}</p></AppShell>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Parity/></StrictMode>)
