/** Candidate-only new policy IDs. No UPDATE to any historical row, no activation. */
import{readFile,writeFile}from'node:fs/promises';import{createHash}from'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex');const base='server/branding/corporate/'
const policy={renderer:'BT-BRANDING-CORPORATE-2',templateContract:'BT-DOCUMENT-CONTRACT-1',templateVersion:'CorporatePremium/1'}
for(const[key,file]of Object.entries({rendererSource:'chrome.ts',quoteSource:'quote.ts',closingSource:'closing.ts',layoutSource:'multipuntoLayout.ts',snapshotRendererSource:'multipunto.ts',validatorSource:'capture.ts',dispatchSource:'dispatch.ts',markSource:'isotype.json'}))policy[key]=hash(await readFile(base+file))
policy.isotype=JSON.parse(await readFile(base+'isotype.json','utf8')).sha256
const json=JSON.stringify(policy,null,2)+'\n'
if(process.argv.includes('--write'))await writeFile(base+'policy.json',json)
else if(json!==await readFile(base+'policy.json','utf8'))throw Error('CORPORATE_POLICY_SOURCE_DRIFT')
const literal=JSON.stringify(policy).replaceAll("'","''")
console.log(`-- BT-WORKSHOP-BRANDING-03 registry only; immutable new IDs. No activation.
BEGIN;
INSERT INTO bt_branding_private.policies(id,definition,sha256) SELECT 'BT-BRANDING-CORPORATE-2',v,bt_multipunto_private.hash(v::text) FROM(SELECT '${literal}'::jsonb v)p;
INSERT INTO bt_multipunto_private.policy(id,definition,sha256) SELECT 'MP-V2-5-CORPORATE',v,bt_multipunto_private.hash(v::text) FROM(SELECT definition||jsonb_build_object('renderer','BT-MP-CORPORATE-2','rendererSource','${policy.snapshotRendererSource}','brandingHeaderSource','${policy.rendererSource}','brandingPolicy','BT-BRANDING-CORPORATE-2','layoutSource','${policy.layoutSource}')v FROM bt_multipunto_private.policy WHERE id='MP-V2-4-BRANDING')p;
DO $$BEGIN IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-5-CORPORATE') THEN RAISE EXCEPTION 'CORPORATE_BASE_POLICY_MISSING';END IF;END$$;
COMMIT;`)
