import { defineConfig, normalizePath, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import {visualBoundaries} from './scripts/architecture/boundaries.ts'
import {relativeModuleIds} from './scripts/architecture/moduleInventory.ts'
import { fileURLToPath } from 'node:url'
const root = normalizePath(fileURLToPath(new URL('.', import.meta.url)))
function selfregPerimeterOrigin(value: string | undefined): string {
  let url: URL
  try { url = new URL(value ?? '') } catch { throw Error('Invalid VITE_BT_SELFREG_PERIMETER_URL') }
  const labels = url.hostname.split('.')
  if (url.protocol !== 'https:' || url.port || url.username || url.password ||
      url.pathname !== '/client-selfreg' || url.search || url.hash ||
      value !== url.origin + '/client-selfreg' || url.hostname.length > 253 || labels.length < 2 ||
      !labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) ||
      !/^[a-z]{2,63}$/.test(labels.at(-1) ?? ''))
    throw Error('Invalid VITE_BT_SELFREG_PERIMETER_URL')
  return url.origin
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env }
  for (const [name, value] of Object.entries(env)) {
    if (!name.startsWith('VITE_') || !value) continue
    if (/SECRET|SERVICE_ROLE|PASSWORD/i.test(name) || value.startsWith('sb_secret_'))
      throw new Error('Unsafe public environment configuration; no build was generated.')
  }
  if (env.VITE_BT_PLAN04_WORKSHOPS_ENABLED === 'true' && env.VITE_BT_PLAN04_PRIVATE_ENABLED !== 'true')
    throw new Error('Workshop candidates require verified personal plans.')
  if (env.VITE_BT_PLAN04_PRIVATE_ENABLED === 'true' &&
      (env.VITE_BT_CREATOR_PRIVATE_ENABLED !== 'true' || env.VITE_BT_AUTH_R1_ENABLED !== 'true'))
    throw new Error('Personal plans require verified R1 Auth and private Creator permissions.')
  const pilotTermsEnabled = env.VITE_BT_PILOT_TERMS_ENABLED === 'true'
  if (pilotTermsEnabled && (env.VITE_BT_CREATOR_PRIVACY_ENABLED !== 'true' || env.VITE_BT_WORKSHOP_PRIVACY_ENABLED !== 'true'))
    throw new Error('Pilot terms require the private Workshop and Creator privacy surfaces.')
  if (env.VITE_BT_CREATOR_PRIVACY_ENABLED === 'true' && env.VITE_BT_CREATOR_PRIVATE_ENABLED !== 'true')
    throw new Error('Creator privacy requires the private Creator console.')
  if (env.VITE_BT_CREATOR_PRIVATE_ENABLED === 'true' && env.VITE_BT_AUTH_R1_ENABLED !== 'true')
    throw new Error('Creator private console requires verified R1 Auth.')
  if (env.VITE_BT_CP03_PRIVATE_ENABLED === 'true' && env.VITE_BT_AUTH_R1_ENABLED !== 'true')
    throw new Error('CP03 private access requires R1 authentication; refusing build.')
  if (
    env.VITE_BT_CP04_PRIVATE_ENABLED === 'true' &&
    (env.VITE_BT_AUTH_R1_ENABLED !== 'true' || env.VITE_BT_CP03_PRIVATE_ENABLED !== 'true')
  )
    throw new Error('CP04 needs verified Auth R1 + CP03 directory before private build.')
  if (env.VITE_BT_CP05_PRIVATE_ENABLED === 'true' && env.VITE_BT_CP04_PRIVATE_ENABLED !== 'true')
    throw new Error('CP05 requires CP04 private rollout.')
  if(env.VITE_BT_CP06_PRIVATE_ENABLED==='true'&&env.VITE_BT_CP04_PRIVATE_ENABLED!=='true')throw new Error('CP06 requires verified CP03/CP04 private rollout.')
  if(env.VITE_BT_CP05_DOCUMENTS_ENABLED==='true'&&env.VITE_BT_CP05_PRIVATE_ENABLED!=='true')throw new Error('CP05 documents require private CP05.')
  if(env.VITE_BT_CP05_EMAIL_ENABLED==='true'&&env.VITE_BT_CP05_DOCUMENTS_ENABLED!=='true')throw new Error('CP05 email requires approved private documents.')
  if (env.VITE_BT_FLOW_LIVE_02_ENABLED === 'true' &&
      (env.VITE_BT_CP05_PRIVATE_ENABLED !== 'true' ||
       env.VITE_BT_CP05_DOCUMENTS_ENABLED !== 'true' ||
       env.VITE_BT_AUTH_R1_ENABLED !== 'true'))
    throw new Error('BT-FLOW-LIVE-02 requires private CP05, documents and R1 Auth.');
  if(env.VITE_BT_RECORDS_PRIVATE_ENABLED==='true' && env.VITE_BT_CP03_PRIVATE_ENABLED!=='true')
    throw new Error('Record management requires the authenticated private directory.')
  if(env.VITE_BT_FINAL_ARCHIVE_ENABLED==='true' && (env.VITE_BT_CP03_PRIVATE_ENABLED!=='true'||env.VITE_BT_CP05_PRIVATE_ENABLED!=='true'||env.VITE_BT_CP06_PRIVATE_ENABLED!=='true'))throw new Error('Final archive requires private directory, CP05 and CP06.')
  if(env.VITE_BT_AGENDA_ENABLED==='true'&&['VITE_BT_AUTH_R1_ENABLED','VITE_BT_CP03_PRIVATE_ENABLED','VITE_BT_CP04_PRIVATE_ENABLED','VITE_BT_CP05_PRIVATE_ENABLED','VITE_BT_CP06_PRIVATE_ENABLED','VITE_BT_CP05_DOCUMENTS_ENABLED','VITE_BT_FLOW_LIVE_02_ENABLED','VITE_BT_FINAL_ARCHIVE_ENABLED','VITE_BT_RECORDS_PRIVATE_ENABLED'].some(flag=>env[flag]!=='true'))throw new Error('Agenda requires verified private intake, quotes, history and final archive.')
  if(env.VITE_BT_MULTIPUNTO_V2_ENABLED==='true'&&env.VITE_BT_CP04_PRIVATE_ENABLED!=='true')throw new Error('Multipunto V2 requires authenticated private CP04.')
  if(env.VITE_BT_CLIENT_SELFREG_ENABLED==='true'&&env.VITE_BT_CP03_PRIVATE_ENABLED!=='true')throw new Error('Client registration requires CP03.')
  const selfregOrigin = env.VITE_BT_CLIENT_SELFREG_ENABLED === 'true'
    ? selfregPerimeterOrigin(env.VITE_BT_SELFREG_PERIMETER_URL) : undefined
  if(env.VITE_BT_WORKSHOP_PRIVACY_ENABLED==='true'&&env.VITE_BT_PLAN04_WORKSHOPS_ENABLED!=='true')
    throw new Error('Workshop privacy requires the private workshop surface.')
  if(env.VITE_BT_SELFREG_WORKSHOP_NOTICE_ENABLED==='true'&&
     (env.VITE_BT_WORKSHOP_PRIVACY_ENABLED!=='true'||env.VITE_BT_CLIENT_SELFREG_ENABLED!=='true'))
    throw new Error('Workshop-specific registration notices require both privacy and SELFREG.')
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (key && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))
    throw new Error('Only a Supabase publishable key may be included in the frontend.')
  if (env.VITE_SUPABASE_ANON_KEY)
    throw new Error('Remove the legacy public key; configure VITE_SUPABASE_PUBLISHABLE_KEY.')
  return {
    plugins: [
      visualBoundaries(),
      react(),
      {
        name:'cp04-private-csp',
        apply:'build',
        transformIndexHtml(){
          if(env.VITE_BT_CP04_PRIVATE_ENABLED!=='true')return
          const connect=["'self'"]
          if(env.VITE_SUPABASE_URL){
            const backend=new URL(env.VITE_SUPABASE_URL)
            if(backend.protocol!=='https:'&&!(backend.protocol==='http:'&&['127.0.0.1','localhost'].includes(backend.hostname)))
              throw Error('Unsafe CP04 API origin')
            connect.push(backend.origin,backend.origin.replace(/^http/,'ws'))
          }
          const imageOrigin=connect[1]??''
          if(selfregOrigin&&!connect.includes(selfregOrigin))connect.push(selfregOrigin)
          const csp=[
            "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob: "+imageOrigin, "font-src 'self' data:",
            "connect-src "+connect.join(' '), "frame-src 'self' blob:", "worker-src 'self' blob:",
            "object-src 'none'", "base-uri 'self'", "form-action 'self'",
          ].join('; ')
          return [{tag:'meta',attrs:{'http-equiv':'Content-Security-Policy',content:csp},injectTo:'head-prepend' as const}]
        },
      },
      {
        name: 'official-public-boundary',
        generateBundle() {
          const files = [...this.getModuleIds()].map((id) => normalizePath(id))
          const application = files.filter(
            (id) =>
              id.startsWith(root + 'src/') ||
              id.startsWith(root + 'tests/') ||
              id.startsWith(root + 'server/')
          )
          // Shared presentation only, with no permission to import private workshops.
          const sharedPlanPresentation = /\/src\/plans\/commercialPresentation\.(?:tsx|css)$/
          const sharedPlanPresentationEnabled = env.VITE_BT_CP03_PRIVATE_ENABLED==='true' || env.VITE_BT_PLAN04_WORKSHOPS_ENABLED==='true'
          const forbidden = application.filter(
            (id) =>
              /\.test\./.test(id) ||
              (sharedPlanPresentation.test(id) && !sharedPlanPresentationEnabled) ||
              (id.includes('/src/email/') && (env.VITE_BT_ARCHIVED_EMAIL_ENABLED!=='true' ||
                !/\/src\/email\/(?:ConfirmRecipient\.tsx|confirmRecipient\.css)$/.test(id))) ||
              (id.includes('/src/pilotTerms/') && !pilotTermsEnabled) ||
              (id.includes('/src/workshops/privacy/') && env.VITE_BT_WORKSHOP_PRIVACY_ENABLED!=='true') ||
              (/\/src\/creator\/(?:CreatorPrivacy\.tsx|creatorPrivacy\.css)$/.test(id) && env.VITE_BT_CREATOR_PRIVACY_ENABLED!=='true') ||
              (!id.endsWith('.css') &&
                !(pilotTermsEnabled && /\/src\/pilotTerms\/(?:CreatorTerms\.tsx|CreatorGlobalRelease\.tsx|WorkshopTerms\.tsx|repository\.ts)$/.test(id)) &&
                !(env.VITE_BT_CP04_PRIVATE_ENABLED==='true' && /\/src\/multipunto\/(?:repository\.ts|MultipuntoDocuments\.tsx)$/.test(id)) &&
                !(env.VITE_BT_CP04_PRIVATE_ENABLED==='true' && /\/src\/documents\/(?:operation\.ts|DocumentOperationNotice\.tsx|PdfViewer\.tsx)$/.test(id)) &&
                !((env.VITE_BT_WORKSHOP_PRIVACY_ENABLED==='true'||env.VITE_BT_CLIENT_SELFREG_ENABLED==='true') && /\/src\/lib\/chileanRut\.ts$/.test(id)) &&
                !(env.VITE_BT_ARCHIVED_EMAIL_ENABLED==='true' && /\/src\/email\/ConfirmRecipient\.tsx$/.test(id)) &&
                !(env.VITE_BT_CLIENT_SELFREG_ENABLED==='true' && /\/src\/selfreg\/PublicRegistration\.tsx$/.test(id)) &&
                !((env.VITE_BT_CLIENT_SELFREG_ENABLED==='true'||env.VITE_BT_WORKSHOP_PRIVACY_ENABLED==='true') &&
                  /\/src\/selfreg\/(?:contracts\.ts|operations\.ts|Fields\.tsx|WorkshopRegistration\.tsx|LinkQr\.tsx)$/.test(id)) &&
                !(env.VITE_BT_AGENDA_ENABLED==='true' && /\/src\/agenda\//.test(id)) &&
                !(env.VITE_BT_FINAL_ARCHIVE_ENABLED==='true' && env.VITE_BT_FLOW_LIVE_02_ENABLED==='true' && /\/src\/guided\/(?:GuidedWorkspace|progress|continuity|OperationsCenter|operations)\.(?:tsx|ts)$/.test(id)) &&
                !(env.VITE_BT_FINAL_ARCHIVE_ENABLED==='true' && /\/src\/expedientes\//.test(id)) &&
                !(env.VITE_BT_RECORDS_PRIVATE_ENABLED==='true' && /\/src\/records\//.test(id)) &&
                !(env.VITE_BT_PLAN04_WORKSHOPS_ENABLED==='true' && /\/src\/workshops\//.test(id)) &&
                !(env.VITE_BT_CP06_PRIVATE_ENABLED==='true' && /\/src\/historial\//.test(id)) &&
                !(env.VITE_BT_CREATOR_PRIVATE_ENABLED==='true' && /\/src\/creator\//.test(id)) &&
                !(
                  env.VITE_BT_CP05_PRIVATE_ENABLED === 'true' &&
                  /\/src\/(?:cp05\/|entrega\/(?:WorkExecutionDraft|executionPreview|executionPdf)\.|informes\/trabajos\/(?:WorkItemsEditor|workItemCore)\.|ordenes\/orderMoney\.)/.test(
                    id
                  )
                ) &&
                !(
                  env.VITE_BT_FLOW_LIVE_02_ENABLED === 'true' &&
                  /\/src\/entrega\/(?:FlowLive02Panel|flowLiveCandidate|finalPackage|finalPdf)\.(?:ts|tsx|js)$/.test(id)
                ) &&
                !(
                  env.VITE_BT_COM_01D_PREVIEW_ENABLED === 'true' &&
                  env.VITE_BT_FLOW_LIVE_02_ENABLED === 'true' &&
                  env.VITE_BT_CP05_DOCUMENTS_ENABLED === 'true' &&
                  env.VITE_BT_CP06_PRIVATE_ENABLED === 'true' &&
                  /\/src\/entrega\/closingZip\.(?:ts|tsx|js)$/.test(id)
                ) &&
                !(
                  env.VITE_BT_CP04_PRIVATE_ENABLED === 'true' &&
                  /\/src\/ordenes\/(?:Cp04(?:PrivatePanel|OrdersView|MultipuntoChecklist|MultipuntoPdfPreview|PcPending)|cp04(?:Contracts|Repository|Draft|Multipunto|Autosave|InspectionPdf|DesktopWrite|VersionedWrite|PcRepository))\.(?:ts|tsx|js)/.test(
                    id
                  )
                ) &&
                !(
                  env.VITE_BT_CP04_PRIVATE_ENABLED === 'true' &&
                  /\/src\/informes\/multipunto\/(?:MultipuntoTable|multipuntoTemplate)\.(?:ts|tsx|js)/.test(
                    id
                  )
                ) &&
                !(
                  env.VITE_BT_CP03_PRIVATE_ENABLED === 'true' &&
                  /\/src\/clientes\/(?:Cp06HistoryLoader|Cp03PrivatePanel|cp03Pilot(?:DirectoryView|Repository|Contracts|AccessBinding))\.(?:ts|tsx|js)/.test(
                    id
                  )
                ) &&
                !((env.VITE_BT_CP03_PRIVATE_ENABLED==='true'||env.VITE_BT_CP04_PRIVATE_ENABLED==='true')&&/\/src\/clientes\/kilometres\.ts$/.test(id)) &&
                !(env.VITE_BT_WORKSHOP_PRIVACY_ENABLED==='true' && /\/src\/clientes\/(?:cp03PilotContracts|kilometres)\.ts$/.test(id)) &&
                !(sharedPlanPresentationEnabled && sharedPlanPresentation.test(id)) &&
                !/\/src\/plans\/(?:planStatus\.ts|commercialContract\.ts|commercialErrors\.ts|PlanBadge\.tsx)$/.test(id) &&
                !(env.VITE_BT_PLAN04_PRIVATE_ENABLED==='true' && /\/src\/plans\/planChanges\.ts$/.test(id)) &&
                !/\/src\/design-system\/(?:tokens\.(?:ts|css)|primitives\.tsx|personalSurface\.css)$/.test(id) &&
                !/\/src\/(?:main\.tsx|App\.tsx|layout\/|official\/|access\/|brand\/|auth\/)/.test(
                  id
                ))
          )
          if (forbidden.length)
            this.error('Public build imported non-public modules: ' + forbidden.join(', '))
          this.emitFile({
            type: 'asset',
            fileName: '.vite/public-modules.json',
            source: JSON.stringify(
              relativeModuleIds(root, application),
              null,
              2
            )
          })
        }
      }
    ],
    resolve: {
      alias: {
        '#test-records': fileURLToPath(new URL('./src/data/emptyTestRecords.ts', import.meta.url))
      }
    },
    server: {
      fs: { deny: ['**/tests/**', '**/docs/**', '**/scripts/**', '**/.git/**', '**/.env*'] }
    },
    build: { target: 'es2022', manifest: true }
  }
})
