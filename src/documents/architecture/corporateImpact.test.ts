import {describe,it,expect} from 'vitest'
import {DOCUMENT_DEPENDENCIES,documentDependencyKind} from '../../../scripts/architecture/documentDependencies'
import {classifyImpact,dependencyGraph,assertStudio} from '../../../scripts/architecture/impact'
describe('Corporate D/E impact inventory',()=>{
 it('classifies all new template, policy and recovery sources explicitly',()=>{for(const d of DOCUMENT_DEPENDENCIES.filter(x=>/corporate|BRANDING_03/.test(x.path))){expect(documentDependencyKind(d.path)).toBe(d.kind);expect(classifyImpact([d.path]).categories).toContain('pinned-pdf')}expect(DOCUMENT_DEPENDENCIES.filter(x=>/corporate|BRANDING_03/.test(x.path))).toHaveLength(15)})
 it('escalates policy and recovery without changing historical gates',()=>{expect(classifyImpact(['docs/sql/BT_WORKSHOP_BRANDING_03_CANDIDATE.sql']).gates).toEqual(expect.arrayContaining(['PDF_POLICY_REVIEW','SERVER_SECURITY_REVIEW']));expect(classifyImpact(['scripts/backup/sec07_corporate_branding_recovery.py']).gates).toContain('RECOVERY_REVIEW')})
 it('keeps the Studio synthetic and rejects a server import',()=>{expect(()=>assertStudio(dependencyGraph(['tests/design-studio/entry.tsx']))).not.toThrow();expect(()=>assertStudio({nodes:[],unknown:[],edges:[{from:'tests/design-studio/bad.ts',to:'server/branding/corporate/quote.ts',specifier:'../../server/branding/corporate/quote',external:false}]})).toThrow('STUDIO_BOUNDARY')})
})
