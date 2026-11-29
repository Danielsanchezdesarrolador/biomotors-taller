# Validación efectiva focalizada

Todos los datos son sintéticos. No se contactó producción, Auth real, Storage real, Render o Edge alojado. Un PASS aquí no acredita instalación, CI oficial, aceptación visual ni el binding documental pendiente.

| Comprobación | Resultado efectivo |
|---|---|
| Unitarias de imagen, HTTP y SDK real fijado | 25 casos PASS (`branding.test.ts`). Decodificación real PNG/JPEG, campos, límites, rol, revocación, integridad y roundtrip real FunctionsClient/repository. |
| Cotas adicionales PNG | 4 PASS: inflación engañosa, APNG, filtro inválido y buffer 16-bit excesivo. |
| Clasificación de impacto | 3 PASS: funcional, PDF/políticas, servidor y recuperación. |
| Regresión original de cabeceras de logo | 1 PASS; el helper de firma conserva su comportamiento. Total único de estos grupos: 33, sin sumar reejecuciones durante correcciones. |
| SQL nuevo | 29 casos PASS, PostgreSQL17 real network-none. A/B, owner/admin, mechanic/reception/anon/disabled denegados según contrato, reservas idempotentes, carrera real de dos transacciones, CAS, auditoría, límites y revocación durante worker. No es prueba del servicio Storage alojado. |
| HTTP | Handler completo ejercitado con Requests/Responses reales y ficheros; puertos sintéticos de objetos. SQL se prueba aparte con su servidor real. No declarar HTTP+Supabase alojado end-to-end PASS. |
| Chromium | 10 escenarios PASS a 1440 y 390: cancelar sin escritura, guardar confirmado, error conservando selección, cambio de taller, respuesta obsoleta tras revocación; comprobación de que todas las Blob URLs creadas se revocan. |
| Design Studio | 2 viewports PASS: estados bloqueado/habilitado/rol, fixtures sintéticos, sin tráfico externo ni escrituras; build Studio con guardas PASS. |
| Puerto PDF nuevo | 4 familias sintéticas, repetibilidad en cada runtime, 20 negativos por runtime y bypass legacy que conserva exactamente los bytes recibidos. NO prueba cuatro rutas productivas. |
| Node/Deno nativos | Node 24.22.3 y Deno 2.9.6; identidad SHA-256 4/4 PDF y 2/2 normalizaciones PNG/JPEG, sin habilitar unsafe-proto ni descargar runtimes. Deno check del paquete JWT PASS. |
| Geometría PDF | Cuatro primeras páginas fuente idénticas por RGB después del anexo; texto comercial y marca presentes; propuesta de anexo renderizada. No es aprobación visual del titular ni una prueba de los 34 componentes nuevos: no se cambiaron sus motores. |
| Recuperación nueva | 11 comprobaciones PASS: pg_dump/pg_restore real en DB aislada, sidecar y readback SHA de 5 objetos; 3 confirmados, 2 staged, 2 reservas database-only; negativos de referencias, hash, tenant, objetos y esquema. |
| Integración del ejecutor semanal | 7 comprobaciones puras PASS: original exacto, patch y hash resultante, loaders fijados, cuatro buckets, COPY 17 tablas y compatibilidad de conjuntos previos 12 tablas. No se ejecutó el CLI de respaldo. |
| Builds/postbuild | Perfiles público y privado sintéticos en raíz equivalente `/opt/render/project/src/`; TypeScript, Vite, PWA, verificador oficial y marca PASS. El privado fue actualizado tras las correcciones SDK/visual. No se leyeron variables reales de Render ni se ejecutó un deploy. |
| Paquete | Dos salidas independientes idénticas por manifiesto; sintaxis Node y Deno check nativo PASS; JWT=true, ningún public URL helper. |
| Históricos y guardas | 139 fuentes protegidas byte idénticas a base; 84/87 del inventario previo sin cambios, tres excepciones autorizadas documentadas. Ninguna entrada de dependencia anterior cambió. No nueva lectura de originales alojados. |
| WebKit | **BLOCKED_ENVIRONMENT**: Playwright1.65.1 disponible, ejecutable nativo WebKit2388 ausente; cero intentos de descarga. Pendiente CI autorizada. |
| CI remota | NO EJECUTADA; workflow candidato incluido. No se publicó código privado en fallback público ni se inventó bloqueo de facturación en esta entrega. |
| Cuotas/créditos con branding real | **PENDIENTE DEL BINDING C**. Código existente intacto; el puerto aislado no demuestra por sí solo el ledger de las cuatro emisiones reales. |

No se repitieron SEC07, recuperación histórica, SQL histórico de aceptación, las suites completas 122/51/25 ni los 32 escenarios visuales anteriores. Se reutilizaron definiciones y fixtures de esquema para las dependencias nuevas. Reejecuciones nuevas se debieron exclusivamente a cambios comprobados de interop, parseo de fixture, contratos SDK, límites de decoder y previsualización; no se suman dos veces.

## Errores encontrados y correcciones

1. NPM cache predeterminado no escribible: primera instalación falló ENOENT; usar cache de la tarea en /tmp, sin alterar HOME ni configuración global.
2. `@pdf-lib/upng` devuelve exports.default en Node ESM, distinto del interop Vitest: se normaliza el límite de módulo una sola vez y se comprueba nativamente en Node/Deno.
3. Tipos Uint8Array/ArrayBuffer y alias del codec: corregidos tras typecheck, sin cambiar motores existentes.
4. Fixture PG devolvía `t`, que no es JSON: SELECT explícito `true`::json; se corrigió el verificador sintético y la restauración pasó.
5. El original semanal histórico aún fijaba el verificador previo a MP-V2-3. Se aplicó únicamente el cambio de pin documentado y se exigió el hash 747fe4af... exacto antes de adaptar el delta actual.
6. Previsualización de logo de 2×1 px casi invisible en el primer screenshot: tamaño de presentación acotado y CSS R2 reutilizado; no se alteró la imagen almacenada. Se regeneraron únicamente las capturas focalizadas afectadas, no las RGB históricas.
7. SDK2.119/functions convierte image/png a texto y emite x-client-info. GET binario utiliza application/octet-stream, el repositorio verifica SHA y construye Blob PNG; preflight permite exactamente los headers SDK. Dos regresiones usan el SDK real, no un simulador ideal.

Riesgos: WebKit/CI y QA alojada pendientes; integración y aprobación de políticas documentales no terminadas; anexo visual propuesto sin aceptación humana; límites técnicos y retención conservadora por revisar; instalación Windows/pins/ACL no ejecutada. No apto para activación integral.
