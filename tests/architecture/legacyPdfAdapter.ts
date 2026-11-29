/** LAB ONLY. Not imported by Studio/browser or any production entrypoint. */
import type {DocumentRendererPort,DocumentAssets,InspectionModel,TemplateDescriptor} from '../../src/documents/architecture/contracts'
import type {MPWorker} from '../../server/multipunto/protocol'
import {sha} from '../../server/multipunto/protocol'
import {projectSnapshot} from '../../server/multipunto/snapshot'
import {renderMultipunto} from '../../server/multipunto/renderer'
export type LaboratoryRequest={readonly provenance:'synthetic-laboratory';readonly source:MPWorker;readonly model:InspectionModel;readonly template:TemplateDescriptor}
export function laboratoryRequest(source:MPWorker):LaboratoryRequest{
 if(source.job.kind!=='draft')throw Error('LAB_DRAFT_ONLY')
 const s=projectSnapshot(source.snapshot)
 return {provenance:'synthetic-laboratory',source,model:{schema:'BT-INSPECTION-MODEL-1',workshopId:s.scope.workshopId,visitId:s.scope.orderId,owner:s.customer.full_name,plate:s.vehicle.plate,rows:s.items.map(i=>({id:i.id,category:i.category,label:i.name,state:i.state,note:i.note,resolution:i.resolution})),snapshotHash:source.snapshotHash},template:{contract:'BT-DOCUMENT-CONTRACT-1',id:'historical-multipunto',version:s.schema,rendererId:s.policy.renderer,policyHash:s.policyHash,sourceFingerprints:{...s.policy}}}
}
export const historicalDraftPort:DocumentRendererPort<LaboratoryRequest>={async render(request,assets:DocumentAssets){
 const owned=structuredClone(request),stableAssets=structuredClone(assets)
 if(owned.provenance!=='synthetic-laboratory'||owned.source.job.kind!=='draft')throw Error('LAB_DRAFT_ONLY')
 const expected=laboratoryRequest(owned.source)
 if(JSON.stringify(owned.model)!==JSON.stringify(expected.model)||JSON.stringify(owned.template)!==JSON.stringify(expected.template))throw Error('LAB_MODEL_MISMATCH')
 if(await sha(new TextEncoder().encode(owned.source.canonical))!==owned.model.snapshotHash)throw Error('LAB_SNAPSHOT_MISMATCH')
 for(const k of ['font','light','dark'] as const)if(await sha(stableAssets[k].bytes)!==stableAssets[k].sha256||stableAssets[k].sha256!==owned.source.snapshot.policy[k])throw Error('LAB_ASSET_MISMATCH')
 const bytes=await renderMultipunto(owned.source,{font:stableAssets.font.bytes.slice(),light:stableAssets.light.bytes.slice(),dark:stableAssets.dark.bytes.slice()})
 return {mediaType:'application/pdf',mode:'draft',bytes,sha256:await sha(bytes),template:owned.template}
}}
