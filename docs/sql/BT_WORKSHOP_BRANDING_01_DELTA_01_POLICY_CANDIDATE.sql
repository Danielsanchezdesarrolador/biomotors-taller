-- CANDIDATE ONLY; registry insertion, no gates/activation.
BEGIN;
INSERT INTO bt_branding_private.policies(id,definition,sha256) SELECT 'BT-BRANDING-HEADER-1',v,bt_multipunto_private.hash(v::text) FROM (SELECT '{"renderer":"BT-BRANDING-HEADER-1","rendererSource":"f6729b591d2a8273117d70eca65d36d3f20e157f25c2f4d55cb4939daaf82a90","slots":{"quote":{"x":506,"top":67,"width":62,"height":22},"multipunto":{"x":435,"top":62,"width":130,"height":37},"execution":{"x":479,"top":58,"width":88,"height":16}},"closingRenderer":"BT-CLOSING-BRANDING-1","closingSource":"33d1a146054e872fd95ba550b2db402baf82fb24ebf1269b65cc4628a4eec385"}'::jsonb v) p;
INSERT INTO bt_multipunto_private.policy(id,definition,sha256)
SELECT 'MP-V2-4-BRANDING',v,bt_multipunto_private.hash(v::text) FROM (SELECT definition||jsonb_build_object('renderer','BT-MP-HEADER-1','rendererSource','72e966ba91a999620465ce32c91c78fe38fecec3ca2e5b8a0b401381f5bc88f6','brandingHeaderSource','f6729b591d2a8273117d70eca65d36d3f20e157f25c2f4d55cb4939daaf82a90','brandingPolicy','BT-BRANDING-HEADER-1') v FROM bt_multipunto_private.policy WHERE id='MP-V2-3') p;
DO $$BEGIN IF NOT EXISTS(SELECT 1 FROM bt_multipunto_private.policy WHERE id='MP-V2-4-BRANDING') THEN RAISE EXCEPTION 'BR_MP_BASE_MISSING';END IF;END$$;
COMMIT;
