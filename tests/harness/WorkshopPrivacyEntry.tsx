import {createRoot} from 'react-dom/client'
import type {AuthController} from '../../src/auth/controller'
import {AppShell} from '../../src/layout/AppShell'
import WorkshopPrivacy from '../../src/workshops/privacy/WorkshopPrivacy'
import PublicRegistration from '../../src/selfreg/PublicRegistration'
import {blankProfile,type PrivacyState,type Profile} from '../../src/workshops/privacy/model'
import {sha256} from '../../src/selfreg/contracts'
import '../../src/design-system/tokens.css'
import '../../src/styles.css'
import '../../src/premium.css'

const preview = new URLSearchParams(location.search)
const publicView=preview.has('public')
const authorized=preview.has('authorized')
const historical=preview.has('history')
const conditions=preview.has('conditions')
const documentText='Documento sintetico de validacion. No es un contrato aprobado.'
const existingLink='00000000-0000-4000-8000-000000000424'
const existingRequest='00000000-0000-4000-8000-000000000426'
const listPayload={name:'Persona de revisión',rut:'11111111-1',email:'historico@example.test',phone:'+56900000001',
  make:'Toyota',model:'Corolla',plate:'HIST51',year:2024,mileage:null,consent:true,noticeVersion:'SELFREG-CL-20990101-1'}
let revoked=false, reviewed=false
const capabilities={canRead:true,canReview:historical||authorized,canRevoke:historical||authorized,
  canIssue:authorized,canAdmit:authorized}
const wid='00000000-0000-4000-8000-000000000421'
const uid='00000000-0000-4000-8000-000000000422'
const example:Profile={...blankProfile,name:'Taller Sintético Aurora',legalName:'Aurora Pruebas SpA',
  rut:'11111111-1',trade:'Mantenimiento y reparación de vehículos',representative:'Responsable sintético',
  address:'Avenida de Pruebas 100',commune:'Comuna de prueba',region:'Región de prueba',phone:'+56900000001',
  email:'contacto@example.test',privacyEmail:'privacidad@example.test'}
const storage='privacy-fixture:'+wid
let state:PrivacyState={workshopId:wid,profile:example,revision:1,complete:true,templateApproved:false,
  preview:null,previewHash:null,notice:null,history:[],termsAccepted:false,technicalAuthorized:false,eligible:true,operations:capabilities}
if(!publicView){
  const before=sessionStorage.getItem(storage)
  if(before)state=JSON.parse(before)
}
async function refreshPreview(){
  state.preview='Aviso de privacidad\n\nResponsable: '+state.profile.legalName+'\n\nContacto de privacidad: '+state.profile.privacyEmail+
    '\n\nDatos y finalidades: Pendiente de aprobación jurídica.\n\nDerechos y consentimiento: Pendiente de aprobación jurídica.'
  state.previewHash=await sha256(state.preview)
}
const snapshot={context:{workshop:{id:wid,name:'Taller Sintético Aurora'},userId:uid,role:'admin',displayName:'Cuenta sintética'}}
const controller={getSnapshot:()=>snapshot,personalPlanClient:async()=>({
  rpc:async(name:string,args:Record<string,unknown>)=>{
    if(args.w!==wid)throw Error('OUTSIDE_FIXTURE')
    switch(name){
      case 'bt_privacy_read':
        await refreshPreview()
        if(authorized||conditions)state={...state,eligible:true,technicalAuthorized:authorized,termsAccepted:authorized||state.termsAccepted,
          templateApproved:true,notice:{revision:2,version:'SELFREG-CL-20990101-2',template_version:'synthetic-2',
          status:'approved',rendered:state.preview!,sha256:state.previewHash!,approved_at:'2099-01-01T00:00:00Z',terms_ref:'SYNTHETIC-IMMUTABLE-01',terms_version:'fixture-v1',terms_sha256:await sha256(documentText)}}
        break
      case 'bt_selfreg_dashboard':
        if(args.submission===existingRequest)return {data:{actorId:uid,matches:{customers:[],vehicles:[]}},error:null}
        return {data:{actorId:uid,links:historical?[{id:existingLink,expires_at:'2099-01-01T00:00:00Z',
          revoked_at:revoked?'2098-12-01T00:00:00Z':null,uses:1,max_uses:20}]:[]},error:null}
      case 'bt_selfreg_list':return {data:{actorId:uid,rows:historical?[{id:existingRequest,workshopId:wid,version:1,
        status:reviewed?'accepted':'pending',payload:listPayload,createdAt:'2098-11-01T00:00:00Z'}]:[]},error:null}
      case 'bt_selfreg_revoke':
        if(!historical||args.lid!==existingLink)throw Error('UNEXPECTED_REVOKE')
        revoked=true
        break
      case 'bt_selfreg_review':
        if(!historical||args.sid_request!==existingRequest||(args.body as {noticeVersion:string}).noticeVersion!==listPayload.noticeVersion)
          throw Error('UNEXPECTED_REVIEW')
        reviewed=true
        return {data:{actorId:uid,status:'accepted',customerId:'00000000-0000-4000-8000-000000000600',
          vehicleId:'00000000-0000-4000-8000-000000000601'},error:null}
      case 'bt_privacy_accept_terms':
        if(!conditions||args.rev!==2||args.ref!=='SYNTHETIC-IMMUTABLE-01'||args.document_version!=='fixture-v1'||args.document_sha!==await sha256(documentText))
          throw Error('UNEXPECTED_ACCEPTANCE')
        state={...state,termsAccepted:true}
        break
      case 'bt_selfreg_issue':
        if(!authorized||typeof args.token_hash!=='string'||!/^[a-f0-9]{64}$/.test(args.token_hash)||args.hours!==24||args.max_uses!==20)throw Error('UNEXPECTED_ISSUE')
        return {data:'00000000-0000-4000-8000-000000000499',error:null}
      case 'bt_privacy_save':
        if(args.expected!==state.revision)throw Error('STALE')
        state={...state,profile:args.p as Profile,revision:state.revision+1,notice:null}
        await refreshPreview()
        break
      case 'bt_privacy_request':
        if(args.preview_hash!==state.previewHash)throw Error('STALE')
        state.notice={revision:1,version:'SELFREG-CL-20990101-1',template_version:'draft-1',status:'pending',
          sha256:state.previewHash!,rendered:state.preview!,approved_at:null,terms_ref:null,terms_version:null,terms_sha256:null}
        state.history=[{version:state.notice.version,status:'pending',sha256:state.notice.sha256,approvedAt:null}]
        break
      default:throw Error('UNEXPECTED_RPC')
    }
    sessionStorage.setItem(storage,JSON.stringify(state))
    return {data:state,error:null}
  }
})} as unknown as AuthController
const root=createRoot(document.getElementById('root')!)
root.render(publicView?<PublicRegistration token={'A'.repeat(43)}/>:
  <AppShell screen="mitaller" preserveNavigationPosition onNavigate={()=>{}} copy={{workshopTitle:"Taller Sintético Aurora",workshopSubtitle:"Sesión de prueba",workshopStatus:"Administrador",version:"ByteTorque · R2 Premium",accountTitle:"Cuenta sintética",accountSubtitle:"Administrador",notifications:"Sin notificaciones"}}><WorkshopPrivacy controller={controller} workshopId={wid}/></AppShell>)
