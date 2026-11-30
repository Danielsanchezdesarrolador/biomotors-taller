-- Offline MP6 registry, INSERT only. No gate activation.
BEGIN;
INSERT INTO bt_multipunto_private.policy(id,definition,sha256) SELECT 'MP-V2-6-COMPACT',v,bt_multipunto_private.hash(v::text) FROM(SELECT definition||'{"id":"MP-V2-6-COMPACT","renderer":"BT-MP-COMPACT-1","recordContract":"MP-RECORD-1","rendererSource":"35867c090f53392b99120a8d7bbeaf8cdff9d8eae42a78a857a81db9043da7d7","layoutSource":"d5c54e7019514039e59876a3e58174583e9b7b81b4a6bbf6c5dff336e8a8637b","recordSource":"0e39d406a2f862a217b7154d8e26678a2dfa8989efa1c791e5a8b01a0b950741"}'::jsonb v FROM bt_multipunto_private.policy WHERE id='MP-V2-5-CORPORATE' AND sha256='3767de67cdd81936e7212865b84b7665933399a5975902ce3921cadbf211ceb5')p;
DO $$BEGIN IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-6-COMPACT') THEN RAISE EXCEPTION 'MP_COMPACT_BASE_DRIFT';END IF;END$$;
COMMIT;
