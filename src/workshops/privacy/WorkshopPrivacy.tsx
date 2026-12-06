import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { AuthController } from '../../auth/controller'
import {CommercialFailure} from '../../plans/commercialErrors'
import { workshopRpc } from '../client'
import { blankProfile, normalizedProfile, type PrivacyState, type Profile } from './model'
import { BUSINESS_SAVED_MESSAGE, PrivacyView } from './PrivacyView'

const Registration = lazy(()=>import('../../selfreg/WorkshopRegistration'))
const publicSelfreg=import.meta.env.VITE_BT_CLIENT_SELFREG_ENABLED==='true'
export default function WorkshopPrivacy({controller,workshopId}:{controller:AuthController;workshopId:string}){
  const [digitalContract,setDigitalContract]=useState(import.meta.env.VITE_BT_PILOT_TERMS_ENABLED==='true')
  const [automaticContract,setAutomaticContract]=useState(false)
  const [contractStatus,setContractStatus]=useState<string>()
  const [state,setState]=useState<PrivacyState|null>(null)
  const [profile,setProfile]=useState<Profile>(blankProfile)
  const [client,setClient]=useState<SupabaseClient|null>(null)
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const revision=useRef(0)
  const mutating=useRef(false)
  async function perform(name:string,args:Record<string,unknown>={},saved=false,preserveDraft=false) {
    if(mutating.current)return
    mutating.current=true
    const current=++revision.current
    setBusy(true);setMessage('')
    try{
      const response=await workshopRpc(controller,name,{w:workshopId,...args}) as PrivacyState
      if(import.meta.env.VITE_BT_PILOT_TERMS_ENABLED==='true'){
        try{
          const terms=await workshopRpc(controller,'bt_pilot_terms_state',{w:workshopId}) as {workshopId?:string;status?:string;automatic?:boolean}
          if(current===revision.current){
            setDigitalContract(terms?.workshopId!==workshopId||terms.status!=='off')
            setAutomaticContract(terms?.workshopId===workshopId&&terms.automatic===true)
            setContractStatus(terms?.workshopId===workshopId ? terms.status : undefined)
          }
        }catch{if(current===revision.current){setDigitalContract(true);setContractStatus(undefined)}}
      }
      if(current!==revision.current)return
      if(response?.workshopId!==workshopId||!Number.isSafeInteger(response.revision)||!Array.isArray(response.history))throw Error('INVALID_RESPONSE')
      setState(response);if(!preserveDraft)setProfile({...blankProfile,...response.profile})
      if (saved) setMessage(name==='bt_privacy_save'?BUSINESS_SAVED_MESSAGE:'Guardado correctamente.')
      if (name === 'bt_privacy_save') window.dispatchEvent(new CustomEvent('bt:workshop-privacy-saved', { detail: workshopId }))
      if(response.operations?.canRead===true){
        const bound=await controller.personalPlanClient()
        if(current===revision.current)setClient(bound)
      }else setClient(null)
    }catch(error){if(current===revision.current){
      setClient(null)
      if(error instanceof CommercialFailure&&['session','permission'].includes(error.reason)){setState(null);setProfile(blankProfile)}
      setMessage('No se pudo confirmar la operación. Verifica tu sesión o vuelve a cargar los datos.')
    }}
    finally{if(current===revision.current){mutating.current=false;setBusy(false)}}
  }
  useEffect(()=>{
    void perform('bt_privacy_read')
    return ()=>{revision.current++;mutating.current=false}
  },[controller,workshopId])
  if(!state)return <section className="dashboard-card"><p role="status">{message||'Verificando datos empresariales…'}</p>
    {message&&<button type="button" onClick={()=>void perform('bt_privacy_read')}>Volver a cargar</button>}</section>
  const userId=controller.getSnapshot().context?.userId
  const operations={...state.operations,canAdmit:publicSelfreg&&state.operations?.canAdmit===true}
  return <PrivacyView state={{...state,operations}} profile={profile} digitalContract={digitalContract} automaticContract={automaticContract} contractStatus={contractStatus} onRefreshContract={()=>void perform('bt_privacy_read',{},false,true)} busy={busy} message={message} onEdit={next=>{setProfile(next);setMessage('')}}
    onSave={()=>{try{void perform('bt_privacy_save',{expected:state.revision,p:normalizedProfile(profile)},true)}catch{setMessage('Revisa los campos requeridos, el RUT y los correos electrónicos.')}}}
    onCancel={()=>{setProfile({...blankProfile,...state.profile});setMessage('')}}
    onRequest={()=>void perform('bt_privacy_request',{expected:state.revision,confirmed:true,preview_hash:state.previewHash},true)}
    onTerms={(rev,ref,document_version,document_sha)=>void perform('bt_privacy_accept_terms',{rev,ref,document_version,document_sha},true)}
    registration={operations.canRead===true&&userId&&client&&<Suspense fallback={<p>Cargando enlaces…</p>}>
      <Registration managedHistory client={client} workshopId={workshopId} userId={userId} onBack={()=>void perform('bt_privacy_read')} onAccepted={()=>void perform('bt_privacy_read')}/>
    </Suspense>}/>
}
