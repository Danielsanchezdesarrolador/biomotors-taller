import {createRoot} from 'react-dom/client'
import {CreatorConsole} from '../../src/creator/CreatorConsole'
import type {AuthController, AuthState} from '../../src/auth/controller'
import '../../src/styles.css'
import '../../src/premium.css'

const id='00000000-0000-4000-8000-000000000001'
const templateKeys=['purpose','providers','transfers','retention','rights']
const clauses=Object.fromEntries(templateKeys.map(k=>[k,'Cláusula de laboratorio sintético: '+k]))
const date='2026-01-02T00:00:00Z'
const text='Aviso completamente sintético para comprobar la interfaz.'
const hash=async (value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('')
const state={
  aal:'aal1', actor:{phase:'no-membership',identityId:id,authorityVersion:1} as AuthState,
  template:{version:'approved-fixture',approved:true,approvedAt:date,clauses},
  status:'pending', contract:{ref:null as string|null,version:null as string|null,sha:null as string|null},
  termsAccepted:false, authorized:false, fail:false, leak:false, tamper:false,
  calls:[] as [string,Record<string,unknown>][],
}
const listeners=new Set<()=>void>()
Object.assign(window,{creatorFixture:{
  state,
  logout:()=>{state.actor={phase:'anonymous',message:'Sesión cerrada'};for(const cb of listeners)cb()},
}})
async function rpc(name:string,args:Record<string,unknown>={}){
  state.calls.push([name,args])
  if(name==='bt_creator_overview')return {data:{workshops:[],recentEvents:[],billingEnabled:false,manualPlanEnforcementEnabled:false}}
  if(state.aal!=='aal2'||state.actor.phase==='anonymous')return {error:'DENIED'}
  if(name==='bt_creator_privacy_read'){
    const detail=args.w===id
    const offset=args.page_offset
    const base={
      workshopId:id,name:'Taller Sintético Creador',revision:2,version:'SELFREG-CL-20260102-2',
      templateVersion:'approved-fixture',templateApproved:true,status:state.status,sha256:await hash(text),
      requestedAt:date,approvedAt:state.status==='approved'?date:null,currentProfile:true,latest:true,
      termsAccepted:state.termsAccepted,technicalAuthorized:state.authorized,admissionConfigured:false,
      rendered:detail?(state.tamper?'Texto distinto':text):null,
      termsRef:detail?state.contract.ref:state.leak?'MUST-NOT-RENDER':null,
      termsVersion:detail?state.contract.version:null,termsSha256:detail?state.contract.sha:null,
    }
    const draft={...base,revision:1,version:'SELFREG-CL-20260102-1',templateVersion:'draft-1',
      templateApproved:false,status:'pending',latest:false,termsAccepted:false,technicalAuthorized:false,
      termsRef:null,termsVersion:null,termsSha256:null}
    const next={...base,workshopId:'00000000-0000-4000-8000-000000000002',name:'Taller Segunda Página',
      templateApproved:false,status:'pending'}
    return {data:{template:state.template,pending:1,approved:state.status==='approved'?1:0,
      authorized:state.authorized?1:0,hasMore:!detail&&offset===0,rows:detail?[base,draft]:offset===25?[next]:[base]}}
  }
  if(state.fail){state.fail=false;return {error:'UNCERTAIN'}}
  if(name==='bt_privacy_approve_template'){
    state.template={version:String(args.v),approved:true,approvedAt:date,clauses:args.c as typeof clauses}
  }else if(name==='bt_privacy_approve_notice'){
    if(args.w!==id||args.rev!==2||args.document_sha!==await hash('Documento sintético para probar el digest.'))return {error:'INVALID'}
    state.status='approved'
    state.contract={ref:String(args.ref),version:String(args.document_version),sha:String(args.document_sha)}
  }else if(name==='bt_privacy_authorize'){
    if(args.w!==id||args.rev!==2||!state.termsAccepted)return {error:'INVALID'}
    state.authorized=args.enable===true
  }else return {error:'UNEXPECTED'}
  return {data:null}
}
const controller={
  subscribe:(cb:()=>void)=>{listeners.add(cb);return ()=>listeners.delete(cb)},
  getSnapshot:()=>state.actor,
  personalPlanClient:async()=>({
    auth:{mfa:{getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:state.aal}})}},
    rpc,
  }),
} as unknown as AuthController
createRoot(document.getElementById('root')!).render(<CreatorConsole controller={controller} onBack={()=>{}}/>)
