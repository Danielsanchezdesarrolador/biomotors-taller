import { PlanBadge } from '../plans/PlanBadge'
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import type { AuthController } from '../auth/controller'
import type { PlanStatus } from '../plans/planStatus'
import { planLabel } from '../plans/planStatus'
import { BrandLogo } from '../brand/BrandLogo'
import '../auth/personal.css'
import './mechanicWorkspace.css'

export function MechanicWorkspace({controller, plan, controls}:{
 controller:AuthController; plan:PlanStatus|null; controls:ReactNode
}) {
 const [Orders,setOrders]=useState<ComponentType<{controller:AuthController}>|null>(null)
 const [failed,setFailed]=useState(false)
 const context=controller.getSnapshot().context
 useEffect(()=>{
  let active=true
  if(import.meta.env.VITE_BT_CP04_PRIVATE_ENABLED==='true') {
   void import('../ordenes/Cp04PrivatePanel').then(module=>{
    if(active)setOrders(()=>module.Cp04PrivatePanel)
   }).catch(()=>{if(active)setFailed(true)})
  }
  return()=>{active=false}
 },[controller])
 if(context?.role!=='mechanic')return <p role="alert">Acceso técnico no autorizado.</p>
 return <main className="personal-home bt-mechanic-workspace">
  <header className="bt-mechanic-header">
   <BrandLogo surface="dark"/>
   <div className="bt-mechanic-identity">
    <strong>{context.displayName||'Cuenta del taller'}</strong>
    <p><span>Mecánico · {context.workshop.name}</span> <PlanBadge plan={plan?.effectivePlan??null} text={planLabel(plan)}/></p>
   </div>
   {controls}
  </header>
  <section className="bt-mechanic-orders" aria-label="Área técnica">
   <h1 className="bt-mechanic-area-title">Tu espacio de trabajo técnico</h1>
   {failed?<p role="alert">No se pudo cargar el área técnica.</p>:Orders?<Orders controller={controller}/>:
    <p role="status">Las órdenes requieren el módulo operativo autorizado del taller.</p>}
  </section>
 </main>
}
