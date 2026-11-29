// Offline registry generation; new IDs only, never UPDATE historic policies.
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex'),header=JSON.parse(await readFile('server/branding/headerPolicy.json','utf8'))
if(header.rendererSource!==hash(await readFile('server/branding/headerRenderer.ts')))throw Error('BR_HEADER_SOURCE_DRIFT')
if(header.closingRenderer!=='BT-CLOSING-BRANDING-1'||header.closingSource!==hash(await readFile('server/branding/closingRenderer.ts')))throw Error('BR_CLOSING_SOURCE_DRIFT')
const mp=hash(await readFile('server/branding/multipuntoRenderer.ts')),literal=JSON.stringify(header).replaceAll("'","''")
console.log(`-- CANDIDATE ONLY; registry insertion, no gates/activation.
BEGIN;
INSERT INTO bt_branding_private.policies(id,definition,sha256) SELECT 'BT-BRANDING-HEADER-1',v,bt_multipunto_private.hash(v::text) FROM (SELECT '${literal}'::jsonb v) p;
INSERT INTO bt_multipunto_private.policy(id,definition,sha256)
SELECT 'MP-V2-4-BRANDING',v,bt_multipunto_private.hash(v::text) FROM (SELECT definition||jsonb_build_object('renderer','BT-MP-HEADER-1','rendererSource','${mp}','brandingHeaderSource','${header.rendererSource}','brandingPolicy','BT-BRANDING-HEADER-1') v FROM bt_multipunto_private.policy WHERE id='MP-V2-3') p;
DO $$BEGIN IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-4-BRANDING') THEN RAISE EXCEPTION 'BR_MP_BASE_MISSING';END IF;END$$;
COMMIT;`)
