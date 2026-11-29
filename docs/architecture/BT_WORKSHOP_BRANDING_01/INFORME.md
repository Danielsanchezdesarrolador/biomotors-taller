# BT-WORKSHOP-BRANDING-01 — candidato aislado

29/11/2026 · Base oficial `2e52353fc3d21aa1c8060299dcf3fb644b2b80d6`.
Estado: **REVIEW_REQUIRED — entrega parcial respecto del objetivo documental completo**. A/B implementados como candidato apagado; D ampliado y probado sintéticamente; E focalizado ejecutado salvo WebKit. C contiene un puerto versionado probado y propuesta de enlace, **no la integración terminada de logos en las cuatro emisiones reales**. No presentar este paquete como listo para activar branding documental ni como aceptación comercial.

## Diagnóstico y reutilización

Se consultaron AGENTS.md, agent.md, roadmap.md, el cierre LIVE_ACCEPTED_PASS de arquitectura, checkpoints MP-V2-3 y RECOVERY-V2, Development Toolkit y los candidatos PLAN04. Aplicadas BT-PROCEDURE-REUSE-01 y DTK-PROCEDURE-REUSE-01.

`logo.ts` normalizaba en el navegador y subía directamente a Storage; su SQL histórico confiaba en metadata. No constituye validación efectiva de servidor. WorkshopSettings obtenía URLs firmadas directamente y mantenía placeholders. Los candidatos antiguos se conservaron íntegros: el nuevo SQL es incremental y no se instaló. El bucket anterior con configuración diferente provoca STOP, no una modificación silenciosa.

Se reutilizan createImageBitmap/canvas y los límites originales, manager()/actor() y sesiones vigentes, R2/Design System/Studio, el SDK ya fijado, rolldown y el procedimiento de paquetes, PostgreSQL17 network-none y preparación PLAN04BC sin sus aserciones históricas. Se reutiliza el formato Storage sidecar, conservando versiones 1/2 y añadiendo 3 para imágenes. El verificador multipunto permanece byte a byte; la composición nueva agrega solo branding.

## A — Interfaz y estado

Mi taller integra selección, previsualización local, confirmación, reemplazo y cancelación; el encabezado muestra el logo confirmado. La presentación usa props y componentes existentes; el hook contiene estado, identidad, revisiones y Blob URLs, y el repositorio concentra operaciones HTTP. No persiste archivos ni identificadores en almacenamiento del navegador. Se conserva el UUID de un reintento de la misma selección, se descartan respuestas obsoletas y se revocan Blob URLs al cambiar autoridad/taller o desmontar.

El flag nuevo `VITE_BT_WORKSHOP_BRANDING_ENABLED` no está configurado/activado en producción; su ausencia mantiene la función cerrada. Los valores true usados en harness/builds son exclusivamente sintéticos de proceso. La UI no concede permisos; el servidor verifica miembros, roles y sesión. No se añaden restricciones comerciales por plan.

## B — Contrato servidor y Storage

`bt-workshop-branding`: GET de estado o imagen, PUT de carga; solo los campos de consulta documentados, UUID válidos, revisión entera, cuerpo limitado durante lectura y origen autorizado. JWT obligatorio; respuestas no-store; nunca URL pública. Los bytes se decodifican completamente, con CRC, descompresión acotada y filtros PNG válidos o JPEG estricto con límite de memoria/resolución; se reencodifica PNG sin metadata, hasta 1024 px. PNG/JPEG de entrada hasta 2 MiB, dimensión hasta 4096 px. El PNG recibido directamente por API debe ser no entrelazado; el cliente normaliza los PNG compatibles con su decoder, incluidos entrelazados, antes de enviarlos. SVG y animación rechazados.

Flujo SQL: reserva por request/actor/sesión/hash/revisión → objeto aleatorio inmutable → lectura y SHA-256 de vuelta → atestación exclusiva del backend → confirmación CAS y auditoría. Los errores 400/409 de upload nunca autorizan éxito por sí solos: se exige recuperar exactamente los bytes esperados, reutilizando el patrón multipunto. Una sesión revocada no puede atestar ni confirmar, incluso con worker confiable.

Owner/admin gestionan; miembros activos leen el logo por endpoint autorizado. No se utilizan planes para conceder o restringir branding. RLS restrictiva bloquea lecturas, cargas, updates y deletes directos de anon/authenticated, incluso ante una política permisiva amplia. Solo se toca el bucket nuevo. La SQL no confía en metadata como prueba de imagen: la atestación requiere el handler que decodifica y verifica los bytes.

Límite técnico configurable: 64 MiB por taller contando todas las reservas/versiones retenidas. No es cuota facturable ni cambio de plan. Es conservador: las reservas fallidas pueden ocupar presupuesto; no se borra nada automáticamente. Saturación, objetos no registrados y conciliación fallida exigen mantenimiento revisado. El registro previo a upload mantiene identificados los archivos de cargas interrumpidas; recuperación distingue confirmed, staged y database-only. No hay GC ni autorización para eliminar históricos.

## C — Documentos: alcance efectivo y bloqueo

Inventario y propuesta detallados en DOCUMENTOS.md. El puerto `BT-BRANDED-DOCUMENT-1` verifica captura canónica, scope, operación, fuente, fuente tipográfica y logo por hash; reutiliza el PDF base sin cambiar sus páginas y añade un anexo A4 de identidad. Si la política no es la nueva, devuelve los bytes originales sin reserializarlos. Perfil/logo deben fijarse antes del hash y crédito de la emisión, nunca consultarse como «logo actual» durante un reintento. El helper SQL de captura es privado e inaccesible al navegador y a service_role.

**El puerto no está conectado a CP05, MP, ejecución ni entrega productivos.** El snapshot MP-V2-3 y sus registros están fijados por hash y el ZIP sigue siendo de tres originales. Reescribirlos o decorar bytes bajo su identidad actual violaría el alcance. Falta implementar/revisar la selección de políticas nuevas y su binding transaccional a cada trabajo real; las cuatro familias en tests son entradas sintéticas del puerto, no cuatro recorridos operativos completos. El anexo es propuesta visual, no diseño aceptado por el titular. No se declara conservación de crédito demostrada end-to-end por esos tests: el código de cuotas/créditos quedó intacto, y su regresión con el binding futuro sigue pendiente.

## D — Recuperación incremental

Se recuperó el original semanal vigente mediante el delta de un pin documentado: SHA-256 resultante exacto `747fe4af2bb8cb083ab35e4e4f26abeaec52affd7b7da27797bbbea9eb59af6d`. No se reconstruyó por intuición. El patch/código del ejecutor privado se entrega separado del árbol oficial en private-recovery y no debe publicarse en CI/repositorios públicos. SOURCE_PINS.json fija original y candidato. Se conservan el módulo MP y sus pins; se añaden módulo de composición, versiones PNG de sidecar, inventario del cuarto bucket y cinco tablas de branding (17 con las 12 anteriores), todas sus columnas y referencias.

Prueba: PostgreSQL17 real y restauración en otra DB aislada; sidecar de PNG en memoria y readback SHA; originales, versiones reemplazadas, cargas interrumpidas, referencias y negativos. Se ejercitaron únicamente funciones puras extraídas por AST del ejecutor exacto: loaders fijados, inventario, COPY y compatibilidad de conjuntos V2 anteriores. **No se ejecutó el CLI semanal, respaldo real, recuperación histórica ni SEC07.** No se acredita instalación en el PC del titular ni nueva certificación DR.

## E — Resultado y límites

Ver VALIDACION.md y recibos. WebKit 2388 ausente: BLOCKED_ENVIRONMENT, cero descargas/intentos repetidos. Hay workflow candidato para las verificaciones focalizadas; no se ejecutó CI remota en esta entrega. No se activó fallback público que publicara código privado. Las evidencias locales nativas no se denominan CI oficial PASS.

139 archivos protegidos (motores/assets/políticas/documentos/guardas) comparados con la base: byte idéntico. De los 87 congelados del trabajo anterior, 84 intactos: excepciones explícitas package.json, package-lock.json (decoder nuevo; ninguna entrada de dependencia anterior cambió) y final_archive_storage.py (extensión de recuperación solicitada). No afirmar 87/87. No se leyó ni modificó ningún documento alojado.

No cambios productivos, SQL/Storage/Edge alojados, Render, Auto-Deploy, GATE4, permisos comerciales, épocas, cuotas, créditos o flags reales. No push oficial, cuentas, correo, registro, pagos, Mobile, R3 ni PDF compacto. Las capturas RGB históricas y su FAIL de 15 píxeles no se sustituyen ni repiten. La transferencia privada y la integridad son independientes de la aceptación funcional y visual.
