/** New MP6 only; historical policies/renderers are never rewritten. */
import{readFile,writeFile}from'node:fs/promises';import{createHash}from'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex'),policy={id:'MP-V2-6-COMPACT',renderer:'BT-MP-COMPACT-1',recordContract:'MP-RECORD-1'}
for(const[k,p]of Object.entries({rendererSource:'server/multipunto/compact/renderer.ts',layoutSource:'server/multipunto/compact/layout.ts',recordSource:'docs/sql/MP_PDF_COMPACT_01_CANDIDATE.sql'}))policy[k]=hash(await readFile(p))
const json=JSON.stringify(policy,null,2)+'\n';if(process.argv.includes('--write'))await writeFile('server/multipunto/compact/policy.json',json);else if(json!==await readFile('server/multipunto/compact/policy.json','utf8'))throw Error('MP_COMPACT_SOURCE_DRIFT')
const literal=JSON.stringify(policy).replaceAll("'","''")
console.log(`-- Offline MP6 registry, INSERT only. No gate activation.
BEGIN;
INSERT INTO bt_multipunto_private.policy(id,definition,sha256) SELECT 'MP-V2-6-COMPACT',v,bt_multipunto_private.hash(v::text) FROM(SELECT definition||'${literal}'::jsonb v FROM bt_multipunto_private.policy WHERE id='MP-V2-5-CORPORATE' AND sha256='3767de67cdd81936e7212865b84b7665933399a5975902ce3921cadbf211ceb5')p;
DO $$BEGIN IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-6-COMPACT') THEN RAISE EXCEPTION 'MP_COMPACT_BASE_DRIFT';END IF;END$$;
COMMIT;`)
