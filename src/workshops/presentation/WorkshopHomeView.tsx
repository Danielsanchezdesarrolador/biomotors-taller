import {PlanComparison} from '../../plans/commercialPresentation'
import type {WorkshopHomeViewProps} from './contracts'
import {Button,Surface,StatusMessage,SectionHeading} from '../../design-system/primitives'
export function WorkshopHomeView({eligible,loading,name,notice,own,failed,unavailableOwn,onNameChange,onRetry,onCreate,onOpenOwn}:WorkshopHomeViewProps){
  return <Surface as="section" className="dashboard-card"><SectionHeading>Mi taller</SectionHeading><StatusMessage>{notice}</StatusMessage>
    {failed&&<Button disabled={loading} onClick={()=>onRetry()}>Reintentar consulta</Button>}
    {own?<div><h3>{own.name}</h3><p>Tu taller propio permanece vinculado, también si cambia tu plan.</p><Button disabled={loading} onClick={onOpenOwn}>Entrar a mi taller</Button></div>:eligible?<form onSubmit={e=>void onCreate(e)}><label>Nombre de mi taller<input value={name} onChange={e=>onNameChange(e.target.value)} minLength={2} maxLength={120} required disabled={loading}/></label>
      <p>Una licencia se vincula a un solo taller. No se incorporan datos de otros talleres.</p><Button className="rp-primary" disabled={loading}>Crear mi taller</Button></form>
    :loading?<p role="status">Consultando la vinculación de tu taller…</p>:failed?<p>No se pudo confirmar la vinculación. Reintenta la consulta; no se creará otro taller sin validación del servidor.</p>:unavailableOwn?<p>Existe un taller propio vinculado o una titularidad previa. No se confirmó acceso a ese taller y no se creará otro. Revalida tu sesión o solicita revisar la membresía existente.</p>:<PlanComparison/>}</Surface>
}
