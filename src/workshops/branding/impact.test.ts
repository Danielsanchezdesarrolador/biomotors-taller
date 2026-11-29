import {it,expect} from 'vitest'
import {classifyImpact} from '../../../scripts/architecture/impact'
it('escalates branding SQL to policy/security/recovery and renderer to PDF review',()=>{const r=classifyImpact(['docs/sql/BT_WORKSHOP_BRANDING_01_CANDIDATE.sql','server/branding/documents.ts']);expect(r.gates).toEqual(expect.arrayContaining(['SERVER_SECURITY_REVIEW','PDF_POLICY_REVIEW','RECOVERY_REVIEW','PDF_POLICY_EDGE_RECOVERY_REVIEW']))})
it('retains functional regressions for logo editing and isolates recovery impact',()=>{const r=classifyImpact(['src/workshops/branding/useWorkshopLogo.ts','scripts/backup/sec07_branding_recovery.py']);expect(r.checks).toEqual(expect.arrayContaining(['affected-functional-regressions','navigation-draft-and-action-guards','recovery-contract-review']));expect(r.gates).toContain('RECOVERY_REVIEW')})

it('requires server isolation for every new branding server entry',()=>{const r=classifyImpact(['server/branding/handler.ts']);expect(r.checks).toContain('affected-server-isolation-revocation');expect(r.gates).toContain('SERVER_SECURITY_REVIEW')})
