import {useEffect,useRef,useState,type FormEvent} from 'react'
import type {AuthController} from '../auth/controller'
import {parsePlanStatus,planLabel} from '../plans/planStatus'
import {requestIdentity,workshopRpc,uuid} from './client'
export function useWorkshopHome({controller,planSnapshot,onCreated}:{controller:AuthController;planSnapshot?:string;onCreated?:(id:string)=>Promise<void>}){
  const [eligible,setEligible]=useState(false),[loading,setLoading]=useState(true),[name,setName]=useState(''),[notice,setNotice]=useState('')
  const [own,setOwn]=useState<{id:string;name:string}|null>(null),[failed,setFailed]=useState(false),[unavailableOwn,setUnavailableOwn]=useState(false),[retry,setRetry]=useState(0)
  const busy=useRef(false),identity=useRef(requestIdentity())
  useEffect(()=>{let active=true;setLoading(true);setFailed(false);setEligible(false);void workshopRpc(controller,'bt_commercial_own_workshop').then(value=>{
    const data=value as {personalPlan:unknown;canCreate:unknown;workshop:{id:string;name:string}|null;bound:unknown;blockedByOwnership:unknown}
    const plan=parsePlanStatus(data.personalPlan)
    if(!plan||plan.scope!=='personal'||typeof data.canCreate!=='boolean'||typeof data.bound!=='boolean'||typeof data.blockedByOwnership!=='boolean'||data.workshop&&(!uuid.test(data.workshop.id)||typeof data.workshop.name!=='string'))throw Error('INVALID')
    if(active){setOwn(data.workshop);setUnavailableOwn(!data.workshop&&(data.bound||data.blockedByOwnership));setEligible(data.canCreate&&!data.workshop&&!data.bound&&!data.blockedByOwnership&&['plus','full'].includes(plan.effectivePlan));setNotice(planLabel(plan))}
  }).catch(()=>{if(active){setOwn(null);setEligible(false);setFailed(true);setNotice('No se pudo verificar tu taller propio. La creación permanece bloqueada.')}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[controller,planSnapshot,retry])
  async function create(event:FormEvent) {
    event.preventDefault();if(busy.current||!eligible)return;busy.current=true;setLoading(true)
    try{
      const result=await workshopRpc(controller,'bt_plan04_create_workshop',{p_name:name.trim(),p_request_id:identity.current.for(name.trim())}) as {workshopId?:string}
      if(!result||!result.workshopId||!uuid.test(result.workshopId))throw Error('INVALID')
      if(onCreated)await onCreated(result.workshopId)
      else {await controller.choose(result.workshopId);if(controller.getSnapshot().context?.workshop.id!==result.workshopId)throw Error('ACCESS_NOT_CONFIRMED')}
      identity.current.clear()
    }catch{setNotice('No se pudo crear el taller. Revalida tu plan; al reintentar se conserva el identificador de la operación.')}
    finally{busy.current=false;setLoading(false)}
  }
 return {eligible,loading,name,notice,own,failed,unavailableOwn,onNameChange:setName,onRetry:()=>setRetry(n=>n+1),onCreate:create,onOpenOwn:()=>{if(own)void (onCreated?onCreated(own.id):controller.choose(own.id))}}
}
