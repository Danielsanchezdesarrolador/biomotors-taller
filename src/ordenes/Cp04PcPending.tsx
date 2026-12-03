import {useEffect,useState} from 'react'
import type {Finding} from './cp04Contracts'
import type {cp04PcRepository,PcPending} from './cp04PcRepository'

export function Cp04PcPending({repository,orderId,vehicleId,onRefreshed,onPending}:{
 repository:Pick<ReturnType<typeof cp04PcRepository>,'findingsForOrder'>&Partial<Pick<ReturnType<typeof cp04PcRepository>,'recoverPc'>>
 orderId:string;vehicleId:string;onRefreshed:(records:Finding[])=>void;onPending?:(count:number)=>void
}){
 const [state,setState]=useState<PcPending>()
 const [failed,setFailed]=useState(false)
 const [action,setAction]=useState<{n:number;discard:boolean}>({n:0,discard:false})
 useEffect(()=>{
   let here=true
   if(repository.recoverPc)onPending?.(1)
   if(repository.recoverPc)void repository.recoverPc(orderId,vehicleId,action.discard)
    .then(async info=>{
      if(!here)return
      setFailed(false);setState(info);onPending?.(info.pending)
      if(info.changed||action.n){const next=await repository.findingsForOrder(orderId);if(here)onRefreshed(next)}
    }).catch(()=>{if(here){setFailed(true);onPending?.(1)}})
   return ()=>{here=false;onPending?.(0)}
 },[repository,orderId,vehicleId,action,onRefreshed,onPending])
 if(failed)return <div role="status">
   <span>No se pudieron verificar los cambios cifrados de esta orden.</span>
   <button type="button" className="cp04-secondary" onClick={()=>setAction(a=>({n:a.n+1,discard:false}))}>Reconsultar pendientes</button>
 </div>
 if(!state?.pending)return null
 return <div role="status">
   <span>{state.pending} cambio(s) cifrado(s) sin confirmar para esta OT.</span>
   {!!state.notice&&<p>Hay borradores guardados hace 7 días o más.</p>}
   {!!state.review&&<p>Revisa las operaciones guardadas hace 30 días o más.</p>}
   <button type="button" className="cp04-secondary" onClick={()=>setAction(a=>({n:a.n+1,discard:false}))}>Reconsultar pendientes</button>
   {!!state.terminal&&<button type="button" className="cp04-secondary" onClick={()=>{
     if(window.confirm('¿Descartar los borradores de esta OT que el servidor ya rechazó?'))setAction(a=>({n:a.n+1,discard:true}))
   }}>Descartar cambios rechazados</button>}
 </div>
}
