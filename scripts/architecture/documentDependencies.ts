/** One architecture inventory for fingerprints, graph roots and impact gates.
 * Mirrors approved sources; does not replace or edit any renderer/policy/pin. */
import {relativeSource} from './paths.ts'
export type DocumentDependencyKind='renderer'|'projection'|'template'|'policy'|'asset'|'package'|'recovery'
export const DOCUMENT_DEPENDENCIES:readonly {path:string;kind:DocumentDependencyKind}[]=[
 {path:'server/multipunto/compact/layout.ts',kind:'template'},
 {path:'server/multipunto/compact/renderer.ts',kind:'renderer'},
 {path:'server/multipunto/compact/policy.json',kind:'policy'},
 {path:'docs/sql/MP_PDF_COMPACT_01_CANDIDATE.sql',kind:'policy'},
 {path:'docs/sql/MP_PDF_COMPACT_01_POLICY_CANDIDATE.sql',kind:'policy'},
 {path:'scripts/compact-policy.mjs',kind:'policy'},
 {path:'scripts/backup/sec07_multipunto_compact_recovery.py',kind:'recovery'},
 {path:'scripts/backup/sec07_compact_branding_recovery.py',kind:'recovery'},
 {path:'server/branding/corporate/isotype.json',kind:'asset'},
 {path:'server/branding/corporate/chrome.ts',kind:'template'},
 {path:'server/branding/corporate/quote.ts',kind:'template'},
 {path:'server/branding/corporate/closing.ts',kind:'template'},
 {path:'server/branding/corporate/multipuntoLayout.ts',kind:'template'},
 {path:'server/branding/corporate/multipunto.ts',kind:'renderer'},
 {path:'server/branding/corporate/capture.ts',kind:'projection'},
 {path:'server/branding/corporate/dispatch.ts',kind:'renderer'},
 {path:'server/branding/corporate/policy.json',kind:'policy'},
 {path:'docs/sql/BT_WORKSHOP_BRANDING_03_POLICY_CANDIDATE.sql',kind:'policy'},
 {path:'docs/sql/BT_WORKSHOP_BRANDING_03_CANDIDATE.sql',kind:'policy'},
 {path:'scripts/corporate-policy.mjs',kind:'policy'},
 {path:'scripts/corporate-sql.py',kind:'policy'},
 {path:'scripts/package-corporate-branding.mjs',kind:'package'},
 {path:'scripts/backup/sec07_corporate_branding_recovery.py',kind:'recovery'},
 {path:'scripts/backup/sec07_multipunto_corporate_recovery.py',kind:'recovery'},
 {path:'server/branding/documents.ts',kind:'renderer'},
 {path:'server/branding/image.ts',kind:'projection'},
 {path:'server/branding/pngCodec.ts',kind:'projection'},
 {path:'scripts/package-workshop-branding.mjs',kind:'package'},
 {path:'docs/sql/BT_WORKSHOP_BRANDING_01_CANDIDATE.sql',kind:'policy'},
 {path:'docs/sql/BT_WORKSHOP_BRANDING_01_ROLLBACK_CANDIDATE.sql',kind:'policy'},
 {path:'server/multipunto/renderer.ts',kind:'renderer'},
 {path:'server/multipunto/pdfLayout.ts',kind:'renderer'},
 {path:'server/multipunto/rendererV1.ts',kind:'renderer'},
 {path:'server/multipunto/snapshot.ts',kind:'projection'},
 {path:'src/ordenes/cp04InspectionPdf.ts',kind:'template'},
 {path:'src/ordenes/cp04Multipunto.ts',kind:'projection'},
 {path:'src/informes/multipunto/multipuntoTemplate.ts',kind:'template'},
 {path:'scripts/multipunto-pdf-policy.mjs',kind:'policy'},
 {path:'scripts/multipunto-policy.mjs',kind:'policy'},
 {path:'scripts/package-multipunto-final.mjs',kind:'package'},
 {path:'scripts/cp05-offline-output.mjs',kind:'package'},
 {path:'server/multipunto/edgeEntryCandidate.ts',kind:'package'},
 {path:'scripts/backup/sec07_multipunto_recovery.py',kind:'recovery'},
 {path:'public/cp05/DejaVuSans.ttf',kind:'asset'},
 {path:'apps/android/assets/brand/logo-horizontal.png',kind:'asset'},
 {path:'apps/android/assets/brand/logo-horizontal-dark.png',kind:'asset'},
 {path:'public/cp05/FONT-LICENSE.txt',kind:'asset'},
 {path:'docs/sql/BT_MULTIPUNTO_FINAL_01B_POLICY_CANDIDATE.sql',kind:'policy'},
 {path:'docs/sql/BT_MULTIPUNTO_FINAL_01B_DELTA_01_POLICY_CANDIDATE.sql',kind:'policy'},
 {path:'docs/sql/BT_MULTIPUNTO_PDF_FIX_01_CI_FIX_01_POLICY_CANDIDATE.sql',kind:'policy'},
 {path:'docs/sql/BT_MULTIPUNTO_FINAL_01B_STORAGE_CANDIDATE.sql',kind:'package'},
 {path:'docs/sql/BT_MULTIPUNTO_FINAL_01B_CANDIDATE.sql',kind:'package'},
 {path:'docs/sql/BT_MULTIPUNTO_FINAL_01B_DELTA_01_CANDIDATE.sql',kind:'package'},
 {path:'docs/sql/BT_MULTIPUNTO_PDF_FIX_01_CANDIDATE.sql',kind:'package'},
 {path:'docs/sql/BT_MULTIPUNTO_PDF_FIX_01_ROLLBACK_CANDIDATE.sql',kind:'package'}
]
export function documentDependencyKind(input:string):DocumentDependencyKind|undefined{
 const path=relativeSource(input)
 if(!path)return undefined
 const exact=DOCUMENT_DEPENDENCIES.find(entry=>entry.path===path)
 if(exact)return exact.kind
 // New/deleted dependencies in these domains must not silently become tooling/docs.
 if(/^scripts\/(?:backup|recovery)\//.test(path)||/^scripts\/.*(?:recovery|restore|pins?)[^/]*\./.test(path))return 'recovery'
 if(/^scripts\/multipunto.*policy|^docs\/sql\/BT_MULTIPUNTO_.*POLICY/.test(path))return 'policy'
 if(/^(?:public\/cp05|apps\/android\/assets\/brand)\//.test(path))return 'asset'
 if(/^scripts\/package-multipunto|^docs\/sql\/BT_MULTIPUNTO_|^\.github\/workflows\/.*multipunto/.test(path))return 'package'
 if(/^server\/multipunto\//.test(path))return 'renderer'
 if(/^server\/branding\//.test(path))return 'projection'
 if(/^docs\/sql\/BT_WORKSHOP_BRANDING_01_/.test(path))return 'policy'
}
