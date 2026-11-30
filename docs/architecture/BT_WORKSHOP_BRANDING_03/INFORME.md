> Nota de continuidad30/11/2026: este documento describe la entrega inicial4406731, cuya cabecera blanca fue observada por DT. Composición/diagnóstico/estado posterior se corrigen en [DELTA-01](../BT_WORKSHOP_BRANDING_03_DELTA_01/INFORME.md) y su [continuidad](../BT_WORKSHOP_BRANDING_03_DELTA_01/CONTINUIDAD.md). El cierreOFF histórico no describe la activación posterior reportada con3gatesTRUE,frontendLIVE ylogosversionados. No se verificó estadoalojadoactual independientemente en este delta.

# BT-WORKSHOP-BRANDING-03 — Corporate Premium A

29/11/2026, Chile. Candidato local de implementación consolidada; propuesta A aprobada por el titular. Sin instalación, integración oficial ni intervención productiva. Base exacta: `451250b40b8022feb0e4c4849277c272b78a8fc8` (branding01 + CI-FIX). El recibo externo identifica SHA/árbol finales para evitar autorreferencia del commit.

## Resultado

Cuatro familias conectadas a las rutas reales: cotización CP05, multipunto V2, informe de ejecución y constancia de entrega. Cotización y multipunto incluyen borradores claramente marcados; ejecución/entrega conservan su condición informativa y no inventan una fase borrador. Cabecera blanca, taller dominante, logo contenido sin recorte/deformación/recoloración, azul marino/intenso y pie Powered by ByteTorque. Sin página exclusiva de logo. Se mantienen datos, importes, condiciones, firmas informativas, observaciones y trazabilidad.

## Arquitectura D/E

`server/branding/corporate/chrome.ts` concentra composición; quote/closing/multipuntoLayout son nuevas plantillas versionadas y puras. No importan Supabase, repositorios, permisos ni persistencia. `capture.ts` valida por separado el sobre autorizado, hash, scope y logo capturado; dispatch y cuatro adaptadores seleccionan el motor. TemplateDescriptor reutiliza BT-DOCUMENT-CONTRACT-1. Ningún descriptor visual concede permisos.

Nuevos IDs: **BT-BRANDING-CORPORATE-2**, **BT-MP-CORPORATE-2**, **MP-V2-5-CORPORATE**, plantilla **CorporatePremium/1**. El registro incluye SHA de fuentes, manteniendo fuentes/filas históricas. No sustituir motores viejos por aliases del nuevo. No se cambia la fuente fijada ni los assets oficiales.

Design Studio reutiliza el catálogo existente e importa ocho PDF sintéticos estáticos, nunca renderizadores/SDK/servidor. El clasificador existente incorpora las quince dependencias nuevas con su tipo explícito. `evidence/impact.json` incluye grafo, hashes, controles y escalamiento PDF/políticas/Edge/recuperación; las tres regresiones del inventario y frontera negativa pasan. La clasificación es una obligación de revisión, no permiso de despliegue.

## Intervenciones justificadas

| Capa | Cambio mínimo | Motivo |
|---|---|---|
| SQL candidato separado | Solo INSERT de nuevas políticas, una columna corporate_enabled=false, selector/captura versionados, trigger de sellado MP5, RPC de consulta de borrador | Capturar perfil/logo dentro de la transacción antes del hash sin reescribir políticas históricas ni admitir selección limpia desde navegador. Guardas md5 de fuentes previas y barrera obligatoria. |
| Cuatro Edge documentales | Adaptadores CP05, archivo final, commercial draft, MP dual | Incorporar el nuevo renderizador servidor conservando todos los motores recuperables; archivos empaquetados listos para futura revisión. |
| Recuperación | Dos verificadores nuevos y patch privado exclusivamente suplementario | Reconocer MP5 y corporate_enabled dentro de las mismas 18 tablas y cuatro buckets, validar su política/referencias y recuperar operaciones nuevas. |
| Frontend productivo | Ninguno | La selección de versión es del servidor; Studio está aislado y excluido del bundle oficial. No requiere desplegar Render para este cambio. |

No se necesitan nuevos buckets, nuevos límites comerciales, RLS, modificación de cuotas/créditos, motores históricos, GATE4 público, epoch4 ni infraestructura. El servicio de carga de logos no requiere nuevo ready; reutiliza el instalado. La copia del uploader incluida por el empaquetador histórico no autoriza reinstalarlo.

## Seguridad y continuidad

El capture versionado conserva filas/head lock/CAS, captura existente y hash del logo antes de emitir. MP5 conserva snapshot/crédito compartido draft/final y el pipeline de archivo/readback. Una operación ya capturada continúa con su política incluso después de reemplazo de logo o de apagar nuevas capturas. UUID no es autorización. Consultas de borrador requieren sesión/membresía vigentes y GATE4 efectivo; no consumen cupos. El ZIP mantiene exactamente los tres originales anteriores. No se regenera ningún original histórico.

133 archivos históricos de SQL, motores, assets y recuperación contrastados byte a byte con la base, PASS. Cuatro adaptadores de servidor son las únicas modificaciones funcionales existentes; el resto son nuevos módulos, inventario, Studio, pruebas y documentación. El checkout oficial original y main remoto permanecen en la base durante la preparación.

## Resultados ejecutados

- **8 grupos HTTP/PG17**, Storage sintético: cuatro rutas con/sin logo, rollback de rollout, retry histórico exacto, concurrencia de cotización, reemplazo durante render de cierre, aislamiento A/B, sesión revocada, Basic rechazado sin filas/consumo y borrador de cotización sin consumo. No es una nueva ejecución de las suites históricas.
- **9 muestras Node24.22.3 / Deno2.9.6**: igualdad SHA-256 Node=Deno=HTTP y dos renders por muestra/runtime. Red prohibida, sin unsafe-proto. Incluye cuatro familias con/sin logo y cotización borrador.
- **20 PDF sintéticos**: A4, borrador/final, cuatro estados (9 OK,9 atención,8 inmediatos,8 sin X), observación larga con sus30 segmentos íntegros, parcial, logos horizontal/cuadrado/vertical, sin página de logo. Geometría/vectores/colores PDF y palabras de la grilla/cuerpo anterior exactamente iguales.
- **Diagnóstico RGB estricto: FAIL conservado**, 24.960 canales distintos, diferencia máxima2, sin tolerancia ni actualización de referencias. No se ha demostrado aún la causa de rasterización; no se confunde con igualdad de vectores/colores/posiciones ni con aprobación visual de estos artefactos nuevos. Las dos muestras y capturas originales están en evidence/.
- **12 comprobaciones de recuperación incremental**, dump/restore del laboratorio sintético,18 tablas y12 objetos en cuatro buckets, referencias/políticas/capturas, negativos y formatos12/17 históricos. Ningún respaldo real ni recuperación física repetida.
- **8 comprobaciones puras del ejecutor privado**, carga fijada por blob, COPY18, inventario4, rechazo de fuente alterada, CRLF y compatibilidad12/17; patch exacto input/output verificado por separado. No se ejecuta su CLI semanal ni adquiere locks.
- **3 pruebas nuevas D/E**, **2 escenarios Chromium** escritorio/móvil con ocho PDFs exactos cada uno, GET exclusivamente local y foco accesible; Studio build aislado PASS.
- TypeScript final, sintaxis, dos paquetes reproducibles **76 archivos**, cuatro entrypoints Deno check, builds público/privado en raíz equivalente a `/opt/render/project/src/`, PWA/bundle/dark postbuild PASS con perfil sintético correspondiente.
- **WebKit2388 BLOCKED_ENVIRONMENT**: runtime ausente. No descargas, intentos de CI privada ni publicación pública. Aplicar DTK-CI-FALLBACK-01 cuando exista autorización y entorno compatible; validación oficial pendiente. CI remota no ejecutada para este candidato.

## Riesgos y dictamen

Preparado para revisión independiente, no aceptación integral ni INSTALL_READY. Pendientes WebKit, evaluación del diagnóstico RGB y aceptación visual de las muestras implementadas por el titular, revisión de SQL/pins y preflight actual de instalación. La aprobación de propuesta A ya está concedida; no se solicita rehacer propuestas. No inferir estado alojado actual desde fixtures. El PDF descargado legítimamente no puede revocarse retrospectivamente. Artefactos/políticas ya capturados deben seguir recuperables tras un rollback conservador.

Se aplicaron BT-PROCEDURE-REUSE-01 y DTK-PROCEDURE-REUSE-01: Toolkit ERR-056 transferencia Git exacta; ERR-061 composición de recuperación; ERR-063 barrera externa continua; empaquetadores, laboratorio y harness existentes. SEC07 cerrado, Auto-Deploy OFF sin cambios, correo/pagos/Mobile/R3/MP compacto fuera de alcance.
