/** BT-DOCUMENT-CONTRACT-1: architecture vocabulary only, not an authorization API. */
export type InspectionState='ok'|'attention'|'immediate'|'unreviewed'
export type InspectionModel={readonly schema:'BT-INSPECTION-MODEL-1';readonly workshopId:string;readonly visitId:string;readonly owner:string|null;readonly plate:string|null;readonly rows:readonly {readonly id:string;readonly category:string;readonly label:string;readonly state:InspectionState;readonly note:string;readonly resolution:string|null}[];readonly snapshotHash:string}
export type TemplateDescriptor={readonly contract:'BT-DOCUMENT-CONTRACT-1';readonly id:string;readonly version:string;readonly rendererId:string;readonly policyHash:string;readonly sourceFingerprints:Readonly<Record<string,string>>}
export type DocumentAsset={readonly bytes:Uint8Array;readonly sha256:string}
export type DocumentAssets=Readonly<Record<'font'|'light'|'dark',DocumentAsset>>
export type DocumentArtifact={readonly mediaType:'application/pdf';readonly mode:'draft'|'final';readonly bytes:Uint8Array;readonly sha256:string;readonly template:TemplateDescriptor}
export interface DocumentRendererPort<Request>{render(request:Request,assets:DocumentAssets):Promise<DocumentArtifact>}
/** Production final requests must still be created/authorized by the server.
 * These types, flags and descriptors confer no permissions, credit or authority. */
