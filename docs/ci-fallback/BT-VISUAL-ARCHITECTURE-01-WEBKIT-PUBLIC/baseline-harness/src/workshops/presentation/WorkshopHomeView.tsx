import {PlanComparison} from '../../plans/commercialPresentation'
import type {WorkshopHomeViewProps} from './contracts'
export function WorkshopHomeView({eligible,loading,name,notice,own,failed,unavailableOwn,onNameChange,onRetry,onCreate,onOpenOwn}:WorkshopHomeViewProps){
  return <section className="dashboard-card"><h2>Mi taller</h2><p role="status">{notice}</p>
    {failed&&<button disabled={loading} onClick={()=>onRetry()}>Reintentar consulta</button>}
    {own?<div><h3>{own.name}</h3><p>Tu taller propio permanece vinculado, también si cambia tu plan.</p><button disabled={loading} onClick={onOpenOwn}>Entrar a mi taller</button></div>:eligible?<form onSubmit={e=>void onCreate(e)}><label>Nombre de mi taller<input value={name} onChange={e=>onNameChange(e.target.value)} minLength={2} maxLength={120} required disabled={loading}/></label>
      <p>Una licencia se vincula a un solo taller. No se incorporan datos de otros talleres.</p><button className="rp-primary" disabled={loading}>Crear mi taller</button></form>
    :loading?<p role="status">Consultando la vinculación de tu taller…</p>:failed?<p>No se pudo confirmar la vinculación. Reintenta la consulta; no se creará otro taller sin validación del servidor.</p>:unavailableOwn?<p>Existe un taller propio vinculado o una titularidad previa. No se confirmó acceso a ese taller y no se creará otro. Revalida tu sesión o solicita revisar la membresía existente.</p>:<PlanComparison/>}</section>
}
