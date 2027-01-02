## 02/01/2027 — Flujo de taller en producción

**Decisión de Dirección General · 02/01/2027.** La PWA será la vía móvil de lanzamiento para Android e iOS. Las mejoras y la distribución oficial de Android nativo se retoman después del lanzamiento. La APK existente se conserva. El catálogo visual sigue aplazado.

**PWA Android e iOS aprobada por Dirección General.** El 02/01/2027 se informó una experiencia satisfactoria de inicio a cierre. En una prueba simultánea con dos cuentas de talleres distintos, ambas órdenes finalizaron y cada cuenta pudo visualizar y descargar sus cotizaciones y multipuntos sin cruces observados. Evidencia funcional limitada a esos recorridos. La prueba no evaluó accesos directos a datos de otro taller ni todos los perfiles de permisos.

**Ajuste pendiente de publicación.** En web y PWA la emisión avanzaba antes de revisar el PDF. [BT-PDF-REVIEW-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/455d84a10f5849f252daf594813077ab4b33801b/BT-PDF-REVIEW-01) separa emisión y avance. Prueba local con operaciones simuladas satisfactoria. Mantener como referencia productiva REVISIT hasta recibir confirmación del despliegue.

Dirección General confirmó el recorrido web de ocho etapas, la multiatención y el reingreso del mismo vehículo. La segunda visita terminó con expediente confirmado y cuatro PDF disponibles. Versión web vigente al cierre `a3be0d03610768b5b0c9dc32b9c31b62001cfbe4`, Render `dep-dcsi6ih42hec73dgj1gg`. El piloto externo sigue pendiente. [Evidencia, incidencias y continuidad](docs/checkpoints/BT-CONTINUIDAD-20270102.md). Esta entrada actualiza las prioridades del 29/12. Las anteriores se conservan como historial.

Siguiente acción: validar la pausa para revisar el PDF y preparar el piloto con Ignacio. Catálogo visual aplazado.

## 29/12/2026 — BT-PRODUCTION-UPDATE-CLOSURE-20261229

**PRODUCTIVE_UPDATE_CLOSED / WEB_SECURITY_LIVE_HTTP_VERIFIED / DG_ACCEPTED.** Actualización productiva cerrada por aceptación funcional de Dirección General. [Acta física, incidencias, soluciones y prevención en Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/c8c756a564dc30991863ed72a8441640369b7387/05-errores-y-soluciones/BT-PRODUCTION-UPDATE-CLOSURE-20261229.md). Esta entrada prevalece sobre estados históricos de instalación pendiente.

- SEC07: restauración local de contenido aprobada, no repetir; 138 tablas, siete secuencias, seis extensiones; sin certificar paridad integral de seguridad ni set completo. COR02 y conciliación oficial reutilizados (19/19 huellas SQL, 10/10 referencias, 12 Edge existentes, tres retenidas ausentes).
- Migración productiva: 19 SQL en orden de dependencias (Multipunto), ledger y 12 Edge; cuatro SQL comerciales, tres Edge nuevas y branding conservadas fuera del Apply. No repetir la migración.
- Web/PWA residual: diseño A1, Centro de Seguridad, administración de Storage, privacidad y Agenda 02; build y escaneo de 361 archivos PASS. LIVE `9e0c9a5421cfa986c8eb605acf92864857abf052`, deploy `dep-dcq2cc0u01pc73d1c9e0`, retorno `2acfcdfb13719f8892ac595838c190dbf9c71cf1`. Nueve comprobaciones HTTP, máximo 565,611 ms. DG confirmó funcionamiento correcto. No equivale a certificación integral de sesión ni a Zero Downtime D.
- Pendientes técnicos explícitos: identidad de los objetos del delta neto Storage 38/31 sin manifiesto histórico verificable; continuidad auth/refresh/service worker con Playwright y medición Zero Downtime D; ajuste del lanzador semanal en su ciclo propio (causa exacta del fallo GPG/PG no certificada). No repetir pruebas aprobadas para perseguir flags de alcance.

### Reglas de ejecución consolidadas

- Consultar Development Toolkit y reutilizar el ejecutor acreditado. Perfil actual PowerShell 7.7.1; Windows PowerShell 5.1 únicamente para legado que lo exige. Un único procedimiento, sin wrappers diagnósticos repetidos. Validar Parser con runtime correcto, commit/blob/SHA-256 y códigos nativos.
- Offline primero; reutilizar EZBR por SHA-256, no por nombre; recuperar fuente Git por base remota exacta y delta original si un subárbol falta. No reempaquetar ni repetir SEC07, COR02, conciliación, SQL, Edge o Web ya aprobados.
- TLS verify-full con Session Pooler 5432 y CA acreditada; comprobar identidad lógica y BEGIN READ ONLY por campos JSON. No relajar TLS. Escáner de distribución completo: prefijos defensivos no son secretos. Diagnóstico real sanitizado y checkpoints con INTENT/readback, sin reintentar escrituras ambiguas.
- Custodia central acordada, implementación física pendiente; preservar originales, indexar huellas y copiar artefactos, sin secretos en Git. Bloquear riesgos reales; registrar diferencias cosméticas o metadatos históricos no incompatibles como aviso. LAB suspendido; Auto-Deploy OFF; main sin promoción funcional; coste incremental USD 0 como objetivo de operación.
- Siguiente alcance: autorregistro/onboarding controlado y marcha blanca Ignacio; Android y lanzamiento comercial separados; madurez 10/10 post-lanzamiento independiente.

## 20/12/2026 — Portal comercial LAB cerrado; automatización siguiente

**PUBLIC_WEB_ACCEPTED / RENDER_SUSPENDED / VISUAL_RECEIPT_EMITTED.** DG aprobó Public 02, producto c6de176fbb42e7915ec11a44bee72016cf92e2a4, deploy dep-dcjtd9u1egvs73cqv6j0, entrega af5bd07a0a3a69d250a867cf0e064b1434fdecae. Recibo comunicado: 6f8ab99f9a7365c3d3969a74ecd8bc8f45e34d42fc929780e878ebb67ed82046. [Acta, errores y soluciones](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/d94361936314ede30978b6c41720dc695a52dc5a/06-evidencias/BT-PUBLIC-WEB-LAB-01/CIERRE-FISICO-20261220.md). DG-06 privado conserva aceptación pendiente; 23 operaciones, 14 aceptaciones y PDF maestro preservados. No repetir instalación del portal. Alcance autorizado SQL Public 01 y frontend Public 02; acuse SQL individual no aportado aquí, conservar diario físico.

Siguiente: BT-DEPLOY-DELTA-AUTOMATION-01, desarrollo aislado sobre motor acreditado PS7.7.1; automatizar Render con interfaces oficiales, permisos verificados, INTENT/readback, recuperación sin duplicación y respaldo manual; conservar aceptación DG y presupuesto Free USD 0. Reutilizar DTK-ERR-056 (extracción binaria, no checkout parcial que produjo TRANSFER). No reabrir ciclos ni tocar producción, pagos, licencias o Android. Después continuar mockups de módulos privados, sobre base efectiva LAB.

## 19/12/2026 — Decisión DG: reanudar rediseño visual definitivo

**VISUAL_RESUMED / ADMIN_LAB_PERMANENT_DEFERRED.** DG difiere la habilitación permanente del taller A y Creador LAB; no bloquea el trabajo visual y conserva el cierre maestro acreditado. No crear ni modificar derechos alojados por esta decisión. El siguiente encargo es consolidar los cambios visuales sobre el producto maestro LAB realmente instalado, con delta residual verificable y reversión, sin repetir las 23 operaciones ni el ciclo cerrado.

- DESIGN-01 (Review fe8ff116) y MODULES-02 (Review 37bfad65) preservados. Android visual 03 publicado: [Review 493eea0d](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/493eea0de48a4508bc168dab6ee3a7586b631394/BT-VISUAL-FINAL-ANDROID-03), candidato e840a6cd8c8009abd58055092753a189a697b072, padre 962fbc54568060cb7a90c4dfb48cbf67e0f04e88; 26 archivos Android, 27 vistas simuladas, TypeScript/Metro y seis pruebas focalizadas. Sin APK, Gradle ni dispositivo físico acreditado. No confundir simulaciones con aceptación.
- Preservar identidad propia ByteTorque, contratos, seguridad, PDF y producto instalado; incorporar los hallazgos de Mi cuenta/perfil y accesos en la revisión pertinente. Separar promoción de frontend web/PWA de entrega Android nativa. Reutilizar motor y Toolkit acreditados; Review privado, PLAN_ONLY antes de Apply, sin despliegue, cobro ni modificación productiva en esta decisión.

## 19/12/2026 — Cierre oficial del maestro LAB y motor BT-DEPLOY-DELTA

**CYCLE_CLOSED / APPLY_CONFIRMED / ACCEPTANCE_REUSED / RENDER_SUSPENDED / CONTINUITY_4_VERIFIED.** DG cierra la etapa de instalación maestra LAB. 23/23 operaciones confirmadas, 21/21 Edge conciliadas, 14/14 confirmaciones de aceptación registradas y preservadas, PDF Multipunto nuevo de una página aprobado, licencia temporal revocada, sesiones cerradas, Render LAB suspendido y Auto-Deploy OFF. El recibo definitivo se conserva en custodia privada; [acta técnica, fuentes y matriz de errores](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/main/06-evidencias/BT-DEPLOY-DELTA-01/CIERRE-FISICO-20261219.md). Los cuatro documentos locales de continuidad fueron verificados por el motor. Esta entrada prevalece sobre los estados históricos de Apply pendiente, sin borrar las evidencias.

- Motor maestro acreditado físicamente en Windows PowerShell 7.7.1, mediante el único ejecutor oficial y pines Git. Mantener procedimientos PS5.1 históricos solo en sus perfiles. Consultar Development Toolkit antes de toda instalación, no repetir el Apply de este ciclo ni sus 14 aprobaciones o PDF, no modificar diarios y no eliminar guardas. Registrar cambios externos antes de ejecutarlos y exigir readback.
- Próximo: ventana administrativa separada para taller LAB permanente y Creador con MFA, recibo propio y compatibilidad con futuras actualizaciones. Después reanudar rediseño DESIGN-01 / MODULES-02 y paridad Android sobre la base realmente instalada, no sobre ramas antiguas. Corregir distribución de Mi cuenta/perfil, consulta de foto y acción de plan/accesos; comprobar variantes físicas y Safari/WebKit.
- Confirmaciones de aceptación no equivalen a validación exhaustiva: pendientes pruebas de archivo CP05 persistido y configuración final de ensayo, onboarding autónomo/contratación/correo, controles Anti-Abuse y Storage con uso real, perfil y avatar, catálogo comercial activo y editor tarifario, Android nativo, Zero Downtime D. Flow y precios efectivos siguen sin activación, dos funciones de pagos retenidas. Mantener producción y piloto independientes; ninguna promoción alojada adicional autorizada. Coste incremental contratado USD 0.

## 18/12/2026 — Rediseño visual definitivo: checkpoint de continuidad

**STANDBY_VISUAL / CODE_PUBLISHED / HOSTED_APPLY=false / INSTALL_READY=false.** DG pausa el rediseño para retomar la instalación maestra LAB; esta entrada sustituye el estado de investigación pendiente, no las evidencias históricas. [Síntesis técnica y referencias de Astra](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/8fab7fc70ec9582bab637b465a94ee409d0d9fa9/21-investigaciones-astra/2026-12-18-BT-VISUAL-FINAL-CONTINUIDAD.md).

- DESIGN-01: [Review fe8ff116](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/fe8ff116ea2d3502df9f0bd7b2ad2442cd1e2277/BT-VISUAL-FINAL-DESIGN-01), producto 4d2e26677fb10226d210a399fec9ebbfd3c97d4e, maestro a34355f1081f7159259fbf61a4ca3e1f6fdacbbf; 37/37 pruebas, 32 capturas, 52/52 integridad. Inicio, navegación, atenciones y cuenta.
- MODULES-02: [Review 37bfad65](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/37bfad65b660635dabb74b0c480a1ec72492aa8f/BT-VISUAL-FINAL-MODULES-02), producto 962fbc54568060cb7a90c4dfb48cbf67e0f04e88, padre DESIGN-01; 116/116 focales, 57 vistas, 228 capturas, 253/253 integridad según entrega. Diez grupos interiores web/PWA. Identidad propia inspirada en Buk, IBM Plex, blanco/azul noche/cobalto/cian, marca oficial, sin decoración genérica. Matrices COBERTURA.md verificadas; conservar bundles, deltas, inversos y manifiestos.
- Reentrada visual exacta: MODULES-02 o descendiente acreditado; revisión DG, variantes sin captura individual, luego paridad Android nativa separada. Pendientes Safari/WebKit, dispositivos físicos, PDF incrustado, permisos y operaciones alojadas, recorrido persistente completo. No repetir pruebas acreditadas ni confundir capturas sintéticas con aceptación. PDF internos, SQL, Edge y Android nativo preservados. USD 0 incremental.
- Prioridad actual independiente: [BT-MASTER-FINAL-EXECUTION-01 / PC.md](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/ca50d1ec0ca19a6aacf8e2def1e9f8e04b7c01b9/BT-MASTER-FINAL-EXECUTION-01/PC.md), PowerShell 7.7.1 (abrir desde PS5.1 con pwsh.exe -NoProfile), manifiesto ccc17b1f5c6415a62bd45fe2a6e3c07a6e191960773368ce5a312e0501a927a4. Custodia y 6/9 Edge acreditadas preservadas; 23 operaciones sin ampliar por rediseño. Apply físico pendiente; actualizar su estado únicamente con recibo efectivo. No tocar producción.

## 17/12/2026 — Cierre maestro y transición a integración incremental

**DEVELOPMENT_CONSOLIDATED / PC_RECOVERY_PENDING / INSTALL_READY=false / HOSTED_APPLY=false / ACTIVATION_READY=false / PRODUCTION_READY=false.** Esta continuidad sustituye las prioridades históricas de desarrollo, no las evidencias ni autorizaciones anteriores. Once bloques funcionales consolidados, trece candidatos acumulativos previos al maestro. No abrir nuevas funcionalidades ni repetir suites acreditadas.

### Expedientes y resultados informados
- Zero Downtime RESUME-02: candidato 0903f650a45064879d1e0100ae5c46f82f01aaf6, [Review](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/a58fa499344350e7edbdda0ac0e2cd8c08ed0edc/BT-ZERO-DOWNTIME-RESUME-02). 12/12 pruebas nuevas, 36/36 manifiesto, optimización binaria sintética 79–81,6%; D sigue FAIL_STOPPED_BASELINE (1169,890244 ms frente a SLO 1000 ms). A–C, 65 contratos y 18 Drain preservados.
- DevOps Resource Efficiency: candidato 2eb51546d90c57305c4a5a68d164aca5c77b8a63, [Review](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/47f8a70cb607f3d07f745b033cbdd7cf15923251/BT-DEVOPS-RESOURCE-EFFICIENCY-02). 14/14 pruebas, 43/43 integridad, 12 consultas redundantes eliminadas en escenario sintético, 12 autorizaciones preservadas; ahorro alojado no medido.
- Anti-Abuse: candidato 28676e36a2d7d6fe4c93217a6940634a982bdbb2, [Review](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/44b445d264f7d87612f74b260d71fb9174662053/BT-ANTIABUSE-IMPLEMENTATION-01). PostgreSQL 27/27, adaptadores 5/5, Edge 7/7, manifiesto 17/17; umbrales y activación pendientes.
- Security Center: candidato 48c2905bf9965479b9b6e41fa4d5224d69029804, árbol 7200b46b85f066f3a8b1c351efedcc91fb0ba0b2; autoridad Creador AAL2, métricas, restricciones reversibles, auditoría; aceptación alojada pendiente.
- [Smart Storage](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/8f24ed39a64468e581221cc9bf1ad1faeaec87c0/BT-SMART-STORAGE-DOCUMENT-EFFICIENCY-01): candidato 74609848ddc7e1b588023ddf34cf856c9919b2c2, árbol b437675f9d96083866c6f1e0705c677e841b4eca, manifiesto a10f2637f5d63b4a1594ddf7286cd53cd93a52cdd75b7fa7adbeb04116d2fa62, 64/64, 20/20 focales. Básico/Plus/Full: fotos por vehículo 0/2/5, presupuesto fotos 0/100/500 MB, PDF 25/250/1000 MB, independientes y configurables. Compresión, deduplicación, reemplazo y eliminación recuperable, PDF canónico, caché privada, límites técnicos y alertas 70/85/95%; lectura de originales preservada al agotar cuota. Descargas existentes sin límite comercial arbitrario, sujetas a Anti-Abuse y transferencia. Reducciones sintéticas 94,94% fotos y 73% cuerpos de respuesta PDF; no ahorro económico acreditado. Storage privado y emisores independientes pendientes.
- [Privacy Automation](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/d77035489526d1d210ea4fccb0192d9cfe6de489/BT-PRIVACY-AUTOMATION-01): candidato 9cabb90cfe018231427081268236c16f5050266c, árbol 7bbc4e970bd404fb59a4d5ad5424b08bfffb4ddb, manifiesto 156adddeba449c2a5a009afa46ebbca58dc9c7dbad29f540a37baa8a1c298d32, 44/44. Plantillas versionadas, aceptación expresa, comprobante único concurrente, SELFREG elegibilidad, solicitudes, revocación, AAL2, web/PWA/Android. Instrumentos y entregas reales pendientes.
- [Payments Flow](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/d4758a65fe70d33323369e488628480b046a4616/BT-PAYMENTS-FLOW-01): candidato c9db7fad4faa08d0d9b6b295078c90bf284420b3, árbol ece897aa8c51bf82ef80b8f442d3003504526bd7, manifiesto 524156a582ba7810aa2827ddb858f6f4f24c2b459346889d8716aff75d35f295, 52/52, PostgreSQL 16/16, 19 operaciones Flow simuladas. Tarifas dinámicas mensuales/anuales, promociones, suscripciones, conciliación, extras y almacenamiento; Android historial solo lectura. Sin precios nuevos efectivos. OpenAPI oficial HTTP 403, copia pública 3.0.1 con procedencia y hash; contraste oficial, pruebas reales, tarifas CLP enteras aprobadas, secretos y procesador pendientes. Cambio de plan tras vencimiento; prorrateo no implementado.

### Maestro inmutable
[BT-FINAL-CONSOLIDATION-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/45de580415366691e493b5222234e7db60e4e879/BT-FINAL-CONSOLIDATION-01): candidato a34355f1081f7159259fbf61a4ca3e1f6fdacbbf, árbol 2ef8dae40d675c5cbf4fe468b724e24258f686c1, Review 45de580415366691e493b5222234e7db60e4e879, SHA-256 manifiesto 5345dff8fbcfb4b1f7d2eb9fe8bb8ba0f39215253aa03bdfd8c6ba421a252732. 296 archivos acumulativos, 21 respecto a Flow, 319/319 integridad y 532 entradas históricas verificadas según entrega. MP7 Corporate recuperado, MP6 compatible, SQL02 acreditada incorporada, lectores históricos conciliados, CSS Multipunto exacto con ventana independiente, TypeScript/Babel Android corregidos. Bundle, inverso, tipos, Vite privado, MP6/MP7, staging Android 114 archivos y Metro 1094 módulos PASS informados; advertencia Vite de tamaño, sin APK. PLAN_ONLY diferencial Git: 17 SQL + 17 Edge + 1 frontend = 35, cero errores de grafo, 20 avisos de revisión. Cuatro SQL y ocho rutas Edge del alcance histórico LAB requieren conciliación, no restar automáticamente ni reinstalar. Cadena: 02adcbf1 → e2c17b2c → 6df77389 → 65d6194a → 60e2eff6 → 3ab7a9e9 → 158a2c31 → 0903f650 → 2eb51546 → 28676e36 → 48c2905b → 74609848 → 9cabb90c → c9db7fad → a34355f1.

### Ventana PC 17/12: incidente de recuperación abierto
Titular inició procedimiento PC.md con referencias correctas. Carpeta local BT-FC-6b40366d bajo LOCALAPPDATA. Registro de consola muestra descargas individuales Git seguidas de 'unable to read sha1 file' en múltiples blobs, incluido manifiesto y bundle; no hay PASS de recuperación ni PLAN_ONLY nativo acreditado. No evidencia de corrupción del candidato ni de causa interna definitiva. Se indicó preservar carpeta y objetos y recuperar agrupadamente; resultado del correctivo pendiente, no declararlo acreditado. No repetir comando fallido ni pruebas históricas. Consultar DTK-ERR-056 (extracción binaria acreditada mediante git cat-file blob y StandardOutput.BaseStream.CopyTo), DTK-PROCEDURE-REUSE-01 y DTK-EXECUTOR-REUSE-01; reutilizar ejecutores originales en un único .ps1 Windows PowerShell 5.1 con -NoProfile -ExecutionPolicy Bypass -File. No modificar motor ni maestro por fallo de transporte. No Apply hasta verificar integridad, plan y autorización.

### Orden vigente
1. Recuperar maestro y PLAN_ONLY nativo; resolver incidente Git sin reconstruir desarrollo.
2. Cerrar VisualDelta Multipunto reservado (0ad8e7193d907729bc0767951b873a1050d5f3ba), conservar procedimiento acreditado.
3. Conciliar LAB efectivo, revisar 20 avisos y aplicar solo incrementos autorizados mediante motor original; preservar ciclo histórico CLOSED_ADMIN y Auto-Deploy OFF.
4. Aceptación funcional integral incluyendo Configuración Premium, Perfil, Cierre, Agenda, PWA física y 67 IDs reservados; Android firmado mediante procedimiento original independiente.
5. Aceptación operativa Storage/JWT, privacidad, correo, SELFREG, workers/Cron, seguridad, N/N-1 y Zero Downtime D; Flow oficial y tarifas aprobadas antes de activación comercial.
6. Promoción autorizada tras aceptación; lanzamiento comercial web/Google Play, publicidad Instagram/redes y captación de talleres como última etapa. R3 diferido. No dependencia comercial de un único taller piloto.

Coste incremental de desarrollo informado USD 0. Esta actualización es exclusivamente documental en main; no cambia candidato, infraestructura, precios, gobierno ni autorizaciones. Evidencias y hashes de entregas consignados según informes; no recalculados en esta actualización.

## 16/12/2026 — Continuidad consolidada Android Premium y onboarding autónomo

**CODE_COMPLETE_ISOLATED (alcance implementado); aceptación integral pendiente.** No reabrir desarrollo acreditado ni repetir suites sin impacto técnico. Los expedientes privados son la fuente de recuperación; no equivalen a instalación.

- [BT-ANDROID-NATIVE-COMPLETION-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/9da446ef9f17a40675c13b8d2ec0d4b48a296454/BT-ANDROID-NATIVE-COMPLETION-01): candidato `60e2eff616692b6a6a07d4cc43d105fbbde4be7b`, árbol `0d2a4e229b931c88d66536019b4d0c57d6660674`, manifiesto SHA-256 informado `a53178e5f81a7ab0b99faee5d5126032327b188fbda283e54e2bbe1307e042ea`. Padre PWA 65d6194a. 30 archivos, +4095/-59 líneas; React Native/Expo sin WebView, operación, agenda, directorio, inspección, presupuesto, documentos, taller, privacidad y dispositivo. Evidencias aisladas: Android 14/14, compartidas 3/3, tipos, Vite, Hermes 887 módulos, staging 89 archivos, reconstrucción e inverso PASS; manifiesto 16/16 informado.
- [BT-ANDROID-PREMIUM-PARITY-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/c3aacf6305531d3f0c672ca6bf6581e385444232/BT-ANDROID-PREMIUM-PARITY-01): candidato `3ab7a9e9ff04b25362751266d841e277597c3e83`, árbol `292328f34ef98dc141e2847349858be23c7531f7`, manifiesto SHA-256 informado `e694c9b25230f395ff8cf6d2fa78561884941c36bd0c8131569dd5e1d7179f5d`. Padre Android 60e2eff6. 37 archivos, +2997/-179 líneas; agenda avanzada, CP05 recuperación y destinatarios, PDF/ZIP, marca, perfil versionado, SELFREG y álbum cifrado con puerto de custodia simulado. Android 14/14 y compartidas 3/3 nuevas, tipos/Vite, Metro/Hermes 1082 módulos, staging 105 archivos, reconstrucción/inverso PASS; manifiesto 17/17 informado. Ambos planes locales: 0 SQL, 0 Edge, 1 frontend potencial, 0 errores de grafo; revisión agent.md. No APK ni firma ni QA física. Pendientes: contrato/adaptador real de fotos remotas, habilitaciones CP05/flow/SELFREG/email/contact/templates, permisos alojados, operaciones de portal, aceptación física cámara/biometría/accesibilidad/notificaciones/documentos/recuperación. Usar Build-Production.ps1 original y distribución binaria independiente; no confundir export Hermes con APK.
- [BT-SAAS-AUTONOMOUS-ONBOARDING-02](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/0174dea00d657ed29d6c8659fda7427eab22309a/BT-SAAS-AUTONOMOUS-ONBOARDING-02): candidato `158a2c31d16c24466bf741312b84f761271695c0`, árbol `c7f1d7f96eae3cf9f67af24d9b7f2ffcea4f7af0`, manifiesto SHA-256 informado `f74bd8033d56218759fddb075b8d87e28025ad834bfe1f9011dd4655c3763a20`. Padre 3ab7a9e9; origen contractual 38d50b97 recuperado. 24 archivos, +1145 líneas; alta idempotente, recuperación, guía web/PWA, licencia Plus/Full legítima (Básico no concede taller), seguimiento contractual verificable, SQL 07 con dos funciones de lectura restringida y ninguna tabla. Reutiliza Workers/webhook/Cron/SELFREG. Vitest 8/8, PostgreSQL 17 cuatro grupos, atomicidad, Chromium sintético 4/4, tipos web/Android, builds, reconstrucción/inverso PASS; manifiesto 25/25 informado. Advertencia Vite fragmentos privados >500 kB. PLAN_ONLY sobre padre Android: 1 SQL (07_OWNER_PROGRESS.sql), 1 frontend, 0 Edge, 0 errores de grafo; REVIEW_REQUIRED agent.md y scripts/verify-official-bundle.mjs. No es plan contra LAB efectivo. Pendientes: conciliar prerrequisitos 01/04/05/06 según catálogo, recuperación DELTA-05, textos autorizados, correo real/webhook/Cron/SELFREG, permisos y recorrido real. Flow independiente.

**Cadena de recuperación:** prerrequisito oficial 02adcbf102b2772a516d4b6891dd2402b38287f6 → consolidación e2c17b2c → PWA 6df77389 → variantes 65d6194a → Android 60e2eff6 → paridad 3ab7a9e9 → onboarding 158a2c31. Bundle final conserva cadena; contrastar base instalada y regenerar plan, no aplicar deltas ciegamente ni repetir instalaciones. Motor original Review a6f760062022a8af03794d8119f0655d2c27bb3f, DTK-PROCEDURE-REUSE-01 / DTK-EXECUTOR-REUSE-01 / DTK-ERR-056; único .ps1 nativo Windows PowerShell 5.1 con -NoProfile -ExecutionPolicy Bypass -File, sin wrappers nuevos. INSTALL_READY=false, HOSTED_APPLY=false, ACTIVATION_READY=false para onboarding; APK_GENERATED=false y PHYSICAL_QA_PASS=false para Android. Coste incremental informado USD 0. Sin cambios funcionales en main ni infraestructura.

**Continuidad de Dirección Técnica:** siguiente desarrollo propuesto Zero Downtime, recuperar evidencia previa y completar solo brechas reales; después DevOps, antiabuso, Security Center, privacidad, Flow y R3 diferido, sujetos a prioridades DG. En PC: cerrar VisualDelta Multipunto reservado, conciliar e integrar cadena funcional/PWA, aceptar PWA física (67 IDs reservados), validar contratos y compilar Android firmado, integrar/aceptar onboarding según dependencias efectivas y autorizaciones; Zero Downtime en ventana independiente. No promover producción sin aceptación. Preservar gobierno vigente y ramas independientes. Antes de cada encargo consultar los tres repositorios y documentos oficiales; registrar resultado y no repetir acreditaciones. Esta anotación documental no modifica autorizaciones ni certifica paridad integral.

## 16/12/2026 — BT-MOBILE-PREMIUM-PWA-VARIANTS-02 · cierre de código PWA

**Estado: CODE_COMPLETE_ISOLATED / PHYSICAL_ACCEPTANCE=PENDING / HOSTED_APPLY=false / INSTALL_READY=false / PRODUCTION_READY=false.** [Expediente privado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/87d5026edd5627adbd26d2555f7527ec7cb31210/BT-MOBILE-PREMIUM-PWA-VARIANTS-02). Candidato `65d6194a8afd40fd52f788e79ac31693a0b1bcde`, árbol `c1818c2e4301f4b4a9bb1ba5f2c4ee7456ecb7d7`, padre PWA `6df77389a418e91c066166000a126fbfbfa5262b`, commit Review `87d5026edd5627adbd26d2555f7527ec7cb31210`, manifiesto SHA-256 `881d71d803f8967d8253127afdaeea67386229bf1e9f5b451651bb69d12e298e`.

- Ajustes reales de código en 14 archivos: Directorio con paginación independiente clientes/vehículos, filtros y recuperación táctil; editores con foco inicial y validación accesible de kilometraje sin pérdida de borrador; invitaciones con estados carga/error/vacío, reintento y desactivación inmediata de enlace invalidado; confirmaciones y operaciones documentales expiradas adaptadas a móvil. Los controles del servidor e identidad visual permanecen preservados.
- Acreditación **aislada** del expediente: TypeScript PASS; Vitest focal 7/7; 38 escenarios Chromium sintéticos PASS; build público y privado sintético PASS; delta/reconstrucción/inverso exactos PASS. Matriz histórica de 239 IDs: dentro del residual anterior (89 pendientes y 11 parciales), 12 IDs con ajustes y pruebas focales, 21 con contraste local adicional y **67 reservados para aceptación PWA posterior**. Las pruebas focales no sustituyen firma, envío, persistencia, originales ni aceptación física. No abrir más encargos de auditoría exhaustiva por estos 67 IDs.
- Motor BT-DEPLOY-DELTA original con PowerShell 7 PortableValidation: `PLAN_ONLY`, una operación frontend, 0 SQL, 0 Edge y 0 errores de grafo frente a padre PWA; no implica planificación nativa PS5.1 ni Apply. No desplegado ni fusionado en main. Cierre WebKit acreditado, consolidación funcional, correctivo visual Multipunto reservado y estados históricos intactos. `GEMINI.md` reportó 404 en producto; cumplir el mandato vigente Antigravity en `AGENTS.md`, sin inventar su contenido.
- **Decisión de continuidad de desarrollo:** dar por cerrado el bloque de creación de código PWA para esta ventana; reservar aceptación Android/iPhone, accesibilidad, teclado, orientación, segundo plano, descargas y revisión individual restante para ventana física autorizada. **Siguiente bloque de creación de código: Android nativo**, previa lectura de roadmap, contrato Android existente y cadena PWA, verificando si hay implementación nativa ya acreditada para no repetirla. Usar rama/candidato privado independiente sin colisiones con Codex/Antigravity, sin publicar APK ni activar proveedores. Reutilizar desarrollo existente y procedimientos Development Toolkit (`DTK-PROCEDURE-REUSE-01`, `DTK-EXECUTOR-REUSE-01`, `DTK-ERR-056`) y motor; un único .ps1 original compatible con Windows PowerShell 5.1 en futuras ventanas, sin wrappers ni instalaciones hoy. Este cierre de código **no es aceptación integral de la PWA** ni autorización de despliegue.

## 16/12/2026 — BT-MOBILE-PREMIUM-PWA-COMPLETION-01 · desarrollo aislado

**Estado: PRIVATE_CANDIDATE / AUTOMATED_VALIDATION_PASS / FULL_VARIANT_COVERAGE=false / PHYSICAL_ACCEPTANCE=PENDING / HOSTED_APPLY=false / INSTALL_READY=false / PRODUCTION_READY=false.** [Expediente Review inmutable](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/9272b29b801f32e5fc3373b840945e95228b0562/BT-MOBILE-PREMIUM-PWA-COMPLETION-01). Candidato producto `6df77389a418e91c066166000a126fbfbfa5262b`, árbol `d823fbcd388a86ec5cea49b19c53116234bdf7ad`, padre funcional `e2c17b2c7df8b0d3cee98c8ac19308f7e0889a11`, árbol Review `24064eab99395b7f015eb039c222ecca49fccd4e`, manifiesto SHA-256 `fbea01116cc5d1411128e3e0a6f33a39367b701e9ce2f91df05c71e277d1635d`.

- Código móvil integrado en aislamiento, 36 archivos: Inicio/Multiatención (búsqueda, filtros, paginación, foco), navegación táctil y áreas seguras, Agenda con cuatro métricas, Órdenes y flujo de ocho etapas, Cotización, Mi Taller/Configuración, privacidad/remisión contractual compacta, documentos e informes. Corporate Premium A y contratos del padre preservados. No fusionado ni desplegado.
- Evidencia focal del expediente: TypeScript y builds público/privado sintético PASS, 55 escenarios Chromium PASS a anchos 320/390/430 y horizontal 844, reconstrucción e inverso exactos PASS. Advertencia de tamaño chunk `executionPdf` 714,84 kB; no se acredita mejora de rendimiento por esa advertencia. La matriz fuente conserva 239 filas: 23 de las 112 pendientes y 5 de las 16 parciales recibieron prueba focal; **89 pendientes y 11 parciales conservan estado no contrastado individualmente**, aunque código compartido alcance más superficies. No convertir prueba focal en paridad visual universal ni envío/firma/persistencia real.
- Plan del BT-DEPLOY-DELTA original ejecutado en PowerShell 7 `-PortableValidation`: `PLAN_ONLY`, **1 frontend / 0 SQL / 0 Edge / 0 incidencias del grafo** respecto de padre funcional. No transferir ese PASS a Windows PowerShell 5.1 nativo, a LAB ni a producción. La base instalada debe conciliar previamente el padre y el correctivo visual Multipunto reservado `0ad8e7193d907729bc0767951b873a1050d5f3ba` por separado; no reabrir sus evidencias históricas.
- Pendientes físicos: ejecución PS5.1 en ventana autorizada, aceptación PWA Android/iPhone (instalación, foco/teclado/zoom, safe areas, orientación, segundo plano, VoiceOver/TalkBack, originales con visor nativo), y aplicación/aceptación alojada tras perfil de release. No generar costes ni cambios en Supabase/Render/Cloudflare.
- **Siguiente encargo de desarrollo offline:** `BT-MOBILE-PREMIUM-PWA-VARIANTS-02`, cerrar máximo posible de **89 variantes pendientes y 11 parciales**, con contraste individual de matriz y evidencias por ID; reutilizar candidato 6df77389 y procedimientos exactos Toolkit. Conservar cierre WebKit previamente acreditado, no repetir sus PASS. Android nativo se mantiene posterior a cierre PWA. Respetar mandato vigente `BT-GEMINI-ANTIGRAVITY-01` y coordinación independiente de agentes, evitando colisiones en ramas; no se requiere visto bueno de ChatGPT para ejecución de Antigravity. El desarrollo en repositorios no autoriza hospedaje.

## 16/12/2026 — BT-GEMINI-ANTIGRAVITY-01 · mandato vigente de Dirección General

**Antigravity (Gemini): habilitado de inmediato para desarrollar y publicar cambios técnicos.** Responde directamente a Dirección General de ByteTorque SpA, conforme a sus reglas operativas vigentes en `GEMINI.md`. No queda subordinado a ChatGPT, Codex, Dirección Técnica intermedia ni a un onboarding de solo lectura; no se exige una ronda previa de acreditación ni aprobaciones intermedias para desarrollar o publicar los cambios técnicos del encargo.

- Consultar directamente la documentación vigente de `Danielsanchezdesarrolador/development-toolkit`, `Danielsanchezdesarrolador/biomotors-taller` y `Danielsanchezdesarrolador/bytetorque-review`; conocer sus instrucciones, estado, prioridades y evidencias como parte de la propia ejecución, no como trámite separado.
- Aprovechar la cuota independiente de Gemini/Antigravity para generar código útil, completar brechas reales y publicar cambios técnicos bajo las instrucciones de Dirección General. ChatGPT/Codex y Antigravity son colaboradores técnicos; ninguno constituye una instancia de autorización previa del otro.
- Mantener el roadmap vigente, preservar el trabajo acreditado y la trazabilidad del candidato, conservar los controles técnicos y la compatibilidad con BT-DEPLOY-DELTA. Reutilizar los procedimientos aprobados del Toolkit y no repetir pruebas acreditadas sin causa técnica concreta. Para instalaciones, migraciones o despliegues, se mantienen los procedimientos vigentes compatibles con Windows PowerShell 5.1 y las autorizaciones de Dirección General aplicables.
- Este mandato de desarrollo y publicación en repositorios no equivale por sí solo a aceptación funcional alojada ni a autorización de instalación, activación o despliegue en LAB/producción; no altera los estados técnicos, los permisos efectivos de GitHub ni las ventanas vigentes.

Esta decisión prevalece sobre propuestas anteriores de incorporación exclusivamente de lectura o subordinación a aprobaciones intermedias de otros agentes; no reabre bloques cerrados ni modifica prioridades funcionales.

## 16/12/2026 — BT-FUNCTIONAL-CONSOLIDATION-01 · candidato aislado verificado

**Estado: CODE_COMPLETE_ISOLATED / HOSTED_ACCEPTANCE_PENDING; INSTALL_READY=false; PRODUCTION_READY=false.** Expediente privado inmutable [Review 0194b791](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/0194b791414d82994f2c8975e740f4f665a7276c/BT-FUNCTIONAL-CONSOLIDATION-01). Candidato `e2c17b2c7df8b0d3cee98c8ac19308f7e0889a11`, árbol `06d624b013c78b1f836a74fe1146d265f629ef43`, manifiesto SHA-256 `1ca1f98add6fec421b7dc3ea8eb68979a79852ec5d44cc3ee7909546f5811497` y base `02adcbf102b2772a516d4b6891dd2402b38287f6`. Review conserva delta binario e inverso, inventario de 99 rutas y reconstrucción/reversión exactas; **no se fusionó ni instaló**.

- Brecha UX contractual resuelta en candidato: aviso compacto durante remisión, retirada tras confirmación autoritativa, comprobantes disponibles; no ocultar obligación de aceptar.
- Brecha de formulario empresarial resuelta: resumen accesible de errores, foco del primer inválido, conservación de datos y mensajes por campo. Se reutilizan Configuración, Agenda 02, Perfil, Cierre, correo temprano, SELFREG y operaciones documentales acreditadas, sin atribuir nueva aceptación alojada.
- Acreditación aislada declarada en expediente: TypeScript PASS, builds público y privado sintético PASS, regresión Chromium focalizada PASS, tres comprobaciones de correo sintético PASS y reconstrucción/reversión del árbol PASS. Advertencia no bloqueante de tamaño en chunk PDF. Motor original en PowerShell 7 con `-PortableValidation`: `PLAN_ONLY`, 9 operaciones SQL candidatas, 8 Edge alcanzadas y 1 frontend; **no acredita ejecución nativa PowerShell 5.1 ni que las 9 SQL falten en destino**. Contrastar catálogo/paquetes efectivos y orden funcional del README antes de Apply.
- Pendientes físicos exclusivamente para ventana autorizada: PS5.1 nativo, conciliación SQL/Edge según destino y release, remisión y formulario en LAB, aceptación funcional y recibos. Mantener separado Multipunto VisualDelta `0ad8e7193d907729bc0767951b873a1050d5f3ba`, sin reabrir su ventana; correo en buzón real `NOT_TESTED`; PWA física pendiente. No escribir Supabase/Render/Cloudflare ni producción durante desarrollo remoto.
- **Siguiente bloque de creación de código:** PWA Premium Android/iPhone, únicamente variantes visuales pendientes y parciales de matriz, integración conservadora con candidato funcional y diseño Corporate Premium A, sin reabrir correctivo WebKit aprobado, sin Android nativo ni nuevas funcionalidades fuera de PWA. Generar candidato privado reconstruible y evidencia aislada; despliegue y aceptación física posteriores. Reutilizar Development Toolkit (`DTK-PROCEDURE-REUSE-01`, `DTK-EXECUTOR-REUSE-01`, `DTK-ERR-056`), BT-DEPLOY-DELTA y un único `.ps1` PS5.1 original en una eventual ventana, sin inventar wrappers.

## 15/12/2026 — BT-DEPLOY-DELTA-01: continuidad desbloqueada y aceptación funcional LAB

**Estado vigente: MOTOR OPERATIVO Y DESBLOQUEADO PARA NUEVOS CICLOS INCREMENTALES EN LAB.** Dirección General autorizó el correctivo focalizado y comunicó su ejecución física satisfactoria en Windows PowerShell 5.1. El motor está disponible para su reutilización en deltas autorizados, con sus guardas y evidencias por release; no requiere reinstalar la base ni reabrir el ciclo histórico.

- Correctivo inmutable: [Review 0fef257d5dc55dfbcb2644d34d831eddbe7d8a56](https://github.com/Danielsanchezdesarrolador/bytetorque-review/commit/0fef257d5dc55dfbcb2644d34d831eddbe7d8a56). Ejecutor SHA-256: `bb0dafa892f496df8e4a20830184c5d5d99934d95272765e5191b85edf451c8b`.
- Resultados físicos comunicados: `CORRECTED_ENGINE_NATIVE_PS51_PARSER_PASS`; `CYCLE_ADMIN_CLOSED`; `RELEASE_CYCLE_GUARD_CLEAR`; `HISTORICAL_INTENT_GUARD_CLEAR`; `RENDER_FREE_VITE_EXCEPTION_INSTALLED`. Recibo SHA-256: `ced223bb8a4bcd39d53281587ee67c9adabbed08cd2a21351227a96a7a26a084`.
- El ciclo anterior pasó de OPEN a CLOSED_ADMIN. Se conservan los 13 registros históricos del ledger: 12 CONFIRMED y 1 INTENT con acuse durable, sin replays, sin convertir ese INTENT en CONFIRMED ni borrar evidencias. El bloqueo `RELEASE_CYCLE_UNAVAILABLE` histórico quedó despejado.
- Excepción DG permanente y limitada a Render Free: la comparación remota de `dist/.vite/public-modules.json` y `dist/.vite/visual-boundary.json` se registra como advertencia no bloqueante cuando corresponda; se conserva el sellado local y el resto de verificaciones. No se acredita equivalencia remota no observada.
- El cierre es administrativo y operativo (`TECHNICAL_CERTIFICATION=FALSE`), no una certificación universal, ni autorización productiva. Las puertas de Apply/Rollback y de aprobación específica de cada release siguen vigentes. Producción, piloto y Zero Downtime conservan sus propios alcances.

**Avance de aceptación funcional:** confirmación temprana de correo: consulta controlada reportada OK, buzón no probado (`VERIFIED_MAILBOX=NOT_TESTED)); no repetir ni atribuir entrega real. Multipunto: checklist sintético operado y ventana temporal cerrada; la emisión PDF no quedó acreditada. Se detectó un defecto visual de colores por especificidad CSS y se publicó el [delta frontend 62f1097bd48f049e7cda40a1e481d0de141f2fbf](https://github.com/Danielsanchezdesarrolador/bytetorque-review/commit/62f1097bd48f049e7cda40a1e481d0de141f2fbf), con árbol de producto `8859ec1e687b612204ff9162a98462572d66e725`. La compilación local fue reportada PASS; el despliegue no se ejecutó por `VISUAL_DELTA_CURRENT_PROVIDER_OR_BUILD_EVIDENCE_REQUIRED` (deliveryEvidenceSHA256 ausente). El correctivo de continuidad de esa evidencia está encargado a Astra Alto; reutilizar la compilación acreditada y no repetir aceptaciones históricas. No confundir este fallo focalizado de VisualDelta con el bloqueo histórico del motor, ya resuelto.

**Prioridad de continuidad:** finalizar el delta visual exclusivamente Render (0 SQL / 0 Edge), aceptación visual y cierre del ciclo, hibernar Render LAB cuando termine la ventana autorizada; consolidar funciones existentes antes de la integración PWA Premium Android/iOS. No duplicar los encargos paralelos de correo, documentos o Zero Downtime. Costo incremental objetivo USD 0. Reutilizar Development Toolkit y los procedimientos acreditados, con un único ejecutor PS5.1 y sin reproducir instalaciones o pruebas previas.

Este corte prevalece sobre los estados anteriores que indicaban ciclo OPEN o bloqueo del motor. Los cortes anteriores se conservan como evidencia histórica.

## 14/12/2026 — BT-MOBILE-PREMIUM-PWA: cierre técnico residual WebKit

**CERRADO — PASS nativo Windows PowerShell 5.1 y WebKit 27.2/2388 en la cadena de correctivos focalizados.** Dirección General comunicó el recibo físico final. Candidato independiente de Review privado 099781c3d848c6ed3727e2158313008742ac973d, árbol 35923629e5dba30b3ec159cfad57dbd96aabb4ce. [Acta privada, pines, recibos y ejecutores acreditados](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/fea2670b29b09a0099fb45bda309da9182a664de/06-evidencias/BT-MOBILE-PREMIUM-PWA-IMPLEMENTATION-01/CIERRE-WEBKIT-20261214.md) · [Errores y soluciones](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/fea2670b29b09a0099fb45bda309da9182a664de/05-errores-y-soluciones/BT-PWA-PS51-WEBKIT-CONTINUIDAD-20261213.md).

- Padre: build público/privado acreditado en su SHA, acceso 12/12, representativas 37/38, documentos 13/16 (62/66). Correctivos posteriores cierran los cuatro pendientes: Expediente con puente SQL real, ZIP Full y Plus móvil y visor Inspección StrictMode. Agenda SQL 34/34 y WebKit 33/33; SELFREG QR PASS nativo en fixture autorizado e histórico cerrado. Resultados acumulados por candidato y alcance, no una ejecución integral del SHA final ni certificación alojada.
- Causas resueltas: foco de apertura capturado antes de await, puente local con origen correcto, espera SELFREG de permisos efectivos, y detección de WebKit Windows por platform Win32/Win64 además del UserAgent Macintosh. Última prueba de Inspección exige cero descargas involuntarias y cero clics; PASS sin relajar aserciones. Mantener evidencia de los FAIL históricos.
- **No reabrir este bloque, repetir casos aprobados, reinstalar ni solicitar otro encargo correctivo por estas incidencias.** Reutilizar DTK-ERR-056, DTK-ERR-062, DTK-CI-FALLBACK-01, DTK-PROCEDURE-REUSE-01 y DTK-EXECUTOR-REUSE-01; conservar los ejecutores originales sellados y las copias exactas del PC custodio. Revalidar únicamente deltas o dependencias técnicamente afectados.
- **PWA completa aún no aceptada ni instalada:** variantes visuales individuales pendientes (112 pendientes y 16 parciales en la matriz anterior), aceptación física Android/iPhone PWA y accesibilidad VoiceOver/TalkBack, teclado, áreas seguras, orientación y retorno desde segundo plano. Android nativo después de cerrar PWA. No inferir build final por el build histórico. Cualquier integración incremental futura requiere decisión DG y conciliación del estado técnico real del motor; el cierre operativo BT-DEPLOY-DELTA-01 del 14/12 con excepción técnica permanece independiente. INSTALL_AUTHORIZED=false; DEPLOYMENT_AUTHORIZED=false. LAB, piloto, producción y Zero Downtime conservan sus estados y puertas.

Este corte cierra completamente el bloque residual automatizado y prevalece sobre las instrucciones históricas PWA del 13/12; no equivale a aceptación integral del producto ni modifica el candidato o proveedores.

## 13/12/2026 — BT-MOBILE-PREMIUM-PWA: continuidad independiente (histórico, superado por cierre 14/12)

Estado: CANDIDATE_WITH_PENDING_QA. Diseño Corporate Premium A y candidato de presentación móvil en revisión privada, PWA Android/iOS primero; Android nativo después. No sustituye el estado ni las autorizaciones de LAB, BT-DEPLOY-DELTA-01, piloto o Zero Downtime.

- Candidato padre: recuperación exacta y perfil de builds público/privado acreditados por DG; WebKit nativo: acceso 12/12, pruebas representativas 37/38, documentos 13/16 (62/66 en conjunto, no cobertura universal). Conservar los recibos y no repetir los 62 PASS ni compilaciones por rutina. El resultado del padre no certifica automáticamente el delta.
- Correctivo focalizado publicado en Review privado: restauración de foco PDF 3/3, expediente representativo, Agenda 33/33, emisión QR SELFREG en fixture autorizado y TypeScript, PASS en Chromium según informe del responsable. Validación Windows PowerShell 5.1/WebKit del nuevo candidato pendiente. No confundir fixture sintético con aceptación física o funcionamiento alojado.
- Continuar únicamente con el ejecutor focalizado original, recuperación por bytes exactos, dependencias, runtime y originales sintéticos ya acreditados; preservar los casos previos y revalidar solo los afectados por el delta. No modificar permisos, lógica comercial, backend, infraestructura ni el motor incremental. No abrir nuevos encargos generales ni repetir auditorías.
- Pendientes tras el cierre técnico: variantes individuales de la matriz, aceptación visual y física Android/iPhone, accesibilidad VoiceOver/TalkBack; Android nativo posteriormente. INSTALL_AUTHORIZED=false; DEPLOYMENT_AUTHORIZED=false.

[Checkpoint privado de continuidad y recibos](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/0b5e103455f2dc9f6a5eaf0b8af5b246b528baff/06-evidencias/BT-MOBILE-PREMIUM-PWA-IMPLEMENTATION-01/CHECKPOINT-20261213.md) · [Errores, soluciones y procedimientos reutilizables](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/0b5e103455f2dc9f6a5eaf0b8af5b246b528baff/05-errores-y-soluciones/BT-PWA-PS51-WEBKIT-CONTINUIDAD-20261213.md). DTK-ERR-056, DTK-ERR-062, DTK-CI-FALLBACK-01, DTK-PROCEDURE-REUSE-01 y DTK-EXECUTOR-REUSE-01 obligatorios; conservar evidencia FAIL histórica. Documentación únicamente, sin integración del candidato ni escrituras en proveedores.

## 08/12/2026 — LAB-C: backend instalado, continuidad vigente

Este corte actualiza exclusivamente el estado del laboratorio; las ventanas de piloto y Zero Downtime conservan sus puertas y autorizaciones independientes. [Checkpoint técnico y originales inmutables](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/c3013b9041fcc168ff2b04d417193ff9bc60c83f/06-evidencias/BT-STAGING-LAB-01-LAB-C-COMPLETION-01/CHECKPOINT.md).

| Componente | Estado acreditado |
|---|---|
| Fundación 01–04 y RemainingDB | COMMIT físico reportado |
| Storage | 4/4 privados; readback PASS |
| Empaquetado y CLI | PASS físico Windows PS5.1; CLI 2.122.1 |
| Edge | 19/19 ACTIVE versión 1; JWT 19/19 según mapa, consulta directa |
| Siembra sintética | Auth 2/2 confirmados y talleres 2/2, consulta directa |
| Render/Cloudflare privado | Pendiente, encargo de preparación comunicado |
| VerifyHosted, ISO-01–08 y cierre/hibernación | Pendientes |

Recibo SyntheticResume reportado SHA-256 `1a71d421ba5625bd69fd607199950ef5a09c8229bea27504f85c6fe74d14ef26`; no se leyó ni recalculó el archivo local. DPAPI CurrentUser operativa en la siembra, reutilización posterior pendiente. Candidato `b927275fd3659e382e1c9b92c72b94f9a71f9089` / árbol `ec8e95d9a355348339a0b98c8a96e8a7b5c44834`. Backend instalado no equivale a LAB_INSTALLED, LAB_HOSTED_VALIDATED o LAB_ACTIVATION_READY; esos indicadores integrales siguen false.

Errores y soluciones: ACL heredada (DTK-ERR-103), PATH/CA/credencial (ERR-077/104), Node /tmp Windows (helper acreditado ERR-102), arrays REST PS5.1 (Storage readback), token restringido sobrescribiendo CLI (ERR-109), entrada vacía de credencial sintética (ERR-110, generación automática y DPAPI). No pegar registros de errores como comandos ni interrumpir por ausencia de salida de despliegue sin conciliar inventario. No repetir SQL, Storage, paquetes, Edge, seed o pruebas ya acreditadas.

Regla permanente DG: antes de diseñar o ejecutar toda instalación, migración o despliegue consultar [Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit), recuperar original aprobado y reutilizarlo literalmente mediante un único .ps1 ejecutado con -NoProfile -ExecutionPolicy Bypass -File en Windows PowerShell 5.1. Sin wrappers, contratos ni pasos intermedios inventados. Conservar hashes, alcance y evidencia, no guardar credenciales en Git. No reejecutar etapas comprometidas. Mantener Auto-Deploy OFF, productores cerrados y producción intacta. Siguiente puerta: Render/Cloudflare exclusivo LAB y validación integral; no concede autorización de despliegue productivo.

## 07/12/2026 — DIRECTRIZ VIGENTE DE DIRECCIÓN GENERAL · CONTINUIDAD MULTIAGENTE Y CANDIDATO MAESTRO

Este corte operativo prevalece sobre instrucciones históricas incompatibles de estado, prioridad y asignación de agentes. No sustituye BT-GOVERNANCE-AUTHORITY-01 ni concede nuevas autorizaciones de escritura, instalación, despliegue, activación, compras o eliminación. Consultar primero [ESTADO_PROYECTO.md](ESTADO_PROYECTO.md) y [roadmap.md](roadmap.md); la evidencia exacta de cada capacidad se conserva en Review privado y Development Toolkit. Mantener historial de este archivo como referencia, no ejecutar órdenes antiguas fuera de su alcance.

### Regla de desarrollo proporcional

- Antes de encargar o escribir código, localizar la capacidad existente, verificar el contrato y recuperar evidencia vigente. Reutilizar lo que funciona; conectar lo que falta; corregir defectos demostrados; desarrollar únicamente brechas reales. No inventar trabajo, crear arquitectura paralela, subdividir artificialmente entregas ni reabrir auditorías acreditadas.
- Aplicar DTK-PROCEDURE-REUSE-01 y DTK-EXECUTOR-REUSE-01: recuperar original exacto, comando, versión, huella y alcance PASS. Usar delta mínimo cuando exista incompatibilidad demostrada. No sustituir silenciosamente herramientas, versiones, SLO, contratos, guardas o permisos. Si hay conflicto con integridad, seguridad, licencia o costo, aplicar BT-GOV-03.
- Maximizar preparación offline y código útil antes de la ventana física; reservar PC custodio para las pruebas nativas, custodia, instalación y aceptación que realmente lo requieran. El 07/12/2026 se cerró la jornada de Codex por cuota; ningún encargo nuevo ni repetición de desarrollo ya entregado. Reanudar solo por instrucción posterior de DG o defecto concreto.
- Mantener responsabilidades por chat: Dirección Técnica General coordina LAB-C y consolidación; chat exclusivo ZD conserva su ventana/criterios; chat exclusivo Piloto conserva su preflight, custodia e instalación. Codex 01 entregó ZD y Agenda; Codex 02 Piloto y consolidación; Codex 03 Configuración, Cierre y Perfil. No alterar expedientes, ramas ni candidatos ajenos. Todo handoff debe fijar rama, padre, candidato, árbol, expediente, manifiesto, alcance, pendientes y siguiente paso. Recuperar workspace y evidencia antes de repetir tras interrupción de cuota.

### Pines y fuentes de continuidad

- Candidato maestro congelado `a9ae5aecd99c13e5be8e0bc3e48b907522ae6c32`, árbol `9d4c0aac497f89496d20e80d7bbdc9a1df31c66d`, base `abf37a3f565a98616cbf55c8c6f9ca48ec84cf23`, padre `b253f0480e577d4c552404b6627f644dcc5bdd0a`. [BT-RELEASE-CONSOLIDATION-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/4266aa925bdc0adc64f12fb022d3aaacf5fdb9e6/BT-RELEASE-CONSOLIDATION-01) · [PLAN.md](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/4266aa925bdc0adc64f12fb022d3aaacf5fdb9e6/BT-RELEASE-CONSOLIDATION-01/PLAN.md).
- Manifiesto SHA-256 `eccbc0e17aef39f27d2d714ede1156ce17090403bfb94d963ba13e8ebdcb08e4`; blob Git `35ebdab362889dfdd5c98ae7a04f7bd51f5b39e3`; wrapper `RELEASE_CONSOLIDATION_PS51.ps1` SHA-256 `a0d718c0e63928733aac959f1f7e3d43223e5c5f97df1f3900f5ab1cbbfbfd75`. Ocho commits trazables; reconstruir con DTK-ERR-056 y verificar cada árbol/objeto, no aplicar de nuevo los deltas del linaje Configuración → Cierre → Cierre integrado → Perfil. Agenda se incorporó una vez, seguida por la guarda cruzada Agenda/Cierre. Las fuentes originales permanecen inmutables.
- Los cambios documentales posteriores a la base oficial no modifican el candidato maestro ni el release servido. Antes de toda ventana, BT-GOV-01: leer HEAD y árbol actuales, reconciliar solo divergencias efectivas y distinguir main, candidato, padre inmediato, versión LIVE y reversión. Último corte productivo focalizado del chat Piloto (07/12) acreditó Render LIVE `fe37a734ed5001faafbb07ba3ad215209dbd0bf6` / `dep-dcat2g8u01pc73ec04h0`, reversión `dep-dcaorfojo6nc73c5c7jg`; no utilizar el pin histórico del 06/12 como si fuera actual. Reconsultar al autorizar la ventana.
- `INSTALL_READY=false`, `PRODUCTION_READY=false`; WebKit `PENDING_PHYSICAL`, Edge integrado `BLOCKED_ENVIRONMENT`, Windows `PREPARED_PS51`. No declarar PASS por parseo en PowerShell Core/Linux, adaptadores simulados, Chromium sustituto, hash reportado sin cotejo o herencia de prueba incompatible. Distinguir reporte Codex de verificación independiente. Inventario maestro 60 archivos (59 entradas + manifiesto) contrastado; no se reejecutaron todas las pruebas ni recalcularon todas las huellas por Dirección Técnica.

### Guardas obligatorias por capacidad

- **LAB-C:** fundación 4/4 instalada `FOUNDATION_ONLY_POSTCATALOG_PASS`; no repetir. RemainingDB original revirtió por ACL documental; usar [ACL FIX fijado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/b710f75b8b24e5fc84ecb968d4a1890a58e0b750/BT-STAGING-LAB-01-LAB-C-COMPLETION-01), DTK-ERR-103/104. No alterar defaults globales ni relajar ACL; conciliar catálogo ante acuse incierto antes de repetir SQL. Después EdgeAndStorage y VerifyHosted, aislamiento ISO, cierre/hibernación BT-GOV-02. No usar wrapper maestro contra LAB-C. Lab y producción con destinos, cuentas, secretos, Storage y datos independientes; no tráfico artificial ni correo real.
- **Piloto:** respetar `BT-PILOT-OPERATIONAL-FIX-01-FINAL` y preflight `PASS_SCOPED`. Verificación temprana de buzón con token del cliente; revisión administrativa no equivale a titularidad. Mantener tres acciones de envío individual, no selector múltiple. Dirección editada antes de barrera exige nueva prueba; después de barrera destinatario/débito congelados; unknown no se reenvía automáticamente. Multipunto nuevas emisiones 1 A4, 34 componentes, originales históricos intactos. WebKit archivo 5/5 y correo 2/2 acreditado por pasos CI, no repetir por fallo de cuota de artefactos. Custodia, paquetes de reversión, coexistencia y drenaje efectivo pendientes; observaciones de colas vacías no son freeze.
- **ZD:** A–C PASS histórico, D FAIL_STOPPED_BASELINE (1169.890244 ms frente a 1000 ms); no rebajar SLO ni declarar ensayo alojado PASS por Chromium local. Conservar N/N-1, sesión/borrador, cero recargas forzadas y rollback compatible. Recibo Drain ligado a candidato y padre exactos; no transferir recibos entre árbol aislado y consolidado. Ventana propia tras cierre LAB-C.
- **Configuración:** conservar nueve categorías R2 Premium, 16 diseños aprobados, permisos y fuentes existentes; Mi taller y Creador separados. No simular acciones que carecen de contrato. WebKit físico pendiente; las capacidades de Perfil y Cierre se incorporaron como hijos, no reaplicar sus padres.
- **Cierre:** distinguir cuenta, membresía y taller; actor real, reautenticación/MFA, titularidad y recibo idempotente. Cierre personal revoca sesiones y refresh; no reactivar en rollback. Exportación 30 días por defecto fijada al cierre; nueve clases exclusivamente dry-run. No purgar, anonimizar irreversiblemente ni eliminar identidad referencial, originales o copias sin autorización y regla específica. GoTrue/PostgREST/Storage reales PASS por componentes no equivale a Edge completo. Cierre espera envíos pendientes/inciertos y reservas activas aun sin OT; guarda contra escrituras tardías.
- **Perfil:** una identidad public.profiles, permisos de columna acotados, avatar privado, teléfono opcional no verificado y preferencias reales. Sin cambios de autoridad ni SELFREG. Mantener `VITE_BT_PERSONAL_PROFILE_ENABLED`, `BT_PERSONAL_PROFILE_ENABLED`, `email_guard_enabled` OFF según procedimiento hasta acreditar integración. No abrir cambio de correo sin verificar GoTrue real, doble confirmación y ausencia de avisos previos al rechazo de solicitud directa no autorizada. Reutilizar LAB-B exacto y `VERIFICAR_PERFIL_PS51.ps1`; el modo `ProfileSql` del wrapper no acredita la cadena integrada.
- **Agenda:** preservar Agenda 01 byte por byte; aplicar solo SQL aditivo V2 y guarda de enlace después de sus dependencias. Reserva sin cotización no es aprobación ni recepción física. Mecánico solo lee asignaciones autorizadas con proyección mínima; citas simultáneas legítimas conservadas. Drenaje/cierre debe contar reservas sin OT; recuperación operativa de Agenda pendiente pese a restore sintético PASS. Intenciones de comunicaciones sin despachador ni consumo, no crear Cron paralelo ni activar correo. Rollback preserva historial y concilia reservas no visibles en Agenda 01.

### Secuencia y autoridad de instalación

1. Reanudar LAB-C en PC custodio con procedimiento propio, guardas de destino, CA TLS y credenciales protegidas. Reutilizar pruebas acreditadas y cerrar/hibernar ventana sin afectar producción.
2. Reconstruir candidato maestro en checkout limpio aislado, verificar manifiesto y pines antes de ejecutar. `Verify`, `WebKit`, `EdgeLocal`, `AgendaLocal`, `ProfileSql` son acciones del wrapper; usar solo las pruebas pendientes/afectadas y el ejecutor específico de Perfil para GoTrue. No afirmar que el wrapper instala entornos alojados. `CatalogReadOnly` requiere autorización JSON específica con huella, proyecto y host fijados, TLS verify-full y transacción read-only.
3. Contrastar recuperación, catálogo, ACL/RLS y versiones efectivas antes de SQL/Edge/frontend. Seguir PLAN.md: fundaciones si faltan, Piloto 01/02, Agenda 02, Cierre 01/02/03, guarda Agenda/Cierre, Perfil; Edge y frontend compatibles con nuevos gates OFF. No repetir migraciones ni instalar todos los componentes por mera consolidación; conservar ventanas independientes y reversión por capacidad. Ante acuse incierto, conciliar primero. No alterar históricos, originales, ledger ni reabrir accesos cerrados durante reversión.
4. Priorizar correcciones del piloto, ZD con su propia ventana y SLO, y otras capacidades según puertas efectivas. No autorizar instalación, activación ni producción por esta anotación. Aceptación real de Ignacio e iPhone físico mantienen seguimiento propio. Auto-Deploy OFF; objetivo USD 0 incremental, verificar cupos/retención, no contratar servicios ni activar comunicaciones reales por conveniencia.
5. Tras LAB-C, LOG-AUDIT-01 read-only sin competir con ZD; luego coordinar Security Center, antiabuso, DevOps, privacidad avanzada, comunicaciones, Android Premium, Flow y R3 según roadmap y autorización. No convertir pendientes en nuevos trabajos artificiales.

## BT-GOV-01, BT-GOV-02 y BT-GOV-03 — Gobernanza operativa de Lab

- **BT-GOV-01.** Antes de cada ventana, fijar el SHA y árbol de main vigentes, y contrastarlos con los del candidato. Las integraciones visuales y de navegación actualizan la referencia de la próxima prueba. Conservar candidato y evidencia inmutables. Reconciliar divergencias y validar solo el delta afectado. Este control no activa Auto-Deploy.
- **BT-GOV-02.** Al concluir cada prueba alojada, cerrar ingreso y productores de Lab, drenar operaciones pendientes y conservar evidencias y recuperación. Pausar o suspender exclusivamente Render Lab y Supabase Lab si su mecanismo y dependencias lo permiten. Confirmar el cierre efectivo mediante recibo. Sin borrados, tráfico de mantenimiento ni cambios productivos.
- **BT-GOV-03.** Cuando un requisito entre en conflicto con la integridad, seguridad, RLS, cuotas o licencias, registrar requisito, evidencia, impacto y alternativas. Obtener decisión expresa de Dirección General antes de sustituir, reducir u omitir funcionalidad.

Plan Free y USD 0 incremental. Producción y BIOMOTORS conservan prioridad. Aplicar validación proporcional al impacto y preservar el cierre de la auditoría DevOps hasta después de LAB-C.

## BT-RESOURCE-EFFICIENCY-01 — Política permanente de BT-DEVOPS-01

Decisión de Dirección General, 07/12/2026. Codex 01 debe medir cuotas, consumo y costo marginal antes de proponer optimizaciones. Distinguir métricas por entorno, cuenta, período, unidad, fuente y versión. Atribuir excesos solo con evidencia causal y registrar límites de retención y cobertura. Conservar capacidad de planes gratuitos, seguridad, disponibilidad, integridad y experiencia de usuario.

Preservar RLS, ACL, MFA, autenticación, originales y trazabilidad contractual. Una sustitución de registros críticos del proveedor exige análisis de cobertura previo. Mantener Auto-Deploy OFF. Evitar cargas artificiales y envíos reales de QA. Candidatos de optimización separados, validados en Lab y autorizados expresamente por Dirección General.

La auditoría de solo lectura BT-DEVOPS-01-LOG-AUDIT-01 comienza tras el cierre acreditado de LAB-C, sin interferir con LAB-C y respetando la prioridad de Zero Downtime.

## 06/12/2026 — BT-PILOT-PHASE2-TRANSITION-01 — RESOLUCIÓN VIGENTE DE DIRECCIÓN GENERAL

**FASE 1: DESARROLLO DE LA PRIMERA ENTREGA DEL PILOTO FINALIZADO. FASE 2: EVOLUCIÓN Y CONTINUIDAD OPERATIVA INICIADA.** El fundador da por terminado el desarrollo del piloto y asume personalmente la incorporación de Ignacio/BIOMOTORS. La entrega, aceptación real del cliente y prueba física iPhone siguen como seguimiento operativo; no se declaran realizadas sin evidencia. No bloquear por ellas la preparación del laboratorio. El piloto continúa disponible en producción.

- Versión estable LIVE: `fdd5d7a2fa9b18085b60b10427b7cc327162f736` / Render `dep-dcaorfojo6nc73c5c7jg`; reversión `dep-dcankjivcj2c73aj2g20`. Auto-Deploy OFF. No confundir HEAD documental con pin LIVE. Evidencias y límites: [BT-PILOT-FINAL-CLOSE-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/b7cdc17615cc65a743b9f159e9cacdd74635843f/BT-PILOT-FINAL-CLOSE-01/CHECKPOINT.md).
- Prioridad inmediata: **BT-STAGING-LAB-01 + BT-LAB-SECURITY-01, LAB-A01**. Dirección General confirma envío del encargo a Codex 01: inventario de lectura, arquitectura aislada, costos mínimos, dependencias y plan ejecutable. Preparación autorizada; instalaciones, compras, DNS, recursos, cambios alojados y despliegues no autorizados por este mandato.
- Regla de Fase 2: producción estable para Ignacio mientras se trabaja en candidatos separados; datos sintéticos, cuentas y secretos independientes, impedir acceso/escrituras cruzadas, no usar talleres productivos como laboratorio. No desplegar candidatos directamente a producción. Aceptación en laboratorio y promoción exacta controlada con autorización y preflight/postflight según riesgo. Mantener seguridad, recuperación, RLS, ACL, WAF, idempotencia y originales históricos. Incidencias reales de producción se atienden con procedimiento focalizado sin reabrir Fase 1.
- Orden de roadmap: laboratorio y seguridad → reanudar Zero Downtime → coordinar DevOps, antiabuso y Security Center, automatización de privacidad → Flow y preparación/aceptación comercial → apertura general. APK Android Premium, R3, Agenda y backlog UX conservan alcance diferido; secuencia concreta de mejoras según evidencia y decisiones del fundador. No activar ni contratar automáticamente.
- Mantener Supabase Free, Auto-Deploy OFF, main como rama vigente y Review privado para candidatos; reutilizar DTK y pruebas acreditadas. No repetir auditorías históricas ni reducir controles. La preparación LAB-A01 puede avanzar mientras el fundador realiza la entrega, en sustitución exclusiva del requisito de esperar aceptación del cliente para iniciar ese diagnóstico. Las instalaciones posteriores requieren autorización específica. Esta resolución prevalece sobre los estados históricos incompatibles de prioridad, no altera contratos, estatutos societarios ni situación tributaria.

[Resolución y criterios de transición](docs/checkpoints/CHECKPOINT_BT_PILOT_PHASE2_TRANSITION_20261206.md).

## 02/12/2026 — BT-CORPORATE-LEGAL-01 — constitución y coordinación legal

ByteTorque SpA constituida el 02/12/2026, según comunicación de Dirección Corporativa. CORPORATE-01 COMPLETADA con pendientes documentales; CORPORATE-02 PREPARACIÓN (inicio de actividades diferido solo mientras legalmente procedente); CORPORATE-03/04 PENDIENTES; CORPORATE-05 Protección de datos ACTIVO Y PRIORITARIO; CORPORATE-06/07 PENDIENTES. [Checkpoint corporativo](docs/checkpoints/CHECKPOINT_BT_CORPORATE_LEGAL_20261202.md). Continuar BT-WORKSHOP-PRIVACY-01 y SELFREG sin incorporar datos reales en código. Antes de autorregistro real, aprobación corporativa de privacidad y documentación contractual; revisar efectos tributarios del piloto y operaciones relevantes, comercialización, cobros y Flow. Implementación no equivale a aprobación legal. Mantener SELFREG/QA/correo OFF, WAF vigente, Auto-Deploy OFF. ACTIVATION_READY=false. Custodia privada de originales; no publicar datos personales ni certificados. Resolución documental, no autorización de producción.

## 02/12/2026 — BT-CLIENT-SELFREG-FINAL-CONTRAST-01 — INSTALLED_CLOSED_VERIFIED

Instalación 5/5 cerrada, contraste Data API post-SQL (esquema privado excluido y exposición automática OFF, capturas titular), frontend/correo OFF (titular), negativos HTTP/RPC 4/4 PASS con sonda PS5.1 validada y conciliación SQL directa posterior de nueve tablas vacías. [Checkpoint consolidado](docs/checkpoints/CHECKPOINT_BT_CLIENT_SELFREG_CLOSED_INSTALL_20261202.md). ACTIVATION_READY=false; no activar sin rotación coordinada de clave perimetral, aviso versionado aprobado, alcance BIOMOTORS, decisión WAF y riesgos residuales documentados y autorización separada. No repetir instalaciones ni suites PASS. Pin LIVE 5d8675e4deafdc50942511d1fdb04922a4aafa0c, Auto-Deploy OFF; HEAD documental no requiere redespliegue. QA/correo OFF.

## 02/12/2026 — BT-EXECUTOR-REUSE-01 (regla permanente aprobada)

Conservar original exacto bajo custodia autorizada, ejecutor parametrizado validado y ficha técnica trazable. Referencia sanitizada no equivale a ejecutor; no transferir PASS sin pruebas. Aplicar de forma progresiva, sin repetir suites. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_EXECUTOR_REUSE_20261202.md) · AGENTS.md. Actualización documental: conservar pin del frontend LIVE 5d8675e4deafdc50942511d1fdb04922a4aafa0c; no desplegar por esta regla. SELFREG sigue cerrado.

## 30/11/2026 — BT-ANTIABUSE-01 / BT-SECURITY-CENTER-01 — APROBADO PARA ROADMAP POST-PILOTO

Decisión del titular: conservar los hallazgos de BT-ANTIABUSE-RESEARCH-01 y crear ByteTorque Security Center, módulo privado del Creador. Seguridad comercial focalizada y avanzada se implementará **después de la entrega y aceptación del piloto Ignacio/BIOMOTORS**, antes de apertura comercial amplia. No es autorización de implementar, instalar, contratar ni desplegar ahora. Se conserva BT-PILOT-PRIORITY-01: registro autónomo, correo/documentos, móvil y QA primero. Antes de habilitar cada capacidad del piloto, mantener sus controles esenciales y resolver solo riesgos concretos de la superficie nueva. Registro general de talleres/trial/pagos sin apertura masiva hasta sus propias puertas; no confundir confianza en Ignacio con ausencia de terceros en formularios públicos.

Post-piloto: BT-STAGING-LAB-01 + BT-LAB-SECURITY-01 → reanudar BT-ZERO-DOWNTIME-01 → BT-ANTIABUSE-01 y BT-SECURITY-CENTER-01 coordinados con BT-DEVOPS-01 → BT-PAYMENTS-FLOW-01 y aceptación comercial → apertura general. R3 y Agenda permanecen planificados/diferidos; no duplicar controles ni alterar sus alcances. Se propone secuencia por dependencias, no fechas ni activaciones automáticas. [Plan](docs/architecture/BT_ANTIABUSE_01/PLAN.md) · [Checkpoint](docs/checkpoints/CHECKPOINT_BT_ANTIABUSE_ROADMAP_20261130.md).

Preservar RLS, Auth, ACL, cuotas transaccionales, idempotencia, originales, recuperación y procedimientos acreditados; separar derechos comerciales de protección técnica. Cupos de referencia del contrato posterior 0/2/4, no 0/4/8 histórico; Básico personal no concede automáticamente alta de taller. Conciliar autoridad efectiva antes de comercializar. Full sin límite comercial no implica recursos infinitos; no introducir límites arbitrarios ni cambiar precios por esta decisión. Verificación progresiva de identidad, una promoción por entidad elegible, señales de riesgo no concluyentes, intervención proporcional y apelación, protección de correo, pagos verificados, límites técnicos por operación/taller/global, observabilidad y privilegios mínimos. Seguridad no depende del plan. No almacenar cédulas ni biometría por defecto; revisión jurídica chilena pendiente antes de abrir comercialmente. Investigación y cifras de proveedores son propuestas por verificar, no evidencia de producción.

## 30/11/2026 — BT-PILOT-PRIORITY-01 / DECISIÓN VIGENTE DEL TITULAR

**Prioridad: entrega y aceptación del piloto Ignacio/BIOMOTORS.** Por decisión expresa del titular, BT-ZERO-DOWNTIME-01 queda SUSPENDIDO, NO CANCELADO, y deja de ser requisito previo del piloto. BT-STAGING-LAB-01 y BT-LAB-SECURITY-01 se ejecutarán después de la entrega y aceptación. Esta orden sustituye toda prioridad anterior que exija cerrar ZD o configurar staging antes del piloto; no modifica los criterios técnicos originales de ZD ni convierte resultados inconclusos en PASS.

Orden operativo vigente: confirmar cierre/estado Corporate y lock propio sin reabrir suites → revisión independiente, integración autorizada y QA del registro autónomo clientes/vehículos → correo transaccional Resend y envío de informes/documentos al cliente → BT-MOBILE-02A–D (Android nativo y PWA iPhone, QA física) → recorrido integral, puerta de seguridad y continuidad mediante mantenimiento controlado → entrega y aceptación del piloto Ignacio. Agenda y R3 quedan diferidas salvo decisión expresa; no ampliar alcance del piloto por conveniencia. Post-piloto: BT-STAGING-LAB-01/BT-LAB-SECURITY-01 → reanudar ZD-D-EDGE-PREFLIGHT-01 y validación contractual Edge → coordinar BT-DEVOPS-01 avanzado y R3, sin duplicar trabajos. Cada integración, instalación, activación y despliegue requiere autorización específica.

Avance paralelo del 30/11: BT-CLIENT-SELFREG-PREP-02 (13 Node y 40 grupos SQL sintéticos, 11 tablas readback); BT-EMAIL-PREP-02 (6 Node, 7 grupos PostgreSQL, 8 muestras visuales; proveedor simulado); BT-MOBILE-02A-PREP (10 grupos Chromium, 12 capturas; prototipo); BT-MOBILE-02B-PREP (typecheck, export Android, 9 controles PostgreSQL, 6 capturas RN Web reportados). Son entregas privadas en revisión, no integración oficial ni aceptación alojada/física. Reusar sus evidencias y revisar deltas contra la base vigente. La dependencia de cerrar ZD queda retirada únicamente como orden de trabajo; preservar seguridad, recuperación incremental, Auth/RLS, idempotencia, cuotas, integridad documental y verificaciones afectadas.

ZD conserva todos los candidatos, resultados negativos y recibos. DIAG-04: Main 813,121 ms, Worker 302,526 ms, comparación causal inconclusa; Node no acredita Deno Edge. Worker contractual preparado sin ejecución; preflight Edge preparado sin carga. ByteTorque Lab ya existe como proyecto independiente Free con tablas públicas, funciones y migraciones vacías al último readback; no configurarlo, cargar datos, desplegar ni copiar secretos hasta la autorización post-piloto. No prometer cero interrupciones. Mantener GATE4, ACL, freeze/drenaje cuando corresponda, recuperación y ventanas de mantenimiento acreditadas; SEC07 cerrado, no repetir. Auto-Deploy OFF por regla, main única rama, no force push. INSTALL_READY=false para ZD y las nuevas entregas; la puerta de piloto se evalúa separadamente con autorización y evidencia vigente.

[Checkpoint vigente](docs/checkpoints/CHECKPOINT_BT_PILOT_PRIORITY_20261130.md). Las anotaciones inmediatamente inferiores conservan la planificación histórica y no son órdenes vigentes.

## 30/11/2026 — BT-STAGING-LAB-01 / LABORATORIO PERMANENTE POST-PILOTO (NO INICIADO)

Decisión del titular: una vez entregado y aceptado el piloto real Ignacio/BIOMOTORS, crear un entorno permanente de desarrollo, demostración y aceptación funcional/visual, separado de producción. El titular debe poder usar la versión candidata completa (por ejemplo, cargar logo sintético, comprobar encabezados y generar PDFs reales de prueba) y aprobarla expresamente antes de promover sus artefactos exactos a producción. No usar talleres de prueba dentro de la base productiva como sustituto de staging aislado. Mantener Ignacio trabajando en la versión estable.

Orden vigente: cerrar Corporate Premium → BT-ZERO-DOWNTIME-01 (base compatible y ensayos aislados mínimos pre-piloto, no laboratorio permanente) → registro autónomo → correo Resend → BT-MOBILE-02A–D → puerta de continuidad → entrega/aceptación piloto Ignacio → **BT-STAGING-LAB-01** → R3 Premium; coordinar BT-DEVOPS-01 avanzado post-piloto con este laboratorio y reutilizar componentes sin duplicar trabajos. El laboratorio permanente es el primer bloque tras la entrega y aceptación del piloto; no condiciona la entrega a su construcción anticipada. [Plan técnico](docs/architecture/BT_STAGING_LAB_01/PLAN.md).

No ejecutar ahora, no contratar servicios ni copiar datos/secretos de producción, no cambiar ramas, Auto-Deploy, locks, barreras, paquetes ni instalación Corporate en curso. La aprobación en staging no autoriza por sí sola despliegue productivo ni elimina freeze/drenaje cuando corresponda. Las referencias de instalación Corporate conservan sus hashes originales.

## 30/11/2026 — BT-ZERO-DOWNTIME-01 / PLANIFICADO POR EL TITULAR (NO INICIADO)

Objetivo: evolucionar hacia actualizaciones compatibles sin interrupción evitable del servicio, antes del piloto real con talleres. Decisión del titular: incorporar este bloque cuando Dirección Técnica determine el momento adecuado. Orden operativo vigente: finalizar instalación, activación y aceptación Corporate Premium (BT-WORKSHOP-BRANDING-03) con su procedimiento acreditado y liberar su lock propio; a continuación BT-ZERO-DOWNTIME-01 (diseño y base mínima validada); luego registro autónomo clientes/vehículos → correo transaccional Resend → BT-MOBILE-02A–D → puerta de continuidad pre-piloto → piloto Ignacio/BIOMOTORS → R3 Premium. BT-DEVOPS-01 avanzado permanece post-piloto; no duplicar sus trabajos. Esta prioridad prevalece sobre las anotaciones históricas contradictorias de orden, sin reabrir bloques cerrados.

Plan y criterios de aceptación: [BT-ZERO-DOWNTIME-01](docs/architecture/BT_ZERO_DOWNTIME_01/PLAN.md). Mantener freeze, ACL, drenaje, GATE4 y recuperación como mecanismos acreditados de emergencia y mantenimiento excepcional. No confundir coexistencia de versiones con garantía universal de disponibilidad. No iniciar implementación ni contratar infraestructura por esta anotación; exigir orden específica tras cierre Corporate. Sin cambios en producto, SQL, Edge, Render, flags, secretos, respaldo, SEC07 ni lock. Base de instalación Corporate sigue fijada al candidato de código 6cd66eab742cb6c023fe557d28a78360ee2aec2e y sus paquetes verificados; esta anotación documental no sustituye sus pins ni autoriza una nueva instalación.

## 30/11/2026 — BT-WORKSHOP-BRANDING-03-CI-FIX-01 / CANDIDATO PRIVADO

Base oficial1efb382c4e80274aa121c480d0e6cb66c5997bab. F01 corregido solo en el fixture HTTP: preview RPC explícita y escenarioOFF=null, sin reserva permisiva.10pruebas de cotización PASS con marcas de agua/autorización/denegación intactas. F02 RI-05 usa ventana civil futura calculada por PostgreSQL; conserva clon original de único reloj, expiración real,locks/cuota/crédito/DST.6casos temporales PASS y guardas de alcanceCI intactas; no suites históricas repetidas. F03workflowWebKit manual incorporado como candidato desde WEBKIT_PREPARADO, verificador exacto y2388obligatorio; no ejecutado, BLOCKED_ENVIRONMENT local. Producto/Corporate/SQL/hashes/recuperación sin cambios. F04regla literal y ANTIPATRONES obligatorios abajo. Solo entrega privada DTK-ERR-056; sin push oficial, producción, despliegues, respaldos ni SEC07. [Informe](docs/architecture/BT_WORKSHOP_BRANDING_03_CI_FIX_01/INFORME.md).

## Regla permanente — BT-PROCEDURE-REUSE-01 / DTK-PROCEDURE-REUSE-01

**Cada procedimiento exitoso se reutilizará no se ocupará probando otro, si uno sirve se ocupará nuevamente.**

Consultar esta sección y ANTIPATRONES (NO USAR) **antes de ejecutar cualquier procedimiento**. Localizar el original, su versión/hash, entorno y evidencia PASS en este repositorio, checkpoints y Development Toolkit. Si sigue siendo compatible, reutilizarlo; cambiar solo los parámetros y el delta necesario demostrado. Una incompatibilidad requiere diagnóstico, justificación y validación focalizada; la documentación no autoriza producción. Si falta el original, recuperarlo o declarar bloqueo. No reconstruir por intuición ni cambiar de método por comodidad.

## ANTIPATRONES (NO USAR)

Fuente: [Development Toolkit, commit7465bc9](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/7465bc9fd50fae9cd68fee80ff5c4264f9f6a40f/AGENTS.md). Contextos y excepciones importan: estas prohibiciones no se extienden a usos ajenos a los fallos acreditados.

| Contexto / síntoma | Método fallido: NO USAR | Alternativa acreditada | Evidencia / excepción |
| --- | --- | --- | --- |
| Transferencia con identidad criptográfica; HASH_MISMATCH | git archive/tar, redirección textual o conversión de bytes para extraer el candidato | Extracción binaria git cat-file; flujo de bytes (PowerShell: StandardOutput.BaseStream.CopyTo), diff binario, índice aislado, blobs y SHA-256 | DTK-ERR-056;588/588 reportados por Toolkit. Entregas Branding03 previas verificadas por blobs remotos; reutilizar el mismo método. |
| Cancelación/fallo de push de un árbol ya verificado | Descargar o reconstruir otra vez por la cancelación | Reutilizar checkout y árbol exactos, verificar HEAD y prerrequisitos aplicables; push normal al destino autorizado | DTK-ERR-056. No force push ni cambios de repositorio por conveniencia. |
| Archivo CRLF o bytes distintos de un pin | Cambiar el pin para aceptar el archivo | Conservar el fallo; normalizar solo si reproduce exactamente el SHA aprobado y se demuestra equivalencia | DTK-ERR-071; ninguna aceptación de bytes distintos. |
| Sustitución Windows con ACL heredadas incompatibles | Staging en otro padre | Temporal junto al destino, CopyNew, ApplyAcl, comprobación hash/ACL y File.Replace acreditados | DTK-ERR-072; no ejecutar instalación/recuperación para documentarlo. |
| Sonda HTTP sencilla; Auth200 no acredita barrera | ZIP/lanzador integral nuevo o asumir permiso de negocio por Auth200 | Sonda PowerShell5.1 HttpClient ya validada, rutas/guardas/drenaje pertinentes | DTK-ERR-063; mantener TLS y autorización, sin login/logout improvisados. |
| CI privada bloqueada antes del runner por infraestructura | Reintentos ciegos o publicar código privado | DTK-CI-FALLBACK-01, runner autorizado o CI pública aislada solo con material público/sintético y autorización | No sustituir WebKit por Chromium ni declarar PASS sin ejecución. |
| F01: simulador devuelve403 para borrador | Respuesta de reserva genérica para RPC desconocida o retirar validación productiva | RPC explícitas; bt_corporate_quote_preview valida taller/cotización y devuelve null únicamente para el escenario CorporateOFF; errores y captura inválida siguen denegados | CI-FIX-01: fallo original1/7 y corrección10/10; marcas de agua y ausencia de bytes limpios preservadas. |
| F02: EXPIRED antes de decisión sintética | Fechas de lease/reserva fijas que ya vencieron para el reloj real | Clon local de complete con el único reloj de decisión original; ventana civil futura derivada de PostgreSQL, cada instante convertido en America/Santiago | RI-05:6/6; guardas reales y caso de expiración durante lock intactos. Fechas fijas DST sí son válidas para vectores puros sin leases reales. |
| Validación de fidelidad visual | Tolerancias RGB, máscaras o actualizar referencias para fabricar PASS | Mantener originales y diagnóstico causal; corrección real y comparación estricta con la misma referencia | Branding03DELTA: FAIL histórico24.960canales conservado; isotipo visible restaura composición alfa, cuerpo0diferencias. No repetirlo sin impacto nuevo. |

Registrar aquí cada método fallido relevante con contexto, síntoma, alternativa exacta y evidencia; preservar el fallo original por separado. No ignorar errores, omitir pruebas ni debilitar guardas para obtener PASS.

## 30/11/2026 — BT-WORKSHOP-BRANDING-03-DELTA-01 / REVISIÓN PRIVADA

D01 corregido a Corporate A: cabecera/pie marino, acentos, logo, separador, título derecho, firma/isotipo oficial, identificación/páginas. D02: FAIL original24.960canales/max2 conservado; causa alfa/MuPDF reproducida y cuerpo corregido0canales/máximo0 con isotipo visible, sin tolerancias/máscaras/refnueva. D03: tres gatesbranding01true yfrontendLIVE/logosversionados/Auto-DeployOFF son reporte posterior de DT, distinto del cierre históricoOFF; sin preflightactualindependiente. Corporate defaultfalse es candidato separado. D/E/Studio/clasificador reutilizados, solo huellas/políticas candidatas y paquetes afectados.33PDF/11muestrasNodeDeno/6unitarias/2Chromium/TS/4DenoCheck/paquetes76 reproducibles y verificadores de imports PASSlocal. WebKit BLOCKED_ENVIRONMENT; workflowdocumentado/noejecutado. ContratosSQL/seguridad/GATE4/créditos/históricos/recuperación exactos. Sin repetirSQL/DR/SEC07 ni producción, pushoficial, despliegues/flags. Entrega anterior intacta. [Informe](docs/architecture/BT_WORKSHOP_BRANDING_03_DELTA_01/INFORME.md), [continuidad](docs/architecture/BT_WORKSHOP_BRANDING_03_DELTA_01/CONTINUIDAD.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_BRANDING_03_DELTA_01_20261130.md).

## 29/11/2026 — BT-WORKSHOP-BRANDING-03 / CANDIDATO PRIVADO

Corporate Premium A aprobado. Cuatro rutas reales nuevas versionadas sobre451; plantillas puras, captura transaccional, MP5/crédito compartido, históricos/ZIP3/GATE4/epoch4 intactos. Corporate naceOFF. D/E, inventario15dependencias y Studio sintético reutilizados.8HTTP/PG,9SHA nativos,12recuperación18tablas,8purasprivadas+patch,3impacto,2Chromium,TS/builds/4Deno check y paquete76reproducible PASS.133históricos exactos.20PDF con geometría/colores/vectores/texto exactos; RGB estricto FAIL24.960canales,max2 conservado, sin tolerancias. WebKit BLOCKED_ENVIRONMENT,CI/revisión/muestras pendientes. No INSTALL_READY, aceptación oficial ni activación. Solo Review DTK-ERR-056; ejecutor/patches privados fuera del candidato público. Sin producción/push oficial/despliegues/respaldos/SEC07. [Informe](docs/architecture/BT_WORKSHOP_BRANDING_03/INFORME.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_BRANDING_03_20261129.md).

## 29/11/2026 — BT-WORKSHOP-BRANDING-01-CI-FIX-01 / CANDIDATO DE PRUEBAS

Base oficial d7c7b3398da5a351b33e22b1fe90340bba20c1ec integrada exactamente; visual de cuatro documentos aprobada. CI original10/11 PASS, branding FAIL (WebKit null postDataBuffer, fixture legacy con columnas DELTA, imagen distinta). Fix local solo harness/CI: recepción real HTTP Blob y comparación de bytes, LEGACY_COLUMNS estricto + stderr sanitizado, pull postgres:17 exigido por preparador intacto.5 receptor+10 Chromium+11 legacy, TS/sintaxis PASS;499 archivos previos de producto/verificadores críticos exactos. WebKit corregido no disponible local, nueva CI pública pendiente; FAIL anterior no se reclasifica. No repetir33/29 ni suites18/PDF/históricas. Adendas Toolkit ERR-007/061/062 locales. Entrega privada DTK-ERR-056 para revisión; no push oficial de CI-FIX ni despliegue, SQL/Storage/Edge, flags, producción, Auto-Deploy, force push o SEC07. [Informe](docs/architecture/BT_WORKSHOP_BRANDING_01_CI_FIX_01/INFORME.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_BRANDING_01_CI_FIX_01_20261129.md).

## 29/11/2026 — BT-WORKSHOP-BRANDING-01-DELTA-01 / REVISIÓN PENDIENTE

Delta sobre dba1e293d5c5bea4ff905e2245b051ff52480eba. Cuatro rutas reales CP05/MP/ejecución/constancia conectadas con captura transaccional inmutable y cabecera versionada, sin página de logo. MP4 nuevo conserva motores/políticas previos, ZIP3 y crédito único. Reserva validada service-only, retiro no destructivo de nunca iniciadas, conciliación privilegiada tras drenaje acreditado y cerca SQL de sesión source/document privados; GATE4 público/ACL y RLS intactos.16 grupos HTTP/PG por runtime Node/Deno,8 muestras con SHA Node/Deno/HTTP idéntico,12 recuperación18 tablas/15 objetos,10 funciones semanales puras, paquetes reproducibles, builds/postbuild y TS PASS local. WebKit2388 BLOCKED_ENVIRONMENT; CI/aprobación visual/revisión pendientes.134/139 fuentes previas congeladas; cinco adaptadores intencionales documentados. No repetir suites históricas ni SEC07. Solo entrega privada DTK-ERR-056; ejecutor/patches fuera del candidato público. Sin push oficial, producción, flags reales, SQL/Edge/Render alojados, Auto-Deploy ni funciones diferidas. No activar ni declarar aceptación integral. [Informe](docs/architecture/BT_WORKSHOP_BRANDING_01_DELTA_01/INFORME.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_BRANDING_01_DELTA_01_20261129.md).

## 29/11/2026 — BT-WORKSHOP-BRANDING-01 / CANDIDATO PARCIAL, NO ACTIVAR

Base 2e52353fc3d21aa1c8060299dcf3fb644b2b80d6. Logo privado con UI/hook/repository, decoder servidor PNG/JPEG, reserva/CAS/hash/readback y SQL incremental apagado; recuperación compuesta y patch privado sobre original semanal SHA747fe4af... exacto.33 unitarias focalizadas,29 SQL nuevas,10 Chromium,2 Studio,4 PDF del puerto+2 imágenes Node/Deno nativos,11 recuperación incremental+7 funciones semanales puras, builds/postbuild/paquetes PASS local. WebKit2388 BLOCKED_ENVIRONMENT; CI remota no ejecutada. **C no está terminado**: puerto versionado probado, falta binding transaccional/políticas para cuatro emisiones reales y regresión de crédito; no declarar activación ni entrega integral.139 protegidos idénticos;84/87 previos intactos, excepciones deps y extensión Storage documentadas. Sin producción, GATE4, flags reales, push oficial, SEC07, respaldos reales ni funciones diferidas. Entrega privada DTK-ERR-056; originales anteriores intactos. [Informe](docs/architecture/BT_WORKSHOP_BRANDING_01/INFORME.md),[validación](docs/architecture/BT_WORKSHOP_BRANDING_01/VALIDACION.md),[checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_BRANDING_01_20261129.md). Revisión independiente y completar C/WebKit antes de activación integral; no iniciar registro/correo/Mobile/R3.

## 29/11/2026 — BT-VISUAL-ARCHITECTURE-01 / LIVE_ACCEPTED_PASS

Cierre por Dirección Técnica tras confirmación expresa del titular «todo funciona» en la comprobación de navegación habitual (Inicio, Mi taller, Clientes/vehículos, Órdenes, Multipunto, Configuración/planes). Render consultado directamente: servicio biomotors-taller-demo, deploy dep-dc64ofmc6qcc73b3dq90 LIVE, SHA exacto 3d80f7dc17447ae4ad9c6f5d5119c5557b2cd6f6, finalizado 2026-11-29T16:02:05.797537Z, Auto-Deploy no/trigger off. RENDER-FIX-01: árbol exacto 5a6da82ea37c0d5ffed8a54f1ff50d7dda6ad2ac; CI 4/4 workflows y 11/11 jobs SUCCESS; 18 regresiones, 3 negativos y 3 builds/postbuild completos reportados PASS. Se conserva WebKit 32/32 y CI 10/10 del código anterior por alcance; FAIL RGB original de 15 píxeles preservado y aceptado técnicamente como residual, no convertido en PASS. ZIP/logs WebKit no descargados (403), digest del proveedor. Aceptación humana reportada, no inspección independiente de cada pantalla ni QA física completa; no nueva comprobación individual de flags, SQL, Edge, GATE4 ni recuperación. Sin nuevas escrituras productivas, SEC07 ni pruebas históricas repetidas. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_VISUAL_ARCHITECTURE_01_LIVE_ACCEPTED_20261129.md).

**Orden actualizado por el titular:** cierre visual → logos privados/personalización por taller → registro autónomo de clientes/vehículos → correo transaccional (Resend) → BT-MOBILE-02A–D (diseño funcional común, Android Expo, iPhone PWA, QA física conjunta) → piloto real Ignacio/BIOMOTORS → R3 Premium. Mobile 02A se reprograma entre correo y piloto, con B–D a continuación; mantener R2 hasta R3. Agenda, pagos Flow, validación comercial externa, DevOps post-piloto y lanzamiento conservan sus dependencias y autorizaciones. MP-PDF-COMPACT-01 sigue diferido, no bloqueante. Esta decisión prevalece sobre notas anteriores contradictorias de orden Mobile; no modifica contratos vigentes ni autoriza implementación/despliegue por sí sola. Siguiente bloque: logos privados y personalización; preparar orden focalizada antes de ejecutar.

## 29/11/2026 — BT-VISUAL-ARCHITECTURE-01-RENDER-FIX-01 / CANDIDATO PRIVADO

Base `a1473d56cebc181d2688114ed00579749523c2d2`. Fallo Render pos-PWA reproducido:raíz `/opt/render/project/src/` duplica src en inventario por indexOf('/src/'); rechazo correcto del guard118. Emisor corregido usando relativeModule DELTA-01, sin cambiar whitelist/verificador.18regresiones nuevas+3negativos reales PASS;3npm build/postbuild con perfiles sintéticos PASS (Render privado/GitHub privado/Render público). Windows/UNC simulados en Linux;sin declarar build Render LIVE ni CI nueva.87congelados intactos. Adenda Toolkit DTK-ERR-035, sin nuevoID. Entrega privada DTK-ERR-056, sin push oficial/despliegue ni cambios SQL/Edge/GATE4/recuperación/PDF/Auto-Deploy/flags. No repetir suites anteriores. [Informe](docs/architecture/BT_VISUAL_ARCHITECTURE_01_RENDER_FIX_01.md),[checkpoint](docs/checkpoints/CHECKPOINT_BT_VISUAL_ARCHITECTURE_01_RENDER_FIX_01_20261129.md).

## 29/11/2026 — BT-VISUAL-ARCHITECTURE-01 INTEGRADO / WEBKIT Y CI PASS / SIN DESPLIEGUE

Candidato exacto `1104b6166eb021ed1c2d920fd667550f951fa03d` integrado en main; código/validación `256640ea59fd467503c2eb5b2498b671bd4dea7c` añade solo9archivos de pruebas. Auto-Deploy OFF: lectura API actual aportada por DT2026-11-29T11:20:49-03:00, sin cambios. WebKit público run46272447929 SUCCESS:32casos24+4+3+1,Node24/Playwright1.65.1/WebKit2388y exit0 exigidos por aserciones del wrapper;10/10workflows oficiales de código SUCCESS. ZIP/logs403desde este entorno: hash de artefacto procede de GitHub, no recalculado, archivos crudos no descargados.87congelados intactos; FAIL RGB original15píxeles preservado. No despliegue, SQL alojado, Edge, GATE4, recuperación, SEC07, Mobile/R3/Compact ni cambio Auto-Deploy. No aceptación visual integral/definitiva por inferencia. [Informe](docs/architecture/BT_VISUAL_ARCHITECTURE_01_INTEGRATION_WEBKIT_PUBLIC_20261129.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_VISUAL_ARCHITECTURE_01_INTEGRATED_WEBKIT_PASS_20261129.md). Entradas anteriores de WebKit BLOCKED son históricas; no repetir32casos por publicar solo documentación.

## 29/11/2026 — BT-VISUAL-ARCHITECTURE-01-DELTA-01 / REVISIÓN PENDIENTE

Base candidata `66922a46845fd0343414162e95b442b788695271`, oficial `758415f56a8799ecef56fab31098dff7706d5616`. Clasificación presentacional incluye regresiones funcionales; inventario documental único25 con gates PDF/política/assets/recuperación y acumulación SQL/herramientas; normalización portable root/IDs/grafo con negativos Windows/POSIX. 56casos nuevos+31regresiones justificadas=87únicos PASS; TypeScript y3builds afectados PASS. WebKit BLOCKED_ENVIRONMENT, sin descarga. Capturas y FAIL RGB original15píxeles preservados, sin UI/tolerancias ni repetición de suites PDF/SQL/recuperación/SEC07. No producción, Auto-Deploy, push oficial, Compact/Mobile/R3. Entrega privada DTK-ERR-056 incremental, sin aceptación oficial. [Informe](docs/architecture/BT_VISUAL_ARCHITECTURE_01_DELTA_01/INFORME.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_VISUAL_ARCHITECTURE_01_DELTA_01_20261129.md).

## 28/11/2026 — BT-VISUAL-ARCHITECTURE-01 / CANDIDATO PRIVADO, REVISIÓN PENDIENTE

Base `758415f56a8799ecef56fab31098dff7706d5616`. A–E implementados incrementalmente: AppShell y WorkshopHome separados por props/hooks, tokens/primitives R2, Studio sintético aislado, contrato PDF+adaptador SOLO laboratorio, AST/guard Vite/clasificación de impacto conservadora. Renderer/políticas/paquetes/recuperación, servidor/SQL/Auth/GATE4 sin cambios. 42 casos unitarios únicos,32 Chromium,3 builds producto+Studio,2 PDF nativos PASS; paquete14archivos idéntico a base. WebKit BLOCKED_ENVIRONMENT. Paridad RGB estricta23/24;15píxeles de raster SVG móvil difieren, ruido también en base/base: no declarar PASS visual integral. No producción, push oficial, despliegue, migración, automatización productiva, SEC07, Compact/Mobile/R3. Aplicadas BT-PROCEDURE-REUSE-01 y DTK-PROCEDURE-REUSE-01. Entrega DTK-ERR-056 privada BT-VISUAL-ARCHITECTURE-01; candidato y transferencia SHA en sus recibos. Revisión independiente y visual pendientes; no aceptación oficial. [Informe](docs/architecture/BT_VISUAL_ARCHITECTURE_01/INFORME.md), [checkpoint](docs/checkpoints/CHECKPOINT_BT_VISUAL_ARCHITECTURE_01_20261128.md).

## 28/11/2026 — MP-V2-3 CERRADO / BT-VISUAL-ARCHITECTURE-01 INICIO AUTORIZADO

El titular autorizó expresamente liberar exclusivamente el lock semanal MP-V2-3, verificar el plan offline y comenzar arquitectura visual. Resultado local reportado: WEEKLY_LOCK_RELEASE: PASS; ORIGINAL_LOCK_PRESERVED: PASS; OFFLINE_PLAN: PASS; BACKUP_EXECUTED: FALSE; MP_V2_3_LOCAL_CLOSE: PASS. Cierre local y aceptación productiva acreditados en su alcance; no nueva certificación DR ni ejecución S5B. El PDF compacto BT-MP-PDF-COMPACT-01 continúa diferido, no bloqueante; no tocar documentos emitidos. Esta anotación sustituye el estado pendiente de lock en registros anteriores.

Se autoriza iniciar BT-VISUAL-ARCHITECTURE-01 de manera aislada, con [orden de implementación](docs/architecture/BT_VISUAL_ARCHITECTURE_01_ORDEN_IMPLEMENTACION.md), bloques A–E, entrega privada revisable y base inmutable; sin integración oficial, instalación, modificación de producción, activación ni despliegue por esta autorización. Aplicar BT-PROCEDURE-REUSE-01 y Toolkit antes de crear herramientas. Sin repetir SEC07; Auto-Deploy OFF como requisito operativo, verificar antes de integración. Mantener prioridades Mobile/R3 y demás dependencias del roadmap. [Checkpoint MP-V2-3](docs/checkpoints/CHECKPOINT_BT_MP_V2_3_PROCEDIMIENTO_REUTILIZACION_20261128.md).

## 28/11/2026 — BT-MP-PDF-COMPACT-01 (MEJORA DIFERIDA, NO BLOQUEANTE)

Tras aprobar el formato MP-V2-3, el titular observó que tanto el borrador como el definitivo agregan aproximadamente tres páginas de «Observaciones y trazabilidad», con repetición de los 34 ítems y seguimiento. Solicita que el documento de cliente contenga únicamente la inspección multipunto (matriz principal), sin ese anexo repetitivo. Capturas aportadas por el titular: borrador y definitivo con cabecera correcta, marca BORRADOR solo en borrador; definitivo indica página 2/4. Aceptación funcional del bloque vigente se mantiene; defecto de presentación diferido por decisión expresa del titular. No cambiar ahora renderizador, SQL, Edge, flags, cuotas, recuperación ni documentos emitidos. Incorporar como requisito de BT-VISUAL-ARCHITECTURE-01 para un futuro ajuste aislado y versionado tras separar presentación de lógica. Criterios futuros: una página A4 cuando el contenido lo permita, matriz 34 íntegra y legible, preservar observaciones técnicas relevantes dentro de la inspección sin duplicación; trazabilidad interna, hashes, snapshot y originales inmutables intactos; marca de agua solo en borrador, no truncar datos ni reducir legibilidad para forzar una página. Si existen observaciones que no caben, acordar tratamiento antes de suprimirlas. No ejecutar implementación ni activar una nueva política por esta nota. Prioridad: cerrar lock local pendiente y avanzar en el roadmap acordado.

## 28/11/2026 — MP-V2-3 / QA aceptada por titular; liberación local pendiente

Instalación Edge v9 ACTIVE JWT true: [run 46215675921](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46215675921) SUCCESS, dos paquetes 14/14, Deno nativo; [workflow aprobado](https://github.com/Danielsanchezdesarrolador/biomotors-taller/commit/ab656f86a5ac4477ba84617640d41abd1a3db9dc), CI general 46215613859 SUCCESS. Barrera nueva Edge: titular reportó 7/7 HTTP 503/0 bytes/no-store, 2026-11-29T02:27:45.1223375Z. SQL incremental y registro MP-V2-3 instalados en una transacción, MP_V2_3_SQL_INSTALL_COMMITTED 02:28:35.626503Z; política SHA256 c44ddbad273eca1762eaa3cab5acad23382814959ccd72536fe2edd8c98c17a8; capture MD5 7cd7e3fc609d4885c0317f62c655698e y f1a29dc74e9a6e5a1ca1526f61283e3c. Permisos restaurados por autorización explícita: MP_RPC_REOPEN_COMMITTED 02:29:56.401569Z, 6/6 ACL exactas y worker intacto; titular confirmó BT_MP_READ_ENABLED=true. No cambio GATE4, control epoch=4, no despliegue Render, no SEC07. Primera descarga histórica conservó BT-MP-FINAL-1 (PDF anterior aportado); se solicitó nueva orden y el titular respondió «perfecto, aprobado todo». Consulta administrativa 02:44:19.585891Z confirma 1 definitivo MP-V2-3 y 1 histórico MP-V2-2, 0 reservas/leases activos y flags SQL intactos. Aceptación visual reportada por titular; no inspección independiente del nuevo PDF ni declaración de DR integral. Recuperación 45/45 PASS previamente reportada; **pendiente liberar exclusivamente lock semanal propio de esta intervención mediante procedimiento validado y autorización, verificar offline y registrar recibo.** No iniciar bloque visual hasta completar cierre local. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_MP_V2_3_PROCEDIMIENTO_REUTILIZACION_20261128.md).

## 28/11/2026 — REGLA PERMANENTE BT-PROCEDURE-REUSE-01 (orden del titular)

**Si un procedimiento ya funcionó y sigue siendo aplicable, se reutiliza; queda prohibido inventar un sustituto por conveniencia.** Antes de cualquier intervención, consultar AGENTS.md, agent.md, roadmap.md, checkpoints y Development Toolkit; recuperar la fuente original, versión, hashes, comando/entorno y evidencia PASS. Una referencia sanitizada no es el original ejecutable. Reutilizar literalmente cuando sea compatible; adaptar solo el delta demostrado, preservando contratos, guardas y autorizaciones. Si existe incompatibilidad real, documentar evidencia, alcance y motivo, validar el cambio focalizado y pedir decisión si cambia el riesgo/alcance. Si falta el original, recuperarlo de custodia autorizada o marcar bloqueo; no reconstruirlo por intuición. No repetir pruebas vigentes, SEC07 ni respaldos por rutina; no combinar procedimientos simples en nuevos ZIP/ejecutores integrales ni introducir automatización durante un cierre sin necesidad demostrada. La autorización de documentación no autoriza ejecución. Aplicable a Dirección Técnica, General, Business, Codex, Work y futuros agentes; no sustituye seguridad ni pruebas requeridas.

Caso de referencia MP-V2-3: dos cambios de metodología introdujeron fallos evitables; el retorno al mecanismo DELTA-05 (PowerShell 5.1, File.Replace con NullString, ACL, copias, lock y --plan original) logró LOCAL_INSTALL_AND_BINDINGS_PASS y 45/45 pins. Sonda autenticada local con apikey publicable y Authorization oculto: Auth 200 y siete rutas HTTP 503/0 bytes PASS. Separar preparación local, cierre de RPC, barrera HTTP, drenaje, instalación, reapertura y QA. Mantener GATE4 y época sin cambios, preservar créditos y originales. Ver [procedimiento y continuidad MP-V2-3](docs/checkpoints/CHECKPOINT_BT_MP_V2_3_PROCEDIMIENTO_REUTILIZACION_20261128.md). No iniciar BT-VISUAL-ARCHITECTURE-01 hasta cierre aceptado del MP-V2-3; demás orden del roadmap intacto.

## 28/11/2026 — BT-MULTIPUNTO-PDF-FIX-01-CI-FIX-02 / FALLBACK_PUBLIC_PASS

Base del incidente c18cf3f83492aa5ed09d0892833ef3d3efaab1a0. Fallo WebKit RI-03 segundo clic tras cambio A→B; el texto de historial vacío no identifica la orden y el consentimiento puede cruzar contextos. Causa reproducida de forma controlada: ack de A y paid de B dejan ack B falso y emisión bloqueada correctamente. Candidato exacto blob 04c29b34734f609b454fee6a94a5dfd8e274c03e, una línea del test, espera orden B, respuesta info B y revisión R2; confirma ambos checks nuevos, conserva las aserciones y guardas. Sin cambio frontend/producto. Fallback privado bloqueado por facturación, autorización explícita para publicar solo pruebas sintéticas revisadas; run público 46193018492 SUCCESS (Chromium 2/2, WebKit 2/2, Node24.22.3/Playwright1.65.1), recibos y ZIP verificados; CI general del fallback 46193018499 SUCCESS. Auto-Deploy OFF comprobado antes de integración; CI oficial de este nuevo commit pendiente, no afirmar instalación ni aceptación. No ejecutar producción hasta CI y preflight de barrera HTTP externa, drenaje, compatibilidad histórica y pins privados; no modificar GATE4, RLS, créditos ni épocas, no repetir SEC07. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_MULTIPUNTO_PDF_FIX_01_CI_FIX_02_20261128.md).

## 28/11/2026 — BT-MULTIPUNTO-PDF-FIX-01-CI-FIX-01 / NATIVE_PASS, INTEGRATION_BLOCKED

Base6a121385ad9be2c4eca723966631d29ad4afc63f. Aceptación visual aprobada por titular. Causa nativa reproducida: Intl es-CL devuelve U+0020 Node frente a U+00A0 Deno en hora del anexo; fontkit omite NBSP. Una expresión normaliza solo fecha generada, no notas/datos ni documentos. Node=Deno1=Deno2 draft/final, repetibilidad/objetos/raster/A4/34/cuatro estados PASS; mismo Node aprobado, sin --unsafe-proto. Deno2.9.6 local,2 tests renderer+3 entrypoint nativos y paquete14archivos reproducible/TypeScript PASS. Registro MP-V2-3 nuevo candidato separado, antiguo archivo intacto; no sobrescribir ID3 alojado si existe distinto. Ver docs/architecture/BT_MULTIPUNTO_PDF_FIX_01_CI_FIX_01 y checkpoint20261128. Autorización integral condicionada recibida: etapas1–3 mediante entrega privada; etapa4 detenida por no poder acreditar Auto-Deploy OFF actual sin canal administrativo Render. Sin push oficial/CI nueva/despliegue, producción, barrera/pins o reapertura; preflight y nota Toolkit propuestos, no ejecutados/publicados centralmente. SEC07/respaldos/históricos no repetidos, sin frontend necesario. No solicitar otra aprobación de lo ya autorizado; parada obligatoria ante condición/permisos no acreditados.

## 28/11/2026 — BT-MULTIPUNTO-PDF-FIX-01 / CANDIDATO PRIVADO

Base eed6dee7d7ce9cf5bddcb03025500b646b2961f5. V2 LIVE reportado por titular; aceptación funcional completa abierta. Corrección de PDF: plantilla original A4/34 compartida draft/final nuevos, cuatro estados sin pérdida, anexos íntegros y trazabilidad; motor antiguo congelado para políticas/recuperaciones históricas. MP-V2-3/BT-MP-FINAL-2, SQL incremental/rollback y compatibilidad mínima del verificador puro propuestos por separado; no gates/épocas ni cuotas/créditos/RLS/GATE4 alterados, no regenerar R2. 14 casos servidor/HTTP +4 puros, PDF raster/geométrico/primera página idéntica a original y seis regiones adjuntas, Node, empaquetado reproducible, TypeScript/builds PASS. Deno BLOCKED_ENVIRONMENT y CI/aceptación visual pendientes. Ver docs/architecture/BT_MULTIPUNTO_PDF_FIX_01 y CHECKPOINT_BT_MULTIPUNTO_PDF_FIX_01_20261128.md. Solo DTK-ERR-056 nueva carpeta privada; anteriores intactas. Sin push oficial/producción/instalación, Edge/Render, SEC07, respaldos/restauraciones, Auto-Deploy o activación de funciones diferidas. No iniciar otros trabajos; revisión y autorización expresa antes de instalación.

## 28/11/2026 — BT-MULTIPUNTO-RECOVERY-V2-CLOSE-01 / RECOVERY_READY_PASS
- Integración focalizada en main y CI pública [46180626743](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46180626743) SUCCESS; CI privada no iniciada por facturación, NO CI PASS. Verificador sintético exacto independiente 10/10 PASS, recibo SHA-256 1d32f04f364bb8fcd0558728430e8062c54c2169dcf7c288fd3820a768360b84; no publicar ejecutores privados.
- Titular reportó preflight 4/4 dependencias, 45/45 pins; instalación reversible del lanzador y actualización de un pin, ACL y copias preservadas, --plan offline PASS; liberación autorizada del lock por renombrado reversible, MANUAL_WEEKLY intacta. Sin nuevo respaldo.
- Activación autorizada exclusivamente recovery_ready=true: transacción confirmada, postflight directo 19:34:34 UTC read=true, write=false, recovery_ready=true, epoch=3; GATE4 12/12 ACL y 4/4 MD5 intactos, RLS 11/11, 3 buckets privados/16 objetos, 15 confirmados, 0 reservas/cachés activas, 0 documentos V2; cinco Edge ACTIVE/JWT y huellas sin cambios, Render Auto-Deploy OFF. Frontend V2 OFF según última confirmación del titular, no lectura individual del flag.
- [Checkpoint de cierre](docs/checkpoints/CHECKPOINT_BT_MULTIPUNTO_RECOVERY_V2_CLOSE_01_20261128.md). SEC07 cerrado, no repetir ni reexportar por rutina. Siguiente: preparar preflight y autorización independiente de escritura V2, luego frontend y QA focalizada; mantener Mobile/R3/DevOps en su orden. No declarar recuperación integral, aceptación V2 ni piloto.
- Regla DTK-CI-FALLBACK-01: ante bloqueo de infraestructura/facturación, preservar privacidad y ejecutar verificador exacto en entorno aislado cuando sus runtimes y controles estén disponibles; guardar hashes, comando, versiones, salida, alcance y recibo. Distinguir validación alternativa de CI oficial; no sustituir runtime nativo ni pruebas productivas faltantes, ni autorizar instalaciones por sí sola.

## 28/11/2026 — RECOVERY-V2 / aceptación técnica PASS (DELTA-05)
Estado más reciente: FullRecovery nativo Windows PS 5.1 y PG17 PASS; instalación local 4/4, política privada 45/45, --plan offline PASS; aceptación supervisada única REAL_V2_RECOVERY_EVIDENCE_PASS: EXACT 12/12 tablas (ledger 15, items 34, policy 2, control 1), 3 buckets/16 PDF verificados byte a byte, cero huérfanos/faltantes/duplicados/conflictos. MP V2 sin artefactos reales; no vacíos cubiertos sintéticamente. No DR integral ni paridad de seguridad ni apertura visual certificada. Evidencia del Director; paquete 133/133 cotejado. [checkpoint RECOVERY-V2](docs/checkpoints/CHECKPOINT_BT_MULTIPUNTO_RECOVERY_V2_20261128.md).
Siguiente puerta: revisar sincronización DELTA-05 en main y mensaje de autorización semanal; liberar lock solo con autorización y verificación. recovery_ready=false; lectura ON, escritura/frontend V2 OFF, GATE4 intacto, Render Auto-Deploy OFF, demás diferidos. No repetir SEC07 ni lanzar respaldo/CI/deploy por continuidad documental.

## 27/11/2026 — BT-ORDERS-UX-01 / LIVE_ACCEPTED_PASS

## BT-MULTIPUNTO-FINAL-01B-DELTA-01 — 28/11/2026

Delta focalizado sobre 3431c396c8dac53d1552a2549f7525e095f036ec (e332060d437d1ba5fe73ac04a36a6006c0f9b0c3), reconstruido desde su entrega. RI-01–05: crédito directo confirmado por servidor, consentimiento individual, contextos asíncronos inmutables, runtimes CI obligatorios y único instante de cuota/confirmed_at. Complementos: borrador canónico sin crecimiento gratuito, proyección tipada MP-V2-2/H_source, límite técnico de lectura y guard temporal de confirmaciones multipunto V1 del ledger compartido. Ver docs/architecture/BT_MULTIPUNTO_FINAL_01B_DELTA_01 y checkpoint DELTA_01_20261128. Validación focalizada local PASS; Deno/WebKit BLOCKED_ENVIRONMENT y CI nativa/revisión pendientes. Solo entrega nueva privada DTK-ERR-056. Sin push oficial/producción/SQL alojado, GATE4, buckets reales o Auto-Deploy. No repetir SEC07 ni iniciar fases diferidas. 01B y evidencias anteriores conservados.

## BT-MULTIPUNTO-FINAL-01B — 28/11/2026

Candidato aislado sobre 7c877e72a3b6636d8b4ae131b3c0c2b5e5c064ba. Implementación D01–D10 autorizada: protocolo V2, ledger único, snapshot/epochs/CAS, original A4 privado y recuperación S5B. Ver docs/architecture/BT_MULTIPUNTO_FINAL_01B y docs/checkpoints/CHECKPOINT_BT_MULTIPUNTO_FINAL_01B_20261128.md. GATE4 y ZIP=3 preservados. Gates nuevos inicialmente OFF. WebKit/Deno BLOCKED_ENVIRONMENT, CI y revisión independientes pendientes. Entrega solo bytetorque-review/BT-MULTIPUNTO-FINAL-01B por DTK-ERR-056; no push oficial ni producción. SEC07 cerrado; Auto-Deploy/correo/pagos/logos/registro OFF; DevOps/Mobile/R3 diferidos. SHA/árbol del candidato y transferencia se resuelven en CANDIDATO.json/recibos del paquete, sin autorreferencia en documentos fuente.

Titular confirma Render LIVE y aprueba Órdenes de trabajo. Render verificado directamente: deploy dep-dc53n5l6e07s739am6gg LIVE, finalizado 28/11/2026 02:25:53 UTC, SHA 4c38d5656d10f4f00df39eca104ace7226f5ec3b (código CI 6030afd4d0e831434a68b4253938bac61b9eb10d más checkpoint documental únicamente), Auto-Deploy OFF. CI final 3/3 workflows y 8/8 jobs SUCCESS, Chromium/WebKit incluidos. C_ACCEPTED_PASS preservado; aceptación humana de Órdenes reportada por titular, no certificación de QA física exhaustiva ni de piloto Ignacio. Sin cambios en SQL, Auth, RLS, Storage, Edge, GATE4 ni infraestructura; GATE4 sin intervención, no nueva lectura SQL. SEC07 cerrado, no repetir. [Checkpoint cierre](docs/checkpoints/CHECKPOINT_BT_ORDERS_UX_01_LIVE_ACCEPTED_PASS_20261127.md). Siguiente BT-MULTIPUNTO-FINAL-01: definir contrato de emisión definitiva, archivo y transición de cuota antes de implementación; candidato aislado y autorizaciones por fase. Mantener orden comercial y BT-MOBILE-02/R3. Decisión posterior del titular: BT-DEVOPS-01 diferido a etapa final del proyecto, sin auditoría ni desarrollo experimental ahora; esta decisión sustituye cualquier propuesta de adelantarlo. No activar funciones diferidas ni iniciar despliegues por esta nota.

---

## 27/11/2026 — BT-ORDERS-UX-01-DELTA-01 / RI-01 Y RI-02

Delta exclusivo sobre4535b99f672d8d415641524e48afb2abe61c757b; original privado1ff89e0 intacto. Ejecutores piloto/selector/exportación adaptados a recepción contextual, Documentos, Resumen y Cambiar de orden; aserciones de km, persistencia, permisos/solo lectura, PDF y escrituras únicas conservadas. Cobertura histórica sustituida por geometría/hit-testing/foco:18controles por viewport1440×1000 sticky y1366×650 static, compatibilidad móvil390×950, tres negativos detectados.10 registros Chromium afectados PASS; sintaxis CJS/Python/YAML PASS.455 archivos protegidos idénticos, ningún cambio de producto. No repetir30 unitarias,10 escenarios originales, C completo, SQL o SEC07; R1/current-diagnosis completos no repetidos. WebKit BLOCKED_ENVIRONMENT sin descargas, CI oficial/QA física pendientes. [Informe](docs/BT_ORDERS_UX_01_DELTA_01.md) y [checkpoint](docs/checkpoints/CHECKPOINT_BT_ORDERS_UX_01_DELTA_01_20261127.md). DTK-ERR-056 únicamente carpeta privada nueva BT-ORDERS-UX-01-DELTA-01; sin push oficial, producción, despliegue, infraestructura o aceptación oficial. Continuidad/roadmap aprobados preservados.

---

## 27/11/2026 — BT-ORDERS-UX-01 / CANDIDATO PARA REVISIÓN

Base7616d09ad4a2d4dbadc0dcfe35dbf5be095a09a6 comprobada. Órdenes R2: listado/detalle integrados, recepción única contextual sin perder nodo/borrador, acciones agrupadas con guardas intactas, pestañas semánticas y diagnóstico sin scroll anidado.34 componentes con texto/progreso/guardado veraces; opt-in exclusivo conserva guided. A1650 detalle1163→387px y acciones1272→514; notebook1366×650 pestañas623.30 unitarias únicas,10 Chromium nuevos,5 C y12 regresiones seleccionadas PASS local; TypeScript/builds/fronteras PASS. WebKit BLOCKED_ENVIRONMENT sin descargas; CI y QA visual/física pendientes, no aceptación oficial. [Informe](docs/BT_ORDERS_UX_01.md) y [checkpoint](docs/checkpoints/CHECKPOINT_BT_ORDERS_UX_01_20261127.md). DTK-ERR-056 únicamente carpeta privada BT-ORDERS-UX-01; conservar entregas anteriores. Backend/Auth/SQL/planes/PDF/repositorios y módulos globales intactos por hash. No push oficial, producción, migraciones, Edge/Render, GATE4, Auto-Deploy ni SEC07. C_ACCEPTED_PASS y roadmap posterior preservados; no iniciar otros trabajos por este candidato.

---

## 27/11/2026 — BT-COMMERCIAL-DOCUMENTS-UX-01 / C_ACCEPTED_PASS — BT-ORDERS-UX-01 siguiente

Aceptación funcional 9/9 reportada por titular, reconciliada con postflight directo. ZIP Full tres originales SHA-256 3/3 PowerShell; manifiesto interno, no cuarto archivo. Visor/zoom, BORRADOR, reintento sin duplicación, ZIP Plus, bloqueo Básico e invalidación tras downgrade aprobados funcionalmente. Full permanente restaurado, seats=4; 16 objetos privados (6+10), 14 consumos (9+5 legítimos), 0 reservas/leases activos a 00:43:22 UTC, 7 membresías/2 invitaciones, 0 extras. GATE4 4/4 permisos y 8/8 denegaciones, cuatro definiciones SQL/MD5 y seats intactos, RLS privado forzado; Edge CP05 v18/final v16/commercial v8/onboarding v8 ACTIVE JWT y huellas intactas; Render LIVE d6022af Auto-Deploy OFF. [Checkpoint cierre C](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_DOCUMENTS_UX_01_LIVE_QA_C_ACCEPTED_PASS_20261127.md). QA humana y conteos no equivalen a auditoría completa; flags diferidos OFF según última confirmación del titular, sin nueva lectura individual; QA física pendiente. SEC07 no se repite. Siguiente BT-ORDERS-UX-01 candidato focalizado R2, no iniciar código ni despliegue sin orden específica; preservar seguridad, cuotas, persistencia, documentos y orden vigente BT-MULTIPUNTO-FINAL-01/BT-MOBILE-02/R3/DevOps. Solo documentación en cierre.

---

## 27/11/2026 — BT-COMMERCIAL-DOCUMENTS-UX-01 / CI_FINAL_PASS — LIVE pendiente

SHA fb261a391a68bfe948657e3f4e4fbaefb26eec9c: 8/8 workflows activados SUCCESS, OFICIAL 3/3 (UX persistente Chromium/WebKit 6/6), C focalizado 3/3 incluido Deno check nativo. Workshop Commercial PASS anterior en c10523b, no activado por fix. StrictMode close obsoleto corregido y regresión cubierta. ZIP Plus/Full autorizado. Render B LIVE Auto-Deploy OFF; sin cambios productivos. [Checkpoint CI final](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_DOCUMENTS_UX_01_CI_FINAL_20261127.md). Siguiente preflight y runbook C con aprobación específica por fase; sin SQL/Storage nuevos, no repetir SEC07; QA física pendiente. BT-MOBILE-02/R3 y post-piloto DevOps preservados.

---

## 27/11/2026 — BT-COMMERCIAL-DOCUMENTS-UX-01-CI-FIX-01 / CI_PENDING

Base oficial c10523b53952bd60c1beddd31fcc29023aa35f21: 8/9 workflows SUCCESS, C focalizado 3/3. OFICIAL-01A job 140774075157: primer comando Chromium falló en openPdf 1366; WebKit del recorrido completo no llegó a ejecutarse (artefacto solo bt-ux-persist/background-check-1366.png). Regresión reproducida del ciclo StrictMode: cleanup close() encola close que llega cuando diálogo ya reabierto; handler anterior desmonta/revoca visor. No selector obsoleto. Guardar onClose solo si diálogo realmente cerrado; preservar nombre, foco, Escape, zoom, descargas y guardas. Reproducción Chromium real del efecto/handler extraídos de blob exacto: original sin replay PASS, con replay reproduce fallo; corregido ambos PASS, foco y revocación Blob comprobados. No ejecución React integral local, dependencias ausentes, npm EAI_AGAIN, WebKit ausente; TypeScript transpile aislado y 2 CJS sintaxis PASS. Nuevo escenario StrictMode real en CI Chromium/WebKit, 13 anteriores y UX intactos salvo marcador de motor/tamaño. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_DOCUMENTS_UX_01_CI_FIX_01_20261127.md). CI nueva pendiente; no aceptación C ni despliegue. B y nota BT-MOBILE-02 funcional/R3 diferido preservados. Sin SQL, Edge, GATE4, licencias, producción, Auto-Deploy ni SEC07.

---

## 27/11/2026 — BT-COMMERCIAL-DOCUMENTS-UX-01 / CANDIDATE_PARTIAL

Base main a81e594847394bcb655660a73b4a01ffb19575bd. C01 ZIP premium de3 originales por endpoint final autorizado y cuota/UUID vigente, sin regeneración ni Storage nuevo; C02 visor compartido responsive/zoom/foco/fallback e invalidación; C03 BORRADOR servidor incondicional, A4/34 componentes intactos.16 SQL/HTTP +2 SDK reales,14 unitarias +3 renderer,23 Chromium focalizados y paquetes/builds/flags PASS local. WebKit BLOCKED_ENVIRONMENT, CI/Deno nativos/dispositivos pendientes; no aceptación integral. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_DOCUMENTS_UX_01_20261127.md), [informe, instalación/recuperación y riesgo MEDIO](docs/BT_COMMERCIAL_DOCUMENTS_UX_01.md). Sin SQL, servicios, GATE4, producción, push oficial, nuevas ramas, deploy, Auto-Deploy o SEC07. B_ACCEPTED_PASS/0/2/4 preservado; definitivo multipunto, Android nativo y BT-DEVOPS-01 no iniciados. Entrega privada DTK-ERR-056; revisión independiente antes de integración/activación.

---

## 27/11/2026 — BT-COMMERCIAL-PLANS-01 / B_ACCEPTED_PASS — C pendiente

Bloque B instalado y aceptación funcional 6/6 confirmada por titular; postflight productivo 21:57:45 UTC: Full activo 4 cupos, 16 objetos/2 buckets privados, 9 consumos confirmados (uno nuevo multipunto Plus tras reapertura), cero reservas, 7 membresías/2 invitaciones. GATE4 abierto 4 permisos/8 denegaciones, cuerpos intactos, seats 0/2/4, Edge v16/v14/v6 y onboarding v8 JWT true, Render LIVE Auto-Deploy OFF. Aceptación del titular, no auditoría independiente de cada prueba o bytes; no equivale a entrega Ignacio. [Checkpoint cierre B](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_PLANS_01_LIVE_QA_20261127.md). Siguiente: definir bloque C (ZIP tres originales autorizados, visor PDF responsive amplio, marca de agua multipunto). No activar funciones diferidas ni iniciar C sin candidato autorizado; SEC07 cerrado. BT-DEVOPS-01 posterior a entrega y aceptación del piloto Ignacio.

---

## 27/11/2026 — BT-COMMERCIAL-PLANS-01 / CI_FINAL_PASS — instalación pendiente

CI 8/8 SUCCESS comprobado directamente para c7e4ace9ed436437a1f4e19ec4816766c4f929d6; integración base fb82fe9625c3b76f0b3a763712eec1b75ed374be, 185/185 SHA-256 y dos árboles exactos reportados por el titular. Se cierran las observaciones de CI-FIX-01: frontera CP03/workshops, aserción obsoleta 0/8 y encabezado ownership Agenda ON; regresión documental preservada. Chromium/WebKit, SQL aislado 0/2/4 y check Deno en CI aprobados; no certifican ejecución alojada ni Safari físico. Auto-Deploy OFF verificado. Siguiente: preflight de solo lectura e instalación coordinada previa autorización específica; SQL, Edge, GATE4, Render y licencias sin intervención en esta etapa. SEC07 cerrado; C no iniciado. [Checkpoint CI FINAL](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_PLANS_01_CI_FINAL_20261127.md). Development Toolkit ERR-035/056/062 ampliados en 5a2518b330b6c8c55aea3f877075356ad2f4a835; no duplicar fichas.

---

## 27/11/2026 — BT-COMMERCIAL-PLANS-01-CI-FIX-01 / CI_PENDING

Base integrada fb82fe9625c3b76f0b3a763712eec1b75ed374be. Tres workflows rojos: CP03 privado importaba presentación de workshops con gate OFF; Auth visual aún exigía 0/8; ownership Agenda ON esperaba encabezado retirado. Extraer presentación pura y CSS a plans; permiso exacto de dos archivos solo CP03 o Workshops ON, exclusión OFF explícita, guardas privadas intactas. Alinear mapping 0/2/4, tarjetas y negativa documental 403 PLAN_CAPABILITY_REQUIRED preservando UUID/SHA-256/ledger. 23/23 comprobaciones previas offline PASS (5 de extracción/equivalencia, 13 casos de ambas guardas sobre grafos simulados, 4 sintaxis CommonJS, 1 preservación de aserciones). No build Vite/Playwright/typecheck real local; nueva CI pendiente. Auto-Deploy OFF comprobado; sin SQL, Edge, GATE4, licencias, producción, SEC07 ni C. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_PLANS_01_CI_FIX_01_20261127.md).

---

## 27/11/2026 — BT-COMMERCIAL-PLANS-01-DELTA-01 / REVISIÓN Y CI PENDIENTES

Revisión B PASS parcial: se corrige regresión de clasificación de descarga histórica y limpieza ante CommercialFailure. Base exclusiva f55b8f890c6648cad355d89d89a9fac0f5b5ac80. Se conservan404/409integridad/503 y renovación409 explícita;401/403 de autoridad limpian datos/visor/URLs y generaciones. Workflow nuevo SQL0/2/4, unitarias/HTTP, Chromium/WebKit, TypeScript y paquetes, sin cambios a workflows históricos ni SQL. Local20 unitarias +15 Chromium +7 paquetes PASS; no repetición de84 anteriores. WebKit BLOCKED_ENVIRONMENT, CI/Deno pendientes, no ejecución oficial. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_PLANS_01_DELTA_01_20261127.md), [informe](docs/BT_COMMERCIAL_PLANS_01_DELTA_01.md). Entrega privada DTK-ERR-056; sin push oficial, producción, GATE4, deploy, Auto-Deploy, SEC07 ni bloque C. No aceptación integral.

---

## 27/11/2026 — BT-COMMERCIAL-PLANS-01 / BLOQUE B CANDIDATO

Base oficial e7146903d8456f2b7601290fc7528f3eebf554cb verificada. Bloque B implementado para revisión: cupos servidor 0/2/4 con migración incremental y recuperación guardadas; propietario fuera del cupo, pending/concurrencia/exceso sin eliminar miembros. Tarjetas Básico/Plus/Full siempre visibles, precios 0/5/15, identidad R2, mensajes diferenciados y demo ficticia sin repositorios/exportación/cuota. Hardening, históricos y guardas preservados. [Contrato, instalación/recuperación y límites](docs/BT_COMMERCIAL_PLANS_01.md). [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_PLANS_01_20261127.md). Entrega privada DTK-ERR-056, no contrato 0/2/4 activado en producción; revisión/CI/WebKit pendientes. Sin push oficial, SQL alojado, GATE4, Render/Edge, servicios o bloque C. Auto-Deploy OFF según continuidad; no modificado ni reconfigurado.

---

## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-CI-FIX-01 / CI_PENDING

## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / ACEPTACIÓN FOCALIZADA PASS / BLOQUE B PROPUESTO
QA titular: Full→Básico con visor multipunto abierto, sin recarga, cierre automático y denegación; Full permanente recuperado, autorización anterior rechazada, renovación explícita y descarga correctas con un único consumo. Cotización descargada, tres PDF históricos descargados, multipunto ready solo lectura confirmado. Postflight 18:13:43 UTC: Full active lifetime, 3 cotizaciones + 5 multipunto confirmados (8 total), 0 reservas, 16 objetos privados; GATE4 4/4 permisos y 8/8 denegaciones, huellas intactas, Edge v14/v12/v4, onboarding v8, Auto-Deploy OFF. PASS focalizado observado, sin certificar relogin/HTTP 409 en producción ni SHA de PDF local; evidencia de CI previa se conserva. ZIP no disponible con archivo definitivo activo: prueba no aplicable a UI vigente, diferido explícitamente a C por titular; no declarar ZIP PASS ni habilitar fallback antiguo. B: Básico 0, Plus 2, Full 4 mecánicos, sin desactivar miembros automáticamente; conservar tarjetas comparativas Plus/Full con plan actual destacado (condición de ocultación Full preexistente), UX y bloqueos. C: ZIP de tres originales exactos autorizados, borrador multipunto con marca de agua, visor amplio y archivo inmutable. Sin inicio de B/C, sin Codex ni despliegues. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_QA_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / GATE_OPEN_PASS / HUMAN_QA_PENDING
Titular confirmó navegación del frontend, funciones pendientes deshabilitadas, aceptación explícita del riesgo residual y autorización transaccional GATE4. Preflight 17:52:08 UTC PASS; ejecutado SQL GATE_OPEN exacto blob e377cbe473804a4104eb54c23826fdec2d83743f. Postflight 17:52:26 UTC: 4/4 permisos authenticated, 8/8 denegaciones anon/service_role, 4/4 MD5 intactos, 16 objetos privados, 5 confirmed, 0 reservas activas, RLS/Storage intactos, Edge v14/v12/v4 y onboarding v8, Render LIVE SHA 1e1217cdd735e9fe07b22fee56374e8454eaa580, Auto-Deploy OFF. No cambios de flags ni datos. Confirmación de flags y navegación por titular, no inspección independiente del navegador; riesgo residual no equivale a revocación global. Pendiente aceptación humana controlada QA, no declarar cierre bloque A ni comercialización. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_GATE_OPEN_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / RENDER_LIVE_PASS / GATE_OPEN_PENDING
Render dep-dc4s4d8u01pc73f6l710 LIVE 17:47:56 UTC, SHA 1e1217cdd735e9fe07b22fee56374e8454eaa580 equivalente en código al SHA CI aprobado. Auto-Deploy OFF. Postflight 4/4 GATE4 cerradas (12/12 denegaciones), 16 objetos privados, 5 confirmed, 0 reservas activas. No cambios SQL, flags, Auth, datos ni Edge. Pendiente comprobación humana de navegación autenticada bajo bloqueo y flags OFF (correo/registro clientes/logo/pagos), revisión residual y autorización separada GATE_OPEN. No declarar aceptación ni abrir bloque B. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_RENDER_LIVE_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / RENDER_DEPLOY_STARTED
Titular autorizó únicamente despliegue frontend manteniendo GATE4 cerrado y Auto-Deploy OFF. Comparación recursiva SHA aprobado 5375a3ea0cbb62ceaf3ceca4ad61d756b63b08ae contra HEAD 1e1217cdd735e9fe07b22fee56374e8454eaa580: 11 rutas, todas documentación o workflow manual, sin diferencias productivas. Preflight 12/12 denegaciones, 16 objetos, 5 confirmed, 0 reservas; Edge Ready v14/v12/v4, onboarding v8 intacta. Deploy manual Render dep-dc4s4d8u01pc73f6l710 iniciado 17:47:33 UTC, SHA 1e1217cdd735e9fe07b22fee56374e8454eaa580, último estado observado build_in_progress. Auto-Deploy OFF, sin cambios configuración, sin nuevo SQL ni reapertura. Verificar LIVE exacto, flags y navegación bloqueada antes de autorización separada GATE_OPEN. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_RENDER_DEPLOY_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / EDGE_READY_PASS / RENDER_AUTHORIZATION_PENDING
Titular autorizó ready manteniendo GATE4 cerrado. Workflow 46043959172 job 140658430718 SUCCESS, 43/43 hashes, tres deploy ready y JWT activo. CP05 v14, final archive v12 (esperada v11, salto de numeración sin causa interna acreditada; logs y metadata del mismo run coinciden), commercial v4, onboarding v8 intacta. Postflight 17:45 UTC: 12/12 denegaciones, 4/4 huellas intactas, 16 objetos privados, 5 confirmed, 0 reservas, 8 definiciones previas, RLS forzado y 3 políticas restrictivas. Se corrigió un error de firma en la consulta read-only (faltaba cuarto uuid), sin mutaciones. Render LIVE anterior 7dc06a26c1a4821affb67366a0a05ba0b672a1b4, Auto-Deploy OFF. Próximo: autorización específica de despliegue Render del SHA aprobado 5375a3ea0cbb62ceaf3ceca4ad61d756b63b08ae, con GATE4 cerrado. No reapertura ni aceptación todavía. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_READY_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / HTTP_FREEZE_PASS / READY_AUTHORIZATION_PENDING
Titular reportó sonda PS5.1 DTK-ERR-063 HTTP_FREEZE_PASS: identidad verificada, 3/3 HTTP 503, 0 bytes y cabeceras freeze correctas, región sa-east-1, 17:39:44–45 UTC. Drenaje conservador 400 s desde fin del workflow freeze 17:31:39 UTC cumplido. Postflight independiente 17:40:29 UTC: GATE4 12/12 denegaciones, cuatro huellas intactas, 16 objetos privados, 5 confirmados, 0 reservas y 0 transacciones cliente anteriores al freeze. Edge v13/v10/v3, onboarding v8 intacta, JWT true. Logs agregados 17:31:39–17:39:46: 3 function_edge_logs documentales, 629 edge_logs, cero coincidencias de rutas de firma; sin filas storage_logs devueltas; sin correlación individual ni garantía de cobertura. Evidencia favorable a ready bajo cierre, no certificación de convergencia global ni revocación de URLs previas. Autorización específica ready pendiente; mantener GATE4 cerrado, no editores, Auto-Deploy OFF. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_HTTP_FREEZE_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / EDGE_FREEZE_DEPLOYED / HTTP_PENDING
Titular autorizó freeze de tres Edge Functions, despacho manual run 46042436128 SUCCESS, job 140653312113, 43/43 hashes exactos. Freeze CP05 v13/final v10/commercial v3, onboarding v8 intacta, JWT true. A 17:32:16 UTC, 12/12 denegaciones GATE4, 4 huellas SQL intactas, 16 objetos privados, 5 confirmed, 0 reservas, Auto-Deploy OFF. HTTP autenticado 3/3 y drenaje mínimo 400 s desde fin de workflow 17:31:39 UTC (no antes de 17:38:19 UTC) pendientes de evidencia. Reutilizar procedimiento local PS5.1 DTK-ERR-063 y archivo ByteTorque_Verificar_Freeze_PS51.txt, solo resultados sanitizados, ninguna credencial. No ready, Render ni reapertura. Mantener sin editores. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_FREEZE_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / VERIFY_PASS / GATE4_CLOSE_PASS
VERIFY run 46039133778 job 140642065365 SUCCESS, 43/43 paquetes y 10/10 fuentes; manifest artifact 15218083840, CLI/deploy skipped. Titular reportó respaldo integrado exitoso posterior, 16 PDF, y ventana sin editores; primer intento LOCAL_DOCKER_COMMAND_FAILED por Docker cerrado según titular, candidato conservado; tras abrir Docker reportó PASS. No se inspeccionaron recibos locales ni restauración independiente. Autorización expresa cierre GATE4; ejecutado bloque SQL exacto de runbook blob 4d20f5c3b71c6ce5e38f93ad525e0472ceb6d957. Postflight independiente 12/12 denegaciones, 4/4 huellas originales, 16 objetos privados, 5 confirmados, 0 reservas, RLS y 3 políticas restrictivas intactas. Edge v12/v9/v2, onboarding v8, Auto-Deploy OFF. Sin cambio de cuerpos SQL ni datos, no Freeze/Ready/Render/reapertura. Próximo: autorización separada de freeze, HTTP autenticado y drenaje; mantener ventana sin editores. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_GATE_CLOSE_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / VERIFY_PENDING
Titular autorizó publicar workflow manual y ejecutar exclusivamente VERIFY sin despliegue. Se extrajo exactamente el YAML del runbook aprobado y se cotejó su manifest con el privado DELTA-01; 43 archivos de paquete y 10 fuentes fijadas, checkout 5375a3ea0cbb62ceaf3ceca4ad61d756b63b08ae, workflow_dispatch únicamente, CLI Supabase y paso deploy excluidos en verify. No se autoriza freeze/ready, cierre SQL, Render ni reapertura. Conector disponible no expone dispatch; el titular debe ejecutar manualmente fase verify, confirmación VERIFY_PACKAGE_ONLY en main. CI previa 7/7 permanece referencia del código aprobado. Publicación [skip ci] [skip render] para evitar repetir suites de código intacto; el dispatch manual sigue disponible. Verificar logs, artifact y ambos pasos de despliegue skipped antes de declarar VERIFY_PASS. Backup vigente y ventana sin editores se confirman antes de cierre GATE4. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_VERIFY_20261127.md).


## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-LIVE-01 / PREPARED
CI oficial 7/7 SUCCESS verificada para SHA 5375a3ea0cbb62ceaf3ceca4ad61d756b63b08ae; 3/3 hardening jobs, 3/3 OFICIAL, 6/6 commercial. Cero cambios productivos del CI-FIX-01. Preflight read-only: GATE4 abierto, 12/12 permisos esperados, 4 huellas SQL intactas, 16 objetos en 2 buckets privados, 5 confirmaciones, 0 reservas activas, RLS forzado, 3 políticas restrictivas. Edge CP05 v12/final v9/commercial v2/onboarding v8 JWT true; Render LIVE anterior y Auto-Deploy OFF. Manifest privado DELTA-01 43 archivos, fuentes oficiales 10/10 SHA-256, freeze 4/4 idéntico; CI empaquetado/Deno PASS. Workflow histórico fija SHA antiguo; nuevo workflow y cierre GATE4 propuestos como texto inactivo en docs/recovery/BT_COMMERCIAL_HARDENING_01_LIVE_RUNBOOK_20261127.md. No aplicar INSTALL_GATE4 de nuevo. Próxima puerta: respaldo vigente y ventana sin editores, autorización para publicar workflow y fase verify sin despliegue, luego cierre/freeze/ready/Render/reapertura por autorizaciones separadas. SEC07 no se reabre, ledger intacto; no Codex. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_LIVE_01_PREP_20261127.md).


Base ecc7926badf152ea9c17f7876f6be5e1d07ef0d5. WebKit evaluaba harness antes de registro React; UX usaba fixture que regeneraba PDF y expectativa histórica de cero lecturas incompatible con reautorización. Candidato exclusivamente de pruebas: espera semántica, ledger sintético canónico por UUID y ámbito, cuatro GET de identidad y POST por acción, SHA-256 igual y una confirmación, denegación sin fallback. 3/3 sintaxis JS y 15 checks offline de bloques simulados, no Playwright local. 12 SQL/HTTP y Chromium anteriores conservados como evidencia del SHA base, CI nueva pendiente. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_CI_FIX_01_20261127.md). SEC07 cerrado; no SQL, Supabase alojado, Edge, Render, flags, secretos, Codex ni bloques B/C; Auto-Deploy OFF. No confundir preparación/CI con autorización de despliegue.

---

## 27/11/2026 — BT-COMMERCIAL-HARDENING-01-DELTA-01 / REVISIÓN PENDIENTE

## 27/11/2026 — BT-COMMERCIAL-HARDENING-01 / INTEGRATION_CI_PENDING
Titular autorizó explícitamente integración oficial y CI, no despliegue. Revisión independiente: 67/67 hashes SHA-256 del manifiesto DELTA-01, 38/38 snapshots consolidados (30 heredados + 8 delta), árboles base/original/final reconstruidos exactamente. Base d9977e046372bf98a1640f975ec1ce90c24c9309; árbol candidato dcc018296251745bf0b8e20b76dcbd22c4fed3ec, commit oficial de contenido exacto 914f020ffec70ebcb89542ffc0878bd87fc0d3f3. FIX-01/02 favorables según SQL y código; 12 PASS reportadas por Codex, no ejecución independiente local. Nueva CI focalizada prueba contrato SQL aislado y ambos motores de navegador; solo adaptador de prueba parametrizado, sin cambiar código productivo respecto del candidato. CI general/comercial existentes conservadas; ninguna declaración de SUCCESS anticipada. Auto-Deploy OFF; SQL/RLS/Storage, flags, Edge y Render intactos; SEC07 cerrado. No ejecutar instalación hasta CI verde, preflight y autorización específica. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_INTEGRATION_20261127.md).


Base exclusiva 1b5a3cdb91ef6b7dead7c3ff3a8de00082f6e860. Contrato SQL real contrastado: reserva vencida no consumida recupera UUID; confirmada vencida rechaza y conserva consumo. Reingreso con UUID ligado a sesión revocada ofrece renovación explícita solo tras revalidación de usuario y lectura autorizada actual en servidor; sin bytes de fallback ni consumo automático. SQL sin cambios. 12 regresiones focalizadas con cuerpos SQL reales en PostgreSQL 17 aislado PASS; las 34 anteriores siguen históricas sin repetición. [Checkpoint y límites](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_DELTA_01_20261127.md). Entrega privada DTK-ERR-056; sin push oficial, producción, migraciones, instalación o activación. No aceptación integral ni autorización de despliegue.

---

## 27/11/2026 — BT-COMMERCIAL-HARDENING-01 / CANDIDATO PARA REVISIÓN

Base oficial d9977e046372bf98a1640f975ec1ce90c24c9309. Endurecimiento focalizado de acciones documentales: cada preview/descarga consulta servidor; UUID estable por actor/taller/recurso, snapshot verificado en servidor, sin caché de bytes ni rotación por reloj. Invalida visores/Blob URLs/respuestas pendientes por plan, sesión, rol y taller sin remontar formularios. Expiración/cambio de vigencia se informa mediante código HTTP saneado en los tres handlers; nueva operación solo con confirmación explícita, no automática. SQL, RLS, Storage, límites y PDF intactos. Informes preliminares/ZIP/historial conservan validación y cercas de contexto; sin bloques B/C.

20 casos unitarios/HTTP focalizados y 14 Chromium sintéticos PASS; TypeScript/builds/grafo, empaquetado y sintaxis PASS. Evidencia previa SQL reutilizada, sin repetir 44/8 ni suites históricas completas. [Checkpoint del candidato, pruebas y límites](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_HARDENING_01_20261127.md). TARGETED_HARDENING_REVIEW_PENDING: revisión independiente y CI/runtime oficial pendientes, no aceptación comercial integral ni autorización de despliegue. No se promete revocar bytes/copia legítima anterior; plan remoto se conoce por polling, nuevas acciones ya revalidan servidor.

Entrega exclusiva DTK-ERR-056 en bytetorque-review/main/BT-COMMERCIAL-HARDENING-01, anteriores intactas. Sin push oficial, Supabase/SQL alojado, Render, Edge, secretos, dependencias instaladas o nueva rama. Correo/pagos/logos/registro y Auto-Deploy no se activan; SEC07 cerrado. No iniciar otras funcionalidades.

---

## 27/11/2026 UTC — ACCEPTANCE-10/11 / TARGETED_HARDENING_PENDING

Downgrade en sesión abierta: titular reporta rechazo multipunto; read-only confirma Básico activo y 3 multipunto/2 quote/0 reservas. Full recuperado y verificado con mismos consumos. Límites y aislamiento: reutilizar 44 PASS laboratorio comercial y 8 PASS DELTA, CI focalizada 6/6 histórica; guardas actuales SQL/ACL/RLS/Storage revisadas en vivo, sin agotar cupos ni E2E entre talleres alojados. Hallazgo inicial de PDF Plus reutilizado bajo Básico no reproducido; Cp04MultipuntoPdfPreview usa caché local que evita consulta en acciones posteriores si contexto no se refresca. Pendiente endurecimiento focalizado antes de cierre/piloto: revalidación servidor en nuevas acciones UI con misma identidad/lease válida, invalidar caché/visor por cambio plan/sesión, prevenir carreras y conservar idempotencia. No prometer revocar bytes ya obtenidos. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_ACCEPTANCE_10_11_20261127.md). Solo documentación, Auto-Deploy OFF; sin cambios productivos ni Codex.

---

## 27/11/2026 UTC — ACCEPTANCE-07D–09 / FULL_RECOVERY + MULTIPUNTO_IDEMPOTENCY PASS

Titular confirma 07D advertencia exceso de cupos sin eliminación/desactivación automática; 07E cotización histórica $17.850 consultable; 07F edición multipunto mecánico bloqueada en Básico. 08 recupera Full: 2 quote/2 multipunto/0 reservas y 1/8 mecánicos. 09 vista previa y descarga del mismo borrador TEST12 incrementan multipunto de 2 a 3 una sola vez; consulta read-only confirma 2 Full + 1 Plus multipunto (último 14:39:35 UTC), 1 Full + 1 Plus quote; todos confirmed. OT TEST12 status ready, no cerrada/cancelada, plan efectivo full activo vitalicio; código Cp04OrdersView bloquea edición ready/closed por diseño, independiente de emitir cotización. Titular reporta vista previa PDF pequeña, impresión normal. Planificar ampliación responsive/zoom y mensaje visible por estado de orden (no confundir con bloqueo comercial); preservar PDF A4 y protección ready/closed. No cambiar guardas. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_ACCEPTANCE_08_09_20261127.md). Pendientes: autorización/caché en sesión abierta, límites efectivos, aislamiento y cierre. Auto-Deploy OFF, solo documentación.

---

## 27/11/2026 UTC — ACCEPTANCE-07C RETEST UI PASS / UX CORRECTION PLANNED

Titular confirma que tras repetir prueba con nueva sesión el multipunto aparece bloqueado en Básico; solo muestra icono de candado sin explicación. Retest visual PASS, hallazgo original de descarga en sesión anterior no reproducido en sesión nueva; causa y revocación durante sesión abierta siguen pendientes de verificación antes de cierre. Requisito aprobado: todo bloqueo comercial debe mostrar causa explícita (función no incluida, cuota agotada, o demo), beneficio y CTA Ver planes y beneficios cuando corresponda; no solo icono ni atribuir permisos/red a cuota. Para Básico multipunto: “Tu plan actual no incluye la inspección multipunto. Con Plus o Full podrás evaluar 34 componentes, registrar observaciones y generar informes para tus clientes.” Demo identificada y no operativa; accesibilidad de texto/teclado, sin checkout. Incorporado a BT-COMMERCIAL-LIMIT-UX-01 y BT-BASIC-MULTIPUNTO-DEMO-01. Continuar 07D mecánicos y 07E datos históricos. Solo documentación; no cambios productivos.

---

## 27/11/2026 UTC — BT-BASIC-MULTIPUNTO-DEMO-01 PLANNED / ACCEPTANCE-07C OPEN

Titular informa borrador descargado bajo Básico, edición bloqueada, solicita vista parcial de demostración con CTA a planes. SHA-256 del PDF coincide exactamente con descarga Plus previa, sin nuevos consumos ni reservas (4 confirmed); no traza HTTP del intento. Posible caché/estado anterior no confirmado. Mantener 07C abierto, repetir sesión nueva/privada y comprobar autorización, descarga y edición; corregir eventual entrega no autorizada antes de cierre. No confundir archivos previamente descargados con entrega nueva. Demo Básico con datos ficticios, pequeña muestra y CTA, sin PDF real, escritura, archivo, envío ni cuotas; coordinar con UX de límites y multipunto definitivo después de aceptación y antes de Ignacio. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_BASIC_MULTIPUNTO_DEMO_01_PLANNED_20261127.md). Solo documentación, Auto-Deploy OFF.

---

## 27/11/2026 UTC — BT-COMMERCIAL-LIMIT-UX-01 PLANNED

Titular solicita mensaje comercial al agotar cupos en lugar de falso error de guardado/conexión. Básico 2/1 cotizaciones, intento COT-000001 muestra mensaje genérico; consulta read-only conserva 2 quote y 2 multipunto confirmed (1 Full + 1 Plus cada uno), sin nuevo consumo/reserva. Sin traza HTTP individual, causa exacta no certificada. Planificar mensajes específicos y CTA Ver planes y beneficios para cotizaciones/multipunto/clientes/mecánicos/correos; preservar códigos de cuota frente a permisos/red/servicio y no exponer recursos ajenos, ofrecer espera solo si aplica. Sin checkout ni cambio de guardas. Coordinar después de aceptación vigente y antes de Ignacio con bloques de cupos/multipunto. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_COMMERCIAL_LIMIT_UX_01_PLANNED_20261127.md). Auto-Deploy OFF; solo documentación, no implementación.

---

## 27/11/2026 UTC — BT-PLAN-MECHANIC-LIMITS-01 PLANNED

Titular solicita cambio posterior de cupos de mecánicos incluidos: Básico 0 (sin cambio), Plus 4→2 y Full 8→4. Mantener propietario fuera de cupos y precios/otros beneficios vigentes. No cambiar contrato activo durante aceptación comercial 4/8. Implementar tras cierre de aceptación y antes del piloto Ignacio, coordinado con BT-MULTIPUNTO-FINAL-01. Alinear SQL/RPC/roles/invitaciones/reactivaciones/contadores y textos UI, probar límites y concurrencia; definir tratamiento de talleres excedidos sin borrado ni desactivación automática. Extras y pagos no se habilitan por este cambio. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_PLAN_MECHANIC_LIMITS_01_PLANNED_20261127.md). Además, titular solicita marca de agua diagonal BORRADOR en vista previa y PDF borrador multipunto; requisito explícito de [BT-MULTIPUNTO-FINAL-01](docs/checkpoints/CHECKPOINT_BT_MULTIPUNTO_FINAL_01_PLANNED_20261127.md), definitivo sin marca. Auto-Deploy OFF verificado, solo documentación, sin implementación, SQL/Edge/Render/flags ni Codex.

---

## 27/11/2026 UTC — BT-MULTIPUNTO-FINAL-01 PLANNED / COMMERCIAL_ACCEPTANCE_PENDING

Titular aprueba incorporar borrador y emisión multipunto definitiva al roadmap. Prioridad: después de cerrar aceptación comercial actual y antes del correo comercial/piloto Ignacio. Mantener vista previa y borrador; añadir emisión definitiva sin leyenda borrador, archivo privado e inmutable por visita/revisión, entrega manual al cliente y trazabilidad. Ambas modalidades bajo cuotas de servidor (Básico bloqueado, Plus 10/semana, Full sin límite comercial); requisito de no duplicar consumo al convertir el mismo snapshot autorizado, sujeto a diseño y validación de transición segura, vigencia, revocación, concurrencia y aislamiento; no relajar contrato vigente. Extender recuperación al nuevo archivo, conservar históricos, no activar correo. Anotar mejora de texto de consumo ilimitado. Evidencia actual: Full visible y PDF borrador TEST12 descargado, 1 consumo multipunto confirmed Full a 12:37:09 UTC (268853 bytes), falta confirmación visual del contador y resto de aceptación. [Checkpoint planificado](docs/checkpoints/CHECKPOINT_BT_MULTIPUNTO_FINAL_01_PLANNED_20261127.md). Solo documentación; Auto-Deploy OFF verificado, sin código, SQL, Edge, Render, flags ni Codex. Orden vigente se amplía con este bloque sin eliminar los demás pendientes.

---

## 27/11/2026 UTC — GATE4_OPEN_PASS / COMMERCIAL_ACCEPTANCE_PENDING

Titular autorizó GATE_OPEN exacto de cuatro RPC tras verificar navegación autenticada, Mi taller, Plan y beneficios y correo frontend false. Preflight 12:33:32 UTC: cuatro ACL cerradas, Render LIVE SHA 7dc06a26, main Auto-Deploy OFF, Edge 12/9/2 JWT true y onboarding v8 intacta. Ejecutado SQL blob e377cbe473804a4104eb54c23826fdec2d83743f sin cambios; postflight 12:33:45 UTC: 4 EXECUTE authenticated, 8 denegaciones anon/service_role, 12/12 PASS, cuerpos RPC idénticos por MD5, 16 objetos, 2 buckets privados, 0 consumos, 8 definiciones, RLS forzado y 3 políticas Storage restrictivas. No cambios flags/datos/Edge/Render/Auth/Storage ni Codex. Correo servidor no verificado independientemente; no activación adicional. Riesgo residual aceptado anteriormente, ticket SU-571138 pendiente sin garantía global. Siguiente: aceptación humana y focalizada Básico/Plus/Full, sin clientes reales. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_OPEN_PASS_20261127.md).

---

## 27/11/2026 UTC — GATE4_RENDER_LIVE / REOPEN_BLOCKED

Render dep-dc4ljttg1s2s73etout0 LIVE 10:23:12 UTC, SHA 7dc06a26; tsc/Vite build PASS (2.51 s, advertencia chunk no bloqueante). Postflight 10:23:52 UTC: cuatro ACL cerradas, 12/12 denegaciones, 16 objetos, 2 buckets privados, 0 consumos. Auto-Deploy OFF y main confirmados. No modificar flags ni SQL/Edge/Storage/Auth, sin Codex ni repetir CI. Queda verificar configuración efectiva de flags y frontend en navegador; el conector no permite leer flags individuales y no se ha acreditado navegación autenticada. GATE_OPEN exige autorización específica, no ejecutar aún. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_RENDER_LIVE_20261127.md).

---

## 27/11/2026 UTC — GATE4_RESIDUAL_ACCEPTED / RENDER_DEPLOY_STARTED / REOPEN_BLOCKED

Titular acepta riesgo residual documentado y autoriza exclusivamente frontend Render con cuatro ACL cerradas. Capturas acreditan nueva clave Storage ES256 activa y antigua revocada (~02:55 UTC), ticket SU-571138 recibido sin respuesta técnica acreditada; no purga CDN. 10:21 UTC: >7 h desde revocación, cacheControl 3600 s, 11 storage_logs/24 edge_logs desde ready sin coincidencias firma/documentales; no certificación global. Versiones/hashes registrados intactos, 12/12 denegaciones, 16 objetos privados, 0 consumos, 8 definiciones, RLS forzado y tres políticas Storage restrictivas. Preflight 10:22:37 UTC confirma 4 ACL cerradas. Auto-Deploy OFF, main 7dc06a26, frontend idéntico a CI aprobado. Render manual dep-dc4ljttg1s2s73etout0 iniciado 10:22:47 UTC; build_in_progress observado, no LIVE certificado. No cambios flags, SQL/Edge/datos ni Codex. Verificar resultado, configuración y solicitar autorización específica GATE_OPEN; no reabrir automáticamente. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_RESIDUAL_ACCEPTED_20261127.md).

---

## 27/11/2026 UTC — GATE4_EDGE_READY_PASS / REOPEN_BLOCKED

Titular autorizó fase ready manteniendo cuatro barreras cerradas. Run #2 omitido (fase freeze seleccionada con confirmación ready; corregido en UI, no jobs ejecutados). [Run #3](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45929536855) SUCCESS, 43/43 hashes revisados y tres deploy ready confirmados en logs. Supabase verifica CP05 v12, final v9, comercial v2, JWT true; onboarding v8 intacta. Inventario alojado de fuentes/recursos 4/6/6 archivos coincide con rutas esperadas; no recalculados hashes individuales de archivos alojados. Postflight 02:40:36 UTC: SQL instalado, 12/12 denegaciones efectivas, 16 documentos, 2 buckets privados, 0 consumos. Sin reapertura, Render ni flags modificados en esta intervención. Pendiente: resolver incertidumbre residual de reapertura y coordinar despliegue frontend y autorización específica de GATE_OPEN. Mantener cuatro ACL cerradas y Auto-Deploy OFF. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_EDGE_READY_PASS_20261127.md). Sin Codex ni repetir CI/HTTP/SEC07.

---

## 27/11/2026 UTC — GATE4_SQL_INSTALL_PASS / REOPEN_BLOCKED

Titular autorizó expresamente instalar SQL comercial transaccional con cuatro barreras cerradas, sin reapertura. Instalación exacta de [INSTALL_GATE4](docs/sql/BT_WORKSHOP_COMMERCIAL_01_INSTALL_GATE4.sql), blob eb39a2a16e1e2592747967644168cd132a3622e6, registrada como bt_workshop_commercial_01_install_gate4. Postflight independiente 02:35:21 UTC: esquema comercial presente; 12/12 denegaciones de cuatro RPC owner-only; dos tablas privadas con RLS habilitado y forzado, sin SELECT authenticated ni USAGE de esquema; 8 definiciones previas conservadas, 0 consumos, 16 documentos, 2 buckets privados. Reserva/own_workshop authenticated, finish/cache service_role; no confundir barrera documental con congelación total. Edge freeze v11/v8/v1 intacto, onboarding v8 intacto; no ready, Render, reapertura ni flags modificados. Próximo: autorización/ejecución coordinada ready manteniendo cuatro ACL cerradas; verificar antes de cualquier reapertura y resolver incertidumbre residual global/URLs históricas. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_SQL_PASS_20261127.md). Sin Codex ni repetir CI/HTTP/SEC07.

---

## 27/11/2026 UTC — evidencia residual GATE4

9/9 denegaciones, 16 documentos, freeze intacto, cero transacciones antiguas. 23h30 de logs agregados sin coincidencias de rutas de firma y 27 blobs históricos documentales revisados sin mecanismos de firma detectados. No demuestra ausencia histórica absoluta ni convergencia global. Propuesta pendiente de decisión: instalar SQL/ready con cuatro ACL cerradas, separar reapertura y mantenerla bloqueada hasta resolver incertidumbre material; no ejecutar sin autorización específica. Ver [adenda GATE4](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_PREP_20261127.md). Sin mutaciones productivas.

---

## 27/11/2026 UTC — BT-WORKSHOP-COMMERCIAL-01: GATE4_PREPARED / RELEASE_GATE_BLOCKED

Titular autorizó preparación de cuarta barrera. [INSTALL_GATE4](docs/sql/BT_WORKSHOP_COMMERCIAL_01_INSTALL_GATE4.sql) preserva candidato exacto y añade preflight de tres ACL/huellas y cierre transaccional de bt_commercial_status antes del único COMMIT; postflight cuatro ACL (12 denegaciones). [GATE_OPEN](docs/sql/BT_WORKSHOP_COMMERCIAL_01_GATE_OPEN.sql) ampliado a cuatro. Validación estática focalizada, no ejecutada en PostgreSQL. Workflow y paquetes aprobados intactos. No ejecutar CANDIDATE directamente. HTTP_FREEZE_PASS previo conservado; no repetir por rutina. Incertidumbre global/URLs históricas y revisión del alcance de otras RPC de negocio pendientes; la barrera documental no congela toda escritura (reserve authenticated no entrega bytes). No instalar SQL, ready, Render ni abrir hasta puertas correspondientes y autorización específica. [Checkpoint GATE4](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_GATE4_PREP_20261127.md). Sin Codex, nuevas CI o cambios productivos.

---

## 27/11/2026 UTC — BT-WORKSHOP-COMMERCIAL-01: HTTP_FREEZE_PASS / RELEASE_GATE_BLOCKED

Respaldo confirmado; cierre SQL 9/9 denegaciones y freeze 43/43 hashes PASS. Drenaje mínimo cumplido. Edge/Chrome DevTools descartados por editor vacío/CORS. Solución Astra Pro PowerShell 5.1 reutiliza sesión existente localmente, identidad validada por Auth y tres POST sin reintentos; titular obtuvo HTTP_FREEZE_PASS 3/3 (503, 0 bytes, cabeceras correctas, sa-east-1). Dirección Técnica confirmó tres invocaciones en ventana sin correlación individual, versiones freeze y 16 documentos conservados. No repetir sonda mientras barrera siga acreditada. Astra detectó cuarta RPC bt_commercial_status(uuid) que candidato concede a authenticated; confirmado en código. Pendiente autorización para cierre transaccional de cuarta RPC y reapertura coordinada, revisión de cobertura y resolución de incertidumbre global/URLs anteriores. SQL comercial no instalado; mantener freeze, Auto-Deploy OFF y flags correo/registro/logo/pagos OFF. Sin Codex, CI, respaldo ni SEC07 repetidos. [Checkpoint detallado](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_HTTP_FREEZE_PASS_20261127.md) · [DTK-ERR-063](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/b7901d92c4291f386378c0ca8a17de20569e4ea2/05-errores-y-soluciones/DTK-ERR-063.md). Solo documentación en esta intervención.

---

## BT-WORKSHOP-COMMERCIAL-01 — preparación de instalación (27/11/2026)

CI PASS conservado en `3c77ca83ee2d6db62e0ad2c66ccfa6aa61294c4c`. Inspección directa de fuentes de Edge LIVE: CP05 v10 obliga RPC authenticated bt_plan04_operations_status(uuid) antes de toda acción autorizada; final archive v7 obliga bt_final_archive_document(uuid,uuid) para lectura y bt_final_archive_source(uuid,uuid,uuid,uuid) para archivo. No createSignedUrl/createSignedUrls en los dos bundles actuales. Las tres ACL reales son {postgres=X/postgres,authenticated=X/postgres}; sin EXECUTE anon/service_role. Buckets privados backend-only ya bloquean acceso/firma directa de usuarios. Se prepara barrera temporal de tres RPC exactas, no revocación global. La barrera interrumpe también las pantallas operativas que consultan status; informar ventana de mantenimiento. No modifica datos, claves, Auth, roles globales, otros servicios ni RLS. Bloquea peticiones nuevas que llegan a estas RPC; no cancela respuestas en vuelo. Tras cierre confirmado, drenar al menos el límite documentado máximo del worker (400 s), revisar versiones y logs de tráfico de las antiguas rutas; no confundir silencio de logs con prueba global ni afirmar corte absoluto. Freeze de los tres endpoints y verificación independiente con sesión autenticada (503, sin bytes). Mantener barrera durante migración comercial y ready; confirmar contenido/recursos, versiones, verify_jwt y disponibilidad; abrir solo tras evidencia suficiente de cese de antiguas rutas privilegiadas. Si la evidencia no es suficiente, conservar puerta cerrada y resolver con proveedor; no restaurar funciones antiguas sin medición después de SQL.

Preparados (sin ejecutar):
- [workflow manual](.github/workflows/bt-workshop-commercial-edge-manual.yml) con fase freeze/ready y frase explícita de la puerta, checkout fijo de SHA aprobado, npm lock y 43 hashes del release manifest más 10 hashes de fuentes (entrega privada DELTA-01), CLI v2.stable con Docker y JWT de configuración. Sin triggers automáticos, secretos nuevos ni publicación de binarios. El input es atestación operativa, no una verificación independiente del estado SQL; Dirección Técnica verifica antes de indicar ejecución. Si cualquier hash difiere, detener, no relajar integridad.
- docs/sql/BT_WORKSHOP_COMMERCIAL_01_GATE_CLOSE.sql: preflight exacto de ACL/huellas y revocación temporal autenticada de tres RPC.
- docs/sql/BT_WORKSHOP_COMMERCIAL_01_GATE_OPEN.sql: preflight comercial instalado y ACL cerradas, restaura exclusivamente tres EXECUTE authenticated. No ejecutarlo antes de validar despliegue y drenaje. Ante fallo tras cierre, no dejar producción abierta parcialmente; decidir recuperación dirigida.
- Mantener correo/registro/logo/pagos OFF y Auto-Deploy OFF. Sin Codex ni repetir CI. Requiere confirmar respaldo integrado vigente: último snapshot aceptado 13 PDF; preflight posterior encontró 16. Ejecutar acceso directo S5B integrado existente una vez, conservar recibo privado, confirmar recuento y ventana sin editores. El conector no puede lanzar workflow_dispatch ni leer respaldo local; titular realizará disparos manuales cuando se le indique y confirmará respaldo. No compartir secretos/archivos de custodia.

Estado: RELEASE_PREPARED / BACKUP_CONFIRMATION_PENDING. No SQL, Edge, Render, flags ni datos productivos modificados. No certificar instalación ni aceptación humana. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_RELEASE_PREP_20261127.md).

---

## 27/11/2026 — BT-WORKSHOP-COMMERCIAL-01: CI oficial PASS; instalación alojada pendiente

HEAD evaluado `3c77ca83ee2d6db62e0ad2c66ccfa6aa61294c4c`. Confirmación del titular y comprobación directa de Actions: [general 45922510613](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45922510613) 2/2 SUCCESS; [interfaz oficial 45922510589](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45922510589) 3/3 SUCCESS (Chromium, WebKit, interfaz). Se conserva [comercial focalizada 45921388149](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45921388149) 6/6 SUCCESS sobre f6f8d5c; los commits posteriores solo modificaron tests/scripts de verificación y documentación, no fuentes productivas ni SQL. [Recepción DEMO 45921388138](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45921388138) SUCCESS. Regresión piloto, registro y cotizaciones DEMO aprobados en la misma integración. No repetir suites por rutina. DTK-ERR-062 ya ampliado por Business v1.2.1. El bloque de desarrollo/CI queda cerrado; FIX-01 aceptación humana no completa y COMMERCIAL no LIVE.

Preflight alojado de solo lectura: Render Auto-Deploy OFF; PostgreSQL 17.11; esquema bt_commercial_private ausente; 16 objetos en los dos buckets PDF, ambos privados; cero idle in transaction al consultar (no prueba de drenaje Edge). Políticas restrictivas existentes bt_cp05_backend_only y bt_final_archive_backend_only excluyen ambos buckets para anon/authenticated en ALL (USING y WITH CHECK): lectura/firma directa de esos roles ya bloqueada. No se modifican. Edge CP05 v10 y final archive v7 ACTIVAS con verify_jwt=true; owner onboarding v8 fuera del alcance; bt-commercial-documents aún ausente. SQL candidato blob `9b1f2f42ca9edbbe6928fd7157ec18bef8caedf4` no instalado.

Siguiente puerta: preservar el requisito de mantenimiento/drenaje del checkpoint DELTA-01. Las versiones antiguas usan service_role; ni RLS del navegador ni Auto-Deploy OFF las detienen. Los freeze candidatos 503 no son todavía una barrera instalada. Docs Supabase https://supabase.com/docs/guides/functions/limits (consultada: 150s Free / 400s paid por worker, no prueba de cese de enrutamiento global al ACTIVE; static_files requieren CLI con Docker, no API flag); https://supabase.com/docs/guides/storage/security/signing-keys (URL firmada preexistente puede conservar acceso, no afirmar revocación retrospectiva); https://supabase.com/changelog/supabase-cli-v3 (mantener v2.stable como los workflows ya usados). No se acreditó una barrera global verificable ni ausencia de URLs anteriores; no instalar SQL/desplegar parcialmente. Reutilizar mecanismo manual de CLI de bt-flow-fix-01-edge-manual.yml y bt-plan04bc-edge-manual.yml, con tres paquetes del delta, sin copiar secretos ni ejecutar workflows antiguos que apuntan a SHAs previos. No rotar claves, pausar proyecto, revocar permisos globales ni afectar owner-onboarding. Recuperación SEC07 sigue cerrada, no repetir auditorías. Pendiente confirmar vigencia del respaldo operativo para 16 objetos y método efectivo de corte de las rutas privilegiadas. No hay modificaciones Supabase, Edge, Render, datos ni flags.

[Checkpoint CI PASS](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_CI_PASS_20261127.md). Estado: CI_PASS / RELEASE_GATE_PENDING. Autorización del titular para activación coordinada condicionada a las puertas técnicas anteriores; no requerir nueva aprobación de los mismos tests.

---

## 26/11/2026 — BT-WORKSHOP-COMMERCIAL-01: corrección semántica de CI oficial

Base oficial `1b204870af02e61f16e24cc4c0cf718ed108aa76`. [Run 45921651229](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45921651229), job 140253531574: `verify-auth-r1-ui.cjs:166`, 4 !== 5. Causa confirmada al contrastar log con `AppShell.tsx`: navegación privada, Agenda OFF, tres accesos directos (Inicio, Órdenes, Clientes) y Más secciones; Informes y Configuración permanecen en menú lateral. Mi taller depende del flag comercial y sesión; no corresponde al harness Auth R1 sin esa activación. La aserción antigua contaba cinco botones e interpretaba índices como destinos.

Reutilización de `tests/harness/navigation.cjs` existente, sin cambiarlo: navegación por data-screen y Más cuando corresponde. R1 compara inventario exacto de destinos laterales y accesos inferiores, visita las cinco secciones autorizadas, comprueba sección activa/único panel visible y restaura Configuración tras recarga autenticada. Se mantienen todos los negativos Auth, fixtures, controles deshabilitados, overflow, cero operaciones de negocio y separación DEMO. También se sustituyen índices equivalentes en verificadores públicos oficial/auth/brand y consumidores privados CP06/FLOW-NEXT-R1; sus aserciones de negocio no cambian. Los ejecutores comercial, UX persistente, cuenta personal y CP04 ya reutilizan el helper; no se modifica su lógica ni se repiten manualmente. Otros recorridos históricos DEMO mantienen su contrato sin sesión; no se certifica toda la colección histórica por esta revisión. El antiguo verify-plan04-ui.cjs no pertenece al workflow fallido: su contrato previo a Mi taller y sus fixtures requieren una migración separada si se vuelve a usar; no se amplía esta incidencia.

Validación efectiva previa: sintaxis JS de los seis scripts corregidos PASS (compilación estática, sin navegador local). CI general [45921651136](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45921651136) SUCCESS; CI comercial [45921388149](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45921388149) 6/6 SUCCESS sobre SHA anterior según registro oficial, cuatro combinaciones Chromium/WebKit y Agenda ON/OFF. El cierre del nuevo SHA requiere Actions; no declarar SUCCESS anticipadamente. DTK-ERR-062: separar contrato visual, selección semántica y aserciones de negocio. Auto-Deploy OFF comprobado directamente antes de publicar. Sin cambios productivos, SQL, Edge, secretos, flags, workflows, dependencias, Codex, ramas o nuevas funcionalidades. Preservar barrera comercial y puertas de instalación documentadas.

---

## 26/11/2026 — BT-WORKSHOP-COMMERCIAL-01-DELTA-01: corrección privada focalizada

Base ba69a30eb62e2af6e7f01b62e11975b10e3978bb conservada. FIX-01: contrato HTTP de expediente final admite requestId UUID string únicamente en descargas quote, rechaza campos extra/tipos inválidos y preserva históricos. FIX-02: toda salida meteredDocument procede de bytes canónicos confirmados, también tras render concurrente; SQL finish/cache revisado, first-wins correcto y sin modificación. FIX-03: paquetes reproducibles CP05/final archive/commercial, JWT requerido, configuración conjunta y tres entradas freeze 503.

Validación específica: 30 casos unitarios/HTTP distintos (22 nuevos + 3 afectados + 5 guardas existentes), 8 comprobaciones reales PostgreSQL17 aislado y 7 de paquetes PASS; TypeScript/sintaxis/diff PASS. No repetir suites anteriores de 44/48; UI y WebKit no ejecutados. Runtime de paquetes probado con Node ESM/adaptador Deno y SDK sintético; no certifica Deno nativo/Edge. [Checkpoint y procedimiento de congelación/actualización](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_DELTA_01_20261126.md). Barrera de mantenimiento confiable y drenaje de todas las salidas antiguas/Storage obligatorios antes de instalar/abrir; despliegues secuenciales no son atómicos. No instalar nada en este bloque.

Solo delta DTK-ERR-056 en bytetorque-review/main/BT-WORKSHOP-COMMERCIAL-01-DELTA-01. Conservar entrega original y todas las anteriores. SHAs/hashes en metadatos de entrega. Sin push oficial, SQL alojado, Render, secretos, Edge desplegadas, nuevas dependencias o ramas; SEC07 cerrado y servicios OFF. Próxima puerta: revisión independiente y CI/runtime oficial, no nuevas funcionalidades.

---

## 26/11/2026 — BT-WORKSHOP-COMMERCIAL-01: candidato privado consolidado

Implementados BT-PILOT-FIX-02, ART-WORKSHOP, PLAN-LIMITS y PLAN-ENFORCEMENT sobre main `c3cb91db1d33edb98fbe62776f9fbabbcbc09307`. Mi taller separado de Configuración, cuatro pestañas y R2 según ocho referencias; cuenta personal consulta titularidad self-only, Plus/Full crea un único taller y Básico conserva vínculo previo. Gestión de equipo, sesión, navegación persistente y borradores por taller reutilizados. Nueva capacidad/ledger SQL incremental autoritativo; Básico completa circuito sin inventar inspección; cuotas tenant-scoped con locks, ventanas servidor, reintentos de bytes idénticos y watermark integrado. Generadores oficiales fuera del navegador, salidas CP05/archivo/multipunto medidas y lectura Storage directa restringida. Ningún bucket nuevo; logos, correo, registro público y pagos OFF.

Validación local sintética: 44 servidor PostgreSQL17 aislado; 48 unitarias afectadas; Chromium ocho estados, Agenda OFF dos, titularidad cuatro, CP05 dos viewports y continuidad PDF móvil. TypeScript/builds/grafo y paquete offline PASS. WebKit BLOCKED_ENVIRONMENT, cero descargas; workflow manual preparado, pendiente CI oficial. No equivale a LIVE ni aceptación humana. No suites históricas completas, respaldos o SEC07.

[Checkpoint completo, semántica de cuotas, instalación y reversión](docs/checkpoints/CHECKPOINT_BT_WORKSHOP_COMMERCIAL_01_20261126.md). Instalar solo tras revisión/CI/autorización: congelar egress antiguo primero, SQL transaccional, actualizar **todos** los handlers existentes además del nuevo adaptador, frontend compatible y QA antes de abrir. Nunca convivir con salidas service_role antiguas sin cuota. Rollback funcional cerrado conserva ledger/guardas y exige congelación real. No producción, push oficial, SQL alojado, Edge/Render/secretos ni Android. Solo delta privado DTK-ERR-056 en bytetorque-review/main/BT-WORKSHOP-COMMERCIAL-01; SHAs/inventario/hashes verificables en metadatos de entrega. Próxima puerta: revisión independiente; no iniciar otro trabajo.

---

## 26/11/2026 — BT-PILOT-FIX-02: Mi taller y Configuración separados; creación única

Decisión del titular tras QA humana del LIVE BT-PILOT-FIX-01. Taller piloto localizado y accesible; no declarar aceptación completa de FIX-01. Nuevo bloque correctivo obligatorio antes de BT-PLAN-LIMITS-01, una entrega consolidada, sin repetir suites no afectadas.

- Menú lateral privado owner/admin: añadir **Mi taller** antes de Configuración, con icono y ruta/identificador propio; mover identidad comercial, logo (mantener flag OFF hasta habilitación autorizada), usuarios/mecánicos/cupos/invitaciones y plan del taller a esa sección. Mantener funciones reales existentes, guardas y scope por usuario/taller. Experiencia R2 responsive; móvil accesible también desde Más. No mostrar administración a mecánicos. No añadir acceso privado a revisiones públicas.
- **Configuración** debe volver a ser una pantalla separada de ajustes reales: preferencias y ajustes generales de cuenta/sistema disponibles; opciones futuras (correo, plantillas, etc.) claramente pendientes si no están habilitadas. No montar ConfiguracionPanel DEMO ni fixtures, métricas o datos simulados en producción. Estilizar Volver al inicio y eliminar copias técnicas obsoletas visibles sin prometer capacidades no habilitadas. Preservar navegación persistente, fallback de rutas anteriores y validación de permisos.
- **Mi cuenta personal**: separar licencia personal de taller activo y taller propio vinculado. Si existe taller propio, mostrar tarjeta del taller autorizado y CTA Entrar a mi taller / Gestionar mi taller; permitir volver al taller actual y cambiar entre talleres autorizados sin crear otro. Crear mi taller únicamente si servidor confirma licencia personal Plus/Full vigente y sin vinculación ni taller propio incompatible. No inferir elegibilidad de plan ni de rol de membresía aislados; si lectura falla, bloquear creación y ofrecer revalidación. Mecánico invitado no paga licencia individual ni obtiene capacidad de creación por plan del taller. Conservar invitaciones pendientes y aceptación segura.
- Una cuenta/licencia personal Plus o Full puede crear y vincular como máximo un taller propio; pertenecer por invitación a otros talleres autorizados no equivale a poseerlos. Revocación/vencimiento conserva vínculo, historial y derechos Básico previamente aprobados para taller existente; no recrear, transferir, borrar ni duplicar taller al reactivar. No alterar entitlements heredados/legítimos ni imponer una migración destructiva sobre talleres antiguos. Plan Básico personal no habilita creación de un nuevo taller, conforme a regla vigente; cualquier ampliación comercial se decide en BT-PLAN-LIMITS-01.
- Diagnóstico verificado en código: App.tsx enruta configuracion directamente a PrivateWorkshopSettings, que reemplaza configuración; WorkshopSettings.tsx renderiza título Configuración con identidad/equipo/plan; WorkshopHome.tsx calcula eligible solo desde scope personal + plan plus/full, sin comprobar bound_workshop_id; planStatus.ts exige workshopId null para status personal. En producción se verificó de solo lectura que RPC bt_plan04_create_workshop contiene guarda License already bound y lock por cuenta; existe una licencia Full activa vinculada al taller piloto. No se intentó crear duplicados. Exposición visual del formulario no prueba creación duplicada. Aprovechar contrato server existente; si no devuelve vinculación/eligibilidad, proponer RPC self-only mínima o extensión compatible de contrato, fail-closed, sin exponer terceros ni saltar RLS/Auth. No confiar en localStorage.
- QA focalizada: propietario Full/Plus vinculado no ve formulario de creación y entra al mismo taller; Plus/Full sin vinculación puede crear uno con idempotencia/competencia bajo guardas servidor; Básico, plan vencido/revocado, consulta fallida no pueden crear; invitado ve sus talleres autorizados sin acceso administrativo indebido; Configuración y Mi taller separados con estado tras recarga, back/forward, escritorio y móvil; público sin fixtures privados. Verificar pruebas por rol y etiqueta semántica, no índices rígidos de menú, considerar Agenda ON/OFF. No repetir pruebas SEC07 ni modificar SQL/Render/Edge/flags de producción sin puerta técnica y autorización del nuevo delta.

[Checkpoint de requisitos y diagnóstico](docs/checkpoints/CHECKPOINT_BT_PILOT_FIX_02_WORKSHOP_NAV_20261126.md). Estado: documentado, pendiente implementación/validación. Sin cambios de fuentes de aplicación ni infraestructura en esta actualización.

---

## 26/11/2026 — BT-PILOT-FIX-01 LIVE técnico; aceptación humana pendiente

Con autorización vigente del titular y CI completa SUCCESS (SHA funcional validado f616bdc5043473fdff12bb1291a8abeddbdc5c95; HEAD posterior únicamente documental), aplicada migración Supabase `20261126230758_bt_pilot_fix_01_operational_guards_and_invites` a las 23:07 UTC. Archivo exacto [candidato aprobado](https://github.com/Danielsanchezdesarrolador/biomotors-taller/blob/3772dc5e1a1ae4458a2b5528fce4b2c9adf8a7dc/docs/sql/BT_PILOT_FIX_01_CANDIDATE.sql), blob `6f4a0c80127ae8ed1062d545791a1d508c8b0340`, transacción íntegra, sin DML de registros existentes. Preflight: huella manage_mechanic 143ce5bd72391746862711117ecf4cd3, dependencias presentes, RPC/triggers nuevos ausentes, cero transacciones idle y bloqueos de escritura concurrentes relevantes observados. Postflight: dos triggers activos en work_orders/inspection_findings, RLS presente en las tres tablas comprobadas, manage_mechanic nueva huella a847c7e52000f902aa8a9fc2104206e0, ambas RPC nuevas presentes. Anon sin EXECUTE; RPC para authenticated; trigger privado sin EXECUTE para anon/authenticated/service_role; search_path vacío y SECURITY DEFINER. Conteos antes/después idénticos: 3 talleres, 7 membresías, 6 clientes, 6 vehículos, 7 OT, 279 hallazgos, 5 entregas, 6 revisiones de cotización, 10 objetos PDF en los buckets consultados. Conteos no equivalen a comparar contenido byte a byte; no se modificaron filas de negocio deliberadamente.

Asesor de seguridad consultado: advertencia de SECURITY DEFINER ejecutable por authenticated en RPC de invitaciones/gestión, exposición intencional del contrato; verificación directa de actor() exige auth.uid(), session_id vigente, email confirmado y cuenta no bloqueada, manager() exige membresía owner/admin activa y taller activo; la aceptación cruza destinatario, estado/cupo y expiración. No se alteran permisos por una advertencia genérica. También informa 24 tablas con RLS sin políticas (INFO) y protección de contraseñas filtradas (WARN); no se reabre SEC07 ni se modifica Auth en este bloque. Revisar el aviso de contraseñas como mejora separada si procede, sin confundir con error de migración. [Advisory RPC](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable).

Render Auto-Deploy OFF y rama main verificados; despliegue manual API `dep-dc4bnqtg1s2s73du1fp0` del SHA `3772dc5e1a1ae4458a2b5528fce4b2c9adf8a7dc`, LIVE a 23:08:48 UTC 26/11/2026 (20:08:48 Chile). Anterior LIVE `dep-dc49tdp5efls73dfr6mg` SHA 9381d103f8b32c56e535b3085c8938843c0c79f1. Sin cambios de Edge, flags, variables, pagos o correo. No nueva ejecución Codex, sin repetir respaldos históricos. CI + instalación + LIVE técnico PASS, no equivale a pruebas físicas ni aceptación de usuarios.

**Siguiente puerta única: QA humana focalizada en taller de prueba del titular**, no clientes reales de Ignacio todavía. Comprobar restauración de taller/pantalla tras recarga, desactivar/reactivar mismo mecánico con cupos, inspección lista/entregada no editable por mecánico y revocación Full bloquea escritura premium (restaurar Full tras prueba), vista PDF modal, recuperación de borrador y textos de guardado; verificar kilometraje con puntos y navegación de configuración/invitación si corresponden. No repetir recorrido operativo íntegro. Si aparece defecto, registrar evidencia concreta y reparar focalizado. Tras aceptación documentada, iniciar BT-PLAN-LIMITS-01 con reglas Básico/Plus/Full ya aprobadas; no iniciar marketing ni incorporar Ignacio antes de completar registro, correo, documentos y móvil.

---

## 26/11/2026 — BT-PILOT-FIX-01-CI-FINAL: CERRADO / CI PASS

**Puerta CI aprobada**, no equivale a instalación SQL, LIVE ni aceptación humana. SHA validado `f616bdc5043473fdff12bb1291a8abeddbdc5c95`. [CI general 45907929476](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45907929476) 2/2 SUCCESS; [BT-OFICIAL-01A 45907929487](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45907929487) 3/3 SUCCESS; [CI focalizada 45905671364](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45905671364) 3/3 SUCCESS en SHA 376346186f895005bdf39dc026336236afa986cb, fuentes productivas y SQL sin cambios posteriores. Dirección Técnica verificó directamente jobs y log definitivo 140209063150.

**Causa raíz confirmada:** verificador UX persistente mezclaba la reapertura del PDF con la actualización legítima del selector de OT CP05 al entrar en Informes. El incremento 24→26 no correspondía a regeneración del documento. Traza instrumentada confirma GET /rest/v1/work_orders (filtro taller, vehículos/clientes activos, orden descendente, límite 40), seguido de GET /rest/v1/vehicles (mismo taller y solo IDs asociados). En Chromium y WebKit a 1366, 390 y 768 px (6/6 PASS) se registran exactamente esos dos GET durante navegación y lista vacía `BT_UX_PDF_REOPEN_READS ... []` durante retorno CP04/reapertura; SHA-256 PDF idéntico, cero escrituras y restantes aserciones de continuidad/revocación/aislamiento superadas.

**Lección reutilizable:** al cambiar UX inline a modal, actualizar todos los contratos de prueba dependientes; esperar estados asíncronos específicos, separar fases navegación/consulta/reapertura y registrar endpoint, método y filtros. No sustituir la validación por tolerancia numérica global, sleeps arbitrarios o eliminación de aserciones; comprobar el comportamiento real en ambos motores. Al corregir copia o ampliar RPC, actualizar pruebas antiguas y fixtures sintéticos explícitos, manteniendo rechazo de endpoints inesperados. Leer log completo del job fallido, concentrar cambios y aprovechar evidencias no afectadas. No repetir auditorías ni Codex si el problema está delimitado a verificadores.

Siguiente puerta: SQL candidato completo en ventana controlada, verificar preflight/ACL/objetos y conservación de datos, luego Render y QA humana focalizada, con autorización previa vigente. SEC07 permanece cerrado. BT-PLAN-LIMITS-01 sigue a continuación con registro por enlace, correos/documentos y móvil antes de incorporar Ignacio. Esta actualización es exclusivamente documental [skip render]; no se ejecutan SQL, despliegues ni cambios de permisos. Auto-Deploy OFF verificado previamente, no se certifica una nueva lectura en esta actualización.

---

## 26/11/2026 — BT-PILOT-FIX-01-CI-FINAL: precisión del verificador UX persistente

Run [45906714771](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45906714771), job 140205091580: SHA base `7707e775bac5ba2e217a98a17c6899f5305ee2bf`, bytes PDF iguales; contador global 26 frente a 24. La inspección identifica `QuotePanel.tsx:157–181` (isActive al visitar Informes), `repository.ts:245` (orders.recentOrders(true)) y `cp04Repository.ts:90–110` (GET /rest/v1/work_orders, luego GET /rest/v1/vehicles). Son lecturas intencionales del selector CP05, no una excepción global ni una regeneración PDF demostrada. Se conserva la revalidación de permisos y se verifica la hipótesis mediante traza HTTP sintética explícita en la CI siguiente.

Único cambio técnico: `scripts/verify-ux-persist.cjs` espera el selector CP05 listo, separa navegación de reapertura, exige exactamente ambos GET con filtros de taller, vigencia, límite y vehículos asociados; cero lecturas de negocio adicionales al volver a CP04 y reabrir, SHA-256 idéntico y cero escrituras. No se modifican app, fixtures compartidos, SQL, Auth/RLS, dependencias ni workflows. Sintaxis del candidato comprobada y 10/10 casos sintéticos del nuevo verificador (incluyendo rechazo de lecturas extras, taller/IDs/filtros incorrectos). No Playwright local: el entorno no dispone del árbol/dependencias y no resuelve GitHub; la confirmación de tráfico y el cierre oficial quedan sujetos a Actions del nuevo SHA.

Evidencia previa comprobada: [CI focalizada 45905671364](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45905671364) SUCCESS servidor y ambos motores; [CI general 45906714707](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45906714707) SUCCESS Web/iOS PWA y Android; LIVE-FIX-01 Chromium/WebKit SUCCESS en run 45906714771. Render Auto-Deploy OFF comprobado antes de publicación. No declarar CI-FINAL cerrado hasta evidencia verde del nuevo commit; SQL y Render corresponden a Dirección Técnica tras la puerta CI, preflight y recuperación vigente. Preservar BT-PLAN-LIMITS-01 y SEC07 cerrado; sin nueva ejecución Codex ni operaciones productivas.

---

## 26/11/2026 — BT-PILOT-FIX-01: integración autorizada, CI pendiente

El titular autorizó continuar revisión, integración, CI y posterior instalación/despliegue sujetos a puertas técnicas. Se transfirieron 49 archivos desde el delta privado y GitHub reconstruyó exactamente el árbol candidato 4d2ab82bcc1172f08b0b646432cd83b3a405708d, con base funcional 6691a8d4 y anotación 9fe4602. SHA-256 independiente de 8 archivos críticos PASS; manifiesto completo de evidencias no recalculado por límite de llamadas (Codex reportó PASS). Se verificó árbol completo de código, no se publican evidencias privadas. El único cambio técnico adicional respecto del candidato es activar CI focalizada automática al cambiar sus archivos propios; conservar workflow manual, mismo runner/aserciones y ambos motores. Las decisiones de BT-PLAN-LIMITS-01 y el checkpoint posterior se preservan. No declarar CI, SQL, LIVE ni aceptación humana aprobados hasta comprobarlos. Auto-Deploy OFF comprobado en Render antes de publicar. SQL primero tras CI, preflight y recuperación vigente; frontend después. Sin nueva ejecución Codex, no reabrir SEC07. [Checkpoint del candidato](docs/checkpoints/CHECKPOINT_BT_PILOT_FIX_01_20261126.md).

---

## 26/11/2026 — BT-PLAN-LIMITS-01 y piloto completo con clientes reales (decisión del titular)

**Nuevo bloque obligatorio después de BT-PILOT-FIX-01, antes de incorporar BIOMOTORS.** Solo decisión documental; no implementación ni activación.

| Capacidad | Básico (gratis) | Plus (USD 5/mes) | Full (USD 15/mes) |
|---|---|---|---|
| Clientes | Máximo 5 | Sin límite comercial previsto | Sin límite comercial previsto |
| Creación/edición de borradores de cotización | Sí | Sí | Sí |
| Acceso al documento final de cotización | 1 cotización por 48 horas | 10 descargas semanales | Sin límite comercial |
| Inspección multipunto | Desactivada | Habilitada | Habilitada |
| Descargas PDF multipunto | 0 | 10 semanales | Sin límite comercial |
| Correos transaccionales del taller | 0 | 10 envíos semanales | Sin límite comercial |
| Registro de clientes por enlace | No | Sí | Sí |
| Mecánicos incluidos | 0 | 4 | 8 |

Básico: antes de conceder el primer acceso a un PDF final (vista previa limpia, descarga, impresión u otra vía), validar y consumir el cupo en servidor; no permitir visualizar documentos finales adicionales ni exponer sus bytes, enlaces directos o rutas alternativas. Cotizaciones adicionales siguen editables como borrador interno, con marca de agua grande, centrada, semitransparente, integrada en cualquier representación restringida: **BORRADOR — NO VÁLIDO COMO COTIZACIÓN**, con aviso DOCUMENTO NO EMITIDO. Mantener identidad R2; no entregar PDF limpio, impresión ni exportación de borrador que eluda la restricción. No prometer impedir capturas de información ya visible. Conservar los originales históricos y distinguir derechos de lectura histórica de acceso/exportación de documentos; definir reconsulta y reintentos del documento autorizado sin duplicar consumos. Flujo Básico debe permitir recepción/OT y cotización limitada sin exigir multipunto. Plus y Full sujetos a sus roles y límites efectivos, no a la licencia personal.

Criterios técnicos propuestos: ventana móvil de 48 h para Básico y semanas lunes 00:00 America/Santiago para Plus, tres contadores separados compartidos por taller, sin acumulación, operaciones exitosas/idempotentes, transacciones/concurrencia, estados pendientes/fallidos y auditoría; precisar semántica de descargas repetidas, cómputo de correo por envío comercial aceptado por proveedor y reintentos antes de implementar. No contar emails Auth del sistema como consumo comercial. Full sin cuotas comerciales de esas tres operaciones, manteniendo protección antiabuso. Aplicar a web/PWA/Android, servidor y Storage/Edge; evitar bypass por preview, generación local del PDF, impresión, URL o API. Conservar aislamiento, históricos y reglas de revocación. El helper piloto existente exige Full manual permanente; separar capacidades legítimas por plan en este bloque sin abrir autorización indiscriminada. Mantener SEC07 cerrado.

**Orden vigente antes de Ignacio:** (1) BT-PILOT-FIX-01, revisión/CI/SQL/deploy autorizados y aceptación focalizada; (2) BT-PLAN-LIMITS-01; (3) logos privados por taller y cobertura de respaldo; (4) BT-REG-02 REAL / BT-REQ-REG-VEH-01, registro autónomo de cliente/vehículo/motivo mediante enlace seguro y solicitud revisada por taller; (5) CP05 correo y BT-COM-01, activar Resend con remitente verificado, cotización, informe y constancia final, revisión de destinatario, consentimientos, historial y reintentos; (6) BT-MOBILE-02A–D, experiencia Android nativa e iPhone PWA y QA física; (7) incorporar Ignacio y dos mecánicos, validación de operación con clientes reales. No postergar registro por enlace ni correo/documentos al marketing. Pagos, prueba comercial, facturación y captación quedan fuera hasta cerrar el piloto. Reutilizar componentes y contratos existentes. No modificar producción ni iniciar bloques adicionales mientras la entrega activa esté pendiente de revisión y autorización.

[Checkpoint de decisión y recepción](docs/checkpoints/CHECKPOINT_BT_PLAN_LIMITS_01_ROADMAP_20261126.md).

---

## 26/11/2026 — BT-PILOT-FIX-01, once correcciones candidatas

Delta consolidado privado: guardas de revocación CP04 y de inspecciones finalizadas; reactivación auditada con cupos; continuidad de taller/pantalla y de invitaciones confirmadas; retorno de Configuración; kilometraje chileno; cabecera/detalle compactos sin rediseñar multipunto; visor PDF modal; crear/recuperar cotización separados; lenguaje de guardado sin proveedor ni éxito falso. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_PILOT_FIX_01_20261126.md).

Base funcional `6691a8d4e4eb10e372e6d4233c8f43a2ea1c570e` más anotación obligatoria `9fe4602a7337c0ca3b21c8db417f82f179832094`. SQL incremental y reversión SOLO candidatos. Servidor aislado: 22 comprobaciones PASS. Unitarias focalizadas: 48 casos distintos PASS (11 iniciales y 40 de Auth, tres compartidos). Chromium 1440/390 focalizado PASS; TypeScript y builds/fronteras público/privado PASS. WebKit BLOCKED_ENVIRONMENT, pendiente CI oficial, sin intentos de descarga. Entrega exclusiva DTK-ERR-056; no push oficial, cambios alojados, migraciones, despliegues ni SEC07. BT-MOBILE-02 no iniciado. Integración y aplicación requieren revisión/autorización independiente de Dirección Técnica. Las anotaciones siguientes son historia.

---

## 26/11/2026 — BT-UX-SAVE-COPY-01: lenguaje de guardado para usuarios

Titular solicita eliminar en toda la interfaz las menciones técnicas repetitivas de guardado en Supabase. Incorporar como incidencia 11 del bloque consolidado BT-PILOT-FIX-01. En todas las pantallas y roles visibles (escritorio y web/PWA móvil), sustituir confirmaciones de persistencia como «Guardado en Supabase», «34/34 componentes guardados en Supabase» o similares por «Guardado correctamente», manteniendo el contador de componentes cuando corresponda. Los textos de sincronización/autoguardado deben ser claros, sin mencionar proveedores internos innecesariamente. No mostrar éxito si la escritura no fue confirmada: conservar estados reales de guardando, pendiente de sincronización, borrador local, fallo y reintento; conservar distinción entre guardado y revisado, avisos de seguridad, registros técnicos y trazabilidad interna. No alterar lógica de persistencia, backend, datos ni permisos por este cambio de lenguaje. Revisar textos visibles, no reemplazar globalmente identificadores Supabase ni documentación técnica. Aplicar el mismo estándar en BT-MOBILE-02 cuando se implemente. Criterio: confirmaciones consistentes y verificadas en desktop/móvil, sin falsa confirmación de guardado. Esta anotación es documental; no se implementa ni despliega ahora.

---

## 26/11/2026 — QA real: restitución Full confirmada; bloque consolidado siguiente

Titular confirma recuperación de Full y 8 cupos. Postflight Supabase de solo lectura confirma suscripción full/active/lifetime, operaciones, agenda y archivo habilitados, 1 mecánico activo, 1 OT y 1 entrega conservadas en taller piloto. Revocación parcial: cambio de plan y cupos PASS, brecha de escrituras CP04 pendiente; no declarar aceptación final. Siguiente: bloque BT-PILOT-FIX-01, entrega privada consolidada de las once incidencias del checkpoint (prioridad servidor para revocación, cierre de OT y reactivación; después ocho UX acotadas). Mantener reglas Básico/Plus/Full y aislamiento, probar con datos sintéticos, preservar registros e históricos, no instalar SQL ni desplegar sin autorización específica. Luego validar recuperación/denegación focalizada, logos y BT-MOBILE-02 antes de incorporación de Ignacio. No repetir SEC07 ni suites históricas por rutina.

---

## 26/11/2026 — QA real: cierre de recorrido y brecha de revocación CP04

Titular confirmó recorrido PC terminado, desactivación y reincorporación del mecánico por nueva invitación exitosas. Revocación Full observada: ambas licencias efectivas Básico, 1/0 cupos, nuevas reservas bloqueadas, membresía conservada. Supabase en solo lectura confirmó suscripción full/revoked, OT de prueba ready, entrega registrada y 1 mecánico activo. Mecánico reporta controles multipunto editables después de revocar; no se ha comprobado una escritura nueva persistida durante la revocación. Inspección de políticas/triggers productivos confirma que cp04_findings_insert/update y guardas existentes no comprueban licencia; INSERT exige orden no closed y guard de actualización solo protege determinados campos en closed. No declarar revocación completa PASS. No modificar datos históricos para comprobar.

**Prioridad antes de incorporar a Ignacio:** BT-PLAN-REVOCATION-CP04-01, guardas de escritura de inspección y revisión focalizada de otras operaciones premium CP03/CP04 directas; aplicar política comercial por plan y taller, conservar lecturas históricas autorizadas, no romper flujo Básico permitido ni talleres previos, no depender solo del frontend. BT-FLOW-CLOSE-01: ready/entrega registrada en solo lectura para mecánico, proteger servidor y cliente; eventual retorno a reparación autorizado/auditado solo cuando sea compatible con la entrega y expediente inmutable; no reabrir entregas históricas silenciosamente, conservar observaciones históricas y distinguir seguimiento posterior legítimo. BT-UX-MECHANIC-REACTIVATE-01: reactivar membresía desactivada directamente desde Configuración con confirmación, cupos/plan/roles y validación servidor, auditoría y conservación de identidad/historial; no duplicar cuenta ni exigir invitación nueva. Agrupar estas tres incidencias con siete UX anteriores, priorizar guardas de servidor y pruebas focalizadas antes de alta de Ignacio. Recuperar Full de prueba desde panel del creador y verificar estado, cupos y datos; no activar cambios SQL sin autorización. Sin nueva auditoría general SEC07.

---

## 26/11/2026 — QA real del taller piloto (en curso)

LIVE-FIX-01 integrado en `9381d103f8b32c56e535b3085c8938843c0c79f1`, CI 5/5 SUCCESS incluyendo nueva regresión Chromium/WebKit; Render dep-dc49raeq1p3s73dbmleg LIVE, luego titular habilitó VITE_BT_PLAN04_WORKSHOPS_ENABLED y confirmó interfaz activa. MFA, Full permanente, creación de taller propio, identidad comercial persistente, registro móvil y aceptación de mecánico (1/8 activos, 0 reservas) verificados en QA real. Activación individual de operaciones, agenda y archivo autorizada y verificada en Supabase 21:24 UTC, sin alterar los dos talleres previos. No implica aceptación completa.

Pendientes agrupados: BT-UX-SESSION-01 (restaurar taller/pantalla con revalidación servidor), BT-UX-NAV-01 (navegación Configuración), BT-UX-INVITE-01 (continuidad invitación tras confirmación de registro), **BT-UX-KM-01** (kilometraje chileno: 120.000 rechazado, 120000 aceptado por titular; normalizar separadores de miles sin reinterpretar decimales ni datos inválidos, mostrar validación explícita). BT-UX-INSPECTION-01 (maquetación del detalle técnico multipunto: textos de guardado/estado y textarea comprimidos o superpuestos; reorganizar filas compactas premium R2 con separación, alineación uniforme, textarea que crece según contenido con límite razonable, controles legibles en escritorio y móvil; evitar tarjetas altas por componente. Alcance rectificado por titular: revisualizar SOLO el bloque informativo superior señalado (resumen de inspección registrada, orden real, título/instrucciones, volver a orden, contador guardados y leyenda). NO rediseñar la grilla, familias, marcas X, colores, distribución ni lógica multipunto; conservar únicamente el ajuste compacto del detalle técnico previamente solicitado). BT-UX-PDF-PREVIEW-01 (visor del PDF de inspección: abrir modal amplio centrado en pantalla, responsivo, visualización legible, scroll y cierre; conservar documento original y flujo de borrador/no enviado). BT-UX-QUOTE-ACTIONS-01 (separar Crear cotización como CTA superior y Recuperar borrador de la OT debajo del selector; respetar contrato vigente de OT, borrador único e idempotencia, sin duplicar registros). QA real PC↔Android web: misma OT y 34 estados visibles desde mecánico; cambio de inspección desde Android confirmado visible en PC por titular, PASS bidireccional. Ocultar Nueva recepción al rol mecánico sin permiso en bloque móvil. Registrar y resolver juntos tras completar QA multiusuario; no repetir suites históricas, ni Codex por cada incidencia. [Checkpoint QA real](docs/checkpoints/CHECKPOINT_BT_PILOTO_QA_REAL_20261126.md). Las notas anteriores se conservan como histórico.

**Nuevo bloque prioritario BT-MOBILE-02:** Android nativo Expo + iPhone PWA, misma experiencia premium y funcional por rol, reutilizar backend y base existente, QA física en ambos antes de entrega móvil definitiva a Ignacio. Ver alcance completo en [roadmap.md](roadmap.md). No iniciar ni desplegar por esta anotación.

---

## 26/11/2026 — BT-PLAN-04BC-LIVE-FIX-01, candidato privado

Cuenta personal accesible desde el menú aun con membresías; licencia personal y plan efectivo del taller consultados por separado al servidor. Creación con RPC existente, cambio autorizado de taller y borradores aislados; Básico neutro, Plus azul y Full con corona dorada. Invalidación tras mutación confirmada del creador y reconsulta automática, sin conceder permisos desde la UI. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_LIVE_FIX_01_20261126.md).

Base `dab762c0a9bb183a236599822f544485dbcfce31`. Regresión SQL aislada PASS, 9 unitarias focalizadas PASS, Chromium 1440/390 PASS, TypeScript y bundles público/privado con fronteras PASS. WebKit BLOCKED_ENVIRONMENT y CI oficial pendientes; no repetir suites históricas ni intentar descargas. Sin SQL productivo/migraciones, permisos/RLS, dependencias, respaldos ni SEC07. Solo delta privado DTK-ERR-056; sin push oficial, despliegue ni cambios en producción. Integración y aceptación alojada requieren revisión de Dirección Técnica. Las notas siguientes son históricas.

---

## 26/11/2026 — BT-PLAN-04BC LIVE; instalación técnica completada

CI oficial 5/5 SUCCESS en dc056b1620398e050c0d00f7d96abd88efec0684. [SQL instalado](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_SQL_INSTALADO_20261126.md): cinco migraciones registradas, 13 PDF conservados y guardas de licencia instaladas. Edge workflow [45884708021](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45884708021) SUCCESS, marcador BT_PLAN04BC_CP05_DEPLOY_SUCCEEDED, paquete reproducible y JWT true; CP05 v10 ACTIVE, Final Archive v7 y Owner Onboarding v8 sin cambios. Render dep-dc48l50u01pc73f6r5tg LIVE en 05bb77fddf236f5eea966d393dd3cef505a8f149 (solo documentación adicional sobre SHA CI aprobado), finalizado 19:38:22 UTC; Auto-Deploy OFF confirmado. [Checkpoint LIVE](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_LIVE_20261126.md).

Cierre de instalación técnica, no aceptación funcional alojada ni alta de Ignacio. Siguiente: QA humana focalizada con cuenta existente, MFA real del creador y alta/licencia/activación puntual de BIOMOTORS bajo autorización correspondiente. No conceder licencias ni habilitar cuentas reales automáticamente. Logos, correo externo y pagos permanecen fuera del alcance; SEC07 cerrado, sin nuevas ejecuciones Codex. Mantener históricos y no repetir suites por rutina.

---

## 26/11/2026 — BT-PLAN-04BC SQL instalado; Edge pendiente

CI oficial 5/5 SUCCESS en dc056b1620398e050c0d00f7d96abd88efec0684, incluido WebKit. Titular autorizó hasta Render, confirmó ventana sin editores y My Workspace; S5B restaurado, 13 PDF verificados, snapshot 19:27:31 UTC. Preflight sin cambios posteriores detectados en datos comerciales/Auth/Storage consultados; cuatro firmas previas coincidentes y Auto-Deploy OFF comprobado. Cinco migraciones aprobadas aplicadas en orden y verificadas en historial: 20261126192950 bt_plan04b_workshops, 20261126192959 bt_plan04c_mechanics, 20261126193003 bt_plan04bc_pilot, 20261126193008 bt_plan04_cp05_branding, 20261126193013 bt_plan04bc_revocation_delta.

Postflight: 5 tablas privadas con RLS/FORCE y sin SELECT anon/authenticated; RPC nuevas sin EXECUTE anon, tres auxiliares privados sin EXECUTE anon/authenticated/service_role. Guardas de licencia presentes, dos talleres/13 objetos conservados, cero licencias/invitaciones/altas y cero bucket branding. Advisor: sin ERROR, INFO de RLS privada sin políticas y WARN por RPC SECURITY DEFINER autenticadas intencionales y protección de contraseñas filtradas deshabilitada; no equivale a nueva auditoría integral. [Checkpoint SQL instalado](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_SQL_INSTALADO_20261126.md). Edge CP05 aún v9, Final Archive v7, JWT true según consulta previa. **Siguiente: titular ejecuta workflow manual [PLAN04BC Edge](.github/workflows/bt-plan04bc-edge-manual.yml) con DESPLEGAR_PLAN04BC_CP05; comprobar éxito y versión/JWT antes de Render.** Conector GitHub no dispone de dispatch. Autorización vigente; no repetir CI/SEC07 ni activar logos, pagos, correo, registro real o talleres reales.

---

## 26/11/2026 — BT-PLAN-04BC-CI-FIX-02, delta con WebKit pendiente

Simuladores CP04/CP05 y auditorías adaptados al POST de lectura de capacidades, con validación exacta de actor/taller y separación de escrituras comerciales. CP04, doce F01–F06, CP05, persistencia Chromium y Auth R1 final PASS local. Las dos ejecuciones WebKit quedan BLOCKED_ENVIRONMENT: navegador ausente y descarga oficial 403. Dirección Técnica dispone validar WebKit en CI oficial; no repetir descargas, buscar alternativas ni cambiar red. No declarar verde el workflow completo ni sustituir WebKit. [Checkpoint CI-FIX-02](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_CI_FIX_02_20261126.md).

Base `f549b0846bdd50bb16d223f5adb279e2fa9915c1`; entrega exclusiva por DTK-ERR-056 a revisión privada con WebKit BLOCKED_ENVIRONMENT, pendiente de CI oficial por instrucción de Dirección Técnica. Chromium completado; no repetir pruebas aprobadas. Sin lógica productiva, SQL, RLS, permisos, workflows ni dependencias modificados; laboratorio SQL aprobado no repetido, sin respaldos ni SEC07. No push oficial ni cambios alojados o de red. Logos, correo, pagos y cuentas reales OFF.

---

## 26/11/2026 — BT-PLAN-04BC-CI-FIX, candidato privado

Corrección exclusiva de preparación del laboratorio histórico PLAN04 (dependencias Agenda/FLOW-FIX-01) y simulador Auth R1 (RPC de capacidades por POST exacto con método, payload, actor y taller verificados). Laboratorio SQL afectado y ejecutor Auth en sus dos modalidades CI PASS local; sintaxis e integridad verificadas. Sin modificar lógica comercial, Auth productivo, SQL aprobado, RLS ni permisos. [Checkpoint CI-FIX](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_CI_FIX_20261126.md).

Base oficial `6c52420b30121341c87db4323ad9cf2ae825febf`; entrega solo por DTK-ERR-056 a revisión privada. No repetir 122 unitarias, 51 SQL, 25 de revocación ni visuales ajenos. CI remota corregida pendiente de integración por Dirección Técnica; no push oficial ni cambios alojados. Respaldo integrado con 13 PDF actualizado/restaurado y cotejado con Supabase según Dirección Técnica; no se reejecutó ni se reabrió SEC07. No activar migraciones/despliegues, logos, correo, pagos ni cuentas reales desde este bloque.

---

## 26/11/2026 — PLAN-04BC-PILOTO-01 y delta integrados

Autorización del titular para integración, SQL y despliegue coordinado, sujeto a las puertas técnicas. Candidato final 1396496df4f6acad591cc13ce83dc891a5610026, árbol f625fab344444916187f805a61ed784e4adf9b24 reconstruido exactamente; commit oficial ecdfe58386165a39826249bb8a6b68f3965cdaa6. 30 archivos, pruebas del candidato 122 unitarias/51 SQL y delta 25 focalizadas reportadas; no reejecutadas por Dirección Técnica. El delta conserva lectura histórica y bloquea escrituras premium tras revocación de Full para talleres gestionados. CI del commit integrado pendiente. No publicar evidencias privadas.

Preflight de solo lectura: cuerpos de tres autorizadores y preparación CP05 coinciden con guardas candidatas; 04B/C aún ausentes, dos talleres, cero licencias, cero MFA verificado, 13 PDF privados vs 11 del último respaldo reportado. Antes de SQL, confirmar respaldo integrado vigente (nuevos documentos), ventana sin editores y CI. Workflow manual CP05 preparado para el SHA fijo; no ejecutarlo hasta confirmar las cinco migraciones en orden. Final Archive permanece en v7. No activar logo, billing, correo externo, registro real ni talleres reales automáticamente. SEC07 no reabierto.

---

## 26/11/2026 — BT-PLAN-04BC, delta de revocación

Corrección focalizada sobre `5dff5465e46b2903ddabaef4505cefb1c6be0131`: licencia Full vigente y sincronizada comprobada en las escrituras del piloto desde servidor, además del rollout. Revocación con taller todavía habilitado bloquea Agenda/CP05/FLOW/archivo sin borrar históricos ni miembros y conserva lectura autorizada de originales. [Checkpoint del delta](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_REVOCACION_20261126.md). 25 comprobaciones focalizadas; sin repetir 122 unitarias, 51 SQL ni visuales completos.

Solo delta por DTK-ERR-056 a revisión privada, con migración incremental candidata posterior a las cuatro anteriores. No push oficial, SQL alojado ni cambios productivos. Identidad visual, contratos base CP03/CP04 y piloto legacy QA conservados. SEC07 cerrado, correo y Auto-Deploy OFF; logos/bucket y FLOW-UX-01-R2 siguen pausados. Esta nota corrige exclusivamente la relación licencia/autorización operativa de la entrega inicial.

---

## 26/11/2026 — BT-PLAN-04BC-PILOTO-01, candidato consolidado privado

Alta de taller/licencia Full permanente y equipo 04B/04C reutilizados; autorización operativa por taller desde servidor en lugar de UUID QA; perfil comercial textual para nuevas emisiones compatible con FLOW-FIX-01 y Agenda. Logo/bucket y plantillas propias OFF hasta confirmar recuperación segura en S5B. 122 unitarias pertinentes, 51 SQL aisladas, navegador 1440/390, TypeScript, builds y paquete Edge offline PASS. Incidencias de fixtures/selectores registradas, sin repetir suites históricas ni respaldos. [Checkpoint consolidado](docs/checkpoints/CHECKPOINT_BT_PLAN_04BC_PILOTO_01_20261126.md).

Base `6f63bbdea12dbfa73b24eec43c055bbbcddb50a3`, única rama local main; entrega solo por DTK-ERR-056 a revisión privada. Sin push oficial, cambios en Supabase/Render, SQL alojado, cuentas/licencias reales, pagos, correo o despliegues. Integración, MFA real, alta de Ignacio y activación puntual de BIOMOTORS requieren autorizaciones posteriores del orden documentado. SEC07 cerrado, FLOW-FIX-01 LIVE conservado, Auto-Deploy OFF y FLOW-UX-01-R2 pausado. Las entradas siguientes son historia.

---

## 26/11/2026 — BT-FLOW-FIX-01 LIVE y aceptación del propietario

Cierre autorizado. Edge CP05 v9 y Final Archive v7 ACTIVE, JWT conservado, workflow manual 45855550767 SUCCESS. Migración 20261126160911 bt_flow_fix_01_text_validation aplicada, preflight 16/16 y verificación 8/8 cuerpos y 8/8 CHECKs, fingerprint de seguridad sin cambios; 11 objetos privados presentes. Render dep-dc45jrd9el5s73a9pjf0 LIVE en 04d922c9961cbd4fee23572a81e2efe6ecd6e4de. El propietario aprobó la etapa y aportó captura del borrador multipunto visible; las otras dos mejoras no tienen comprobación humana individual aportada. Aceptación general registrada sin atribuir evidencia inexistente. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_FLOW_FIX_01_20261126.md). SEC07 permanece cerrado.

Siguiente: BT-PLAN-04B. El candidato SQL y frontend de alta de taller existen desde 17/11; no reconstruir. Revisar compatibilidad con catálogo actual, gates, licencias y acceso guiado multiempresa; 04A instalado, MFA real pendiente. 04C/branding y habilitación del taller piloto requieren pasos autorizados separados. No crear cuentas de terceros, conceder planes reales, activar gates ni migrar sin autorización específica. Pagos y correo externo OFF; Auto-Deploy OFF. Auditoría independiente en curso según titular; conservar alcance y distinguir hallazgos P0 de mejoras comerciales.

---

## 26/11/2026 — S5B integrado: cierre operacional

Según informe de Seguridad y aceptación del titular, se corrigió el fallo recurrente de validación local y se instaló el respaldo semanal integrado PostgreSQL + Storage mediante el acceso directo existente. 18/18 pruebas sintéticas y nueva ejecución real PASS reportadas; restauración técnica y 11 PDF verificados. Development Toolkit v1.1.4, commit b3386e1be44028359f1822d888a618ac77289582, documentación de cierre comprobada. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_S5B_INTEGRADO_20261126.md).

SEC07 permanece cerrado en su alcance aprobado. No repetir respaldo/restauración para documentar. Los cambios del ejecutor son locales, no incorporados al repositorio oficial. No equivale a DR integral ni paridad de seguridad; apertura visual del último conjunto automático no certificada. El respaldo previo recuperado sí tiene apertura 11/11 reportada. Pendiente BT-FLOW-FIX-01: ventana sin editores y autorizaciones específicas para Edge, SQL y frontend en ese orden. CI del código 2585e1fb7f8499bf5d95537ba28c9fb5f2b47e71: 5/5 PASS. No activar producción por esta anotación.

---

## 26/11/2026 — BT-FLOW-FIX-01 integración autorizada

Candidato 8a5b573f99aae7e145398060c49f9b06d03a1dba, transferencia privada 27f0a3f1c6f57a400066726a9d46f6ddffb3bbf6, base oficial f3f512f89b05fece5adb19bafbfc4bf2770e6153. Dirección Técnica revisó las tres correcciones y el propietario autorizó su publicación en main. CI pendiente. Los 26 archivos no documentales deben coincidir por blob con el candidato; cuatro documentos incluyen notas de integración. Evidencias privadas no publicadas. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_FLOW_FIX_01_20261126.md).

No aplicar SQL, Edge ni desplegar frontend sin autorización específica. Orden: verificar vigencia del respaldo y ventana sin editores, cotejar definiciones instaladas, desplegar Edge compatible, aplicar migración incremental transaccional, desplegar frontend y recargar sesiones. La reversión propuesta no cubre automáticamente todos los posibles registros incompatibles con mínimos previos (por ejemplo condiciones vacías o explicación breve de pendientes). No ejecutar rollback automático después de habilitar textos breves; conservar lectores compatibles y corregir hacia adelante. Sin reabrir SEC07 ni repetir suites históricas por rutina. Auto-Deploy OFF y correo OFF. QA humana focalizada pendiente. Anotaciones anteriores históricas.

---

## 26/11/2026 — BT-FLOW-FIX-01 candidato para revisión privada

PDF multipunto original recuperado en inspección guiada; mínimos arbitrarios eliminados de textos operativos sin debilitar máximos/confirmaciones; cierre conserva pantalla con los tres originales privados y correspondencia estricta de OT/revisión. Migración incremental de ocho funciones y ocho CHECKs basada en metadatos instalados, con guard de deriva y rollback condicionado; no aplicada. Validación local: 6 unitarias, 21 SQL aisladas, 6 escenarios de navegador, TypeScript, builds público/privado y empaquetadores oficiales PASS. [Detalle y orden de activación](docs/checkpoints/CHECKPOINT_BT_FLOW_FIX_01_20261126.md).

Solo transferencia privada por DTK-ERR-056. NO PUSH oficial, DEPLOY ni cambios alojados. Auto-Deploy/correo OFF, R2 pausado, históricos intactos. Pendientes revisión humana y autorización independiente de SQL, Edge y frontend; sesiones antiguas deben recargarse antes de admitir textos breves. Las entradas anteriores conservan carácter histórico.

---

## 26/11/2026 — BT-FLOW-NEXT-02 integración autorizada

Centro de operaciones multiatención: candidato original 539de905e90e4ff17d797498301e6b501d047d5e, corregido bb8385801d5340515092dac54d6c70a337f21de4, revisión privada bf183225ae8ba7ae13a67caab1fa55bf5e1e1db0. Dirección Técnica acepta los tres ajustes de acceso al Inicio, invalidación de autoridad y recuperación del borrador sin OT. El propietario autoriza publicación en main; CI pendiente. Despliegue requiere autorización específica. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_02_20261126.md).

Conservar el alcance de piloto QA: no habilitar otros talleres ni edición concurrente de la misma OT. Aceptación visual y recorrido autenticado de tres atenciones pendientes. No certificar QA alojada con fixtures; no reabrir SEC07 ni repetir respaldo por rutina; vigencia del conjunto consolidado sujeta a cambios de datos. Auto-Deploy OFF confirmado; correo OFF y restricciones de aprobación/cotejo conservadas. No publicar capturas, manifiestos ni paquetes privados. Siguiente: CI, autorización de despliegue y aceptación humana. Las anotaciones anteriores conservan su carácter histórico.

---

## BT-FLOW-NEXT-02 — corrección focalizada previa a integración (26/11/2026 Chile)

Delta sobre candidato `539de905e90e4ff17d797498301e6b501d047d5e`: Inicio original
para contextos excluidos por canOpen; suscripción/invalidez inmediata de OperationsCenter
por sesión/rol/taller/autoridad, con descarte de respuestas tardías; recuperación del
borrador montado desde Inicio aun sin OT. FIX-ID, contratos y estilos R2 intactos.
Validación limitada a estos tres ajustes: once pruebas focalizadas, dos escenarios de
navegador sintético y TypeScript. Sin suites históricas, respaldos ni deploy.
[Delta y evidencia](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_02_20261126.md).
Transferencia solo a revisión privada, sin integración ni push oficial.

---

## BT-FLOW-NEXT-02 — candidato local para revisión privada (26/11/2026 Chile)

Centro de operaciones en Inicio autenticado sobre base `32869dbb581025b01e4738bc0b6901d12ab928e3`.
Lecturas paginadas por taller, evidencias compartidas del recorrido, búsqueda/filtros,
retoma por identidad y alta independiente reutilizando FIX-ID. No nuevo SQL/Edge,
infraestructura ni navegación global. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_02_20261126.md).
Transferencia autorizada solo a `bytetorque-review/BT-FLOW-NEXT-02` mediante DTK-ERR-056;
NO PUSH oficial/DEPLOY ni cambios alojados. Correo OFF, Auto-Deploy OFF, R2 de eliminación
aprobación pausado. Mantener un editor por OT; QA humana y aceptación visual pendientes.

---

## 26/11/2026 — BT-FLOW-NEXT-01 integración aprobada, pendiente de CI y deploy

El propietario autoriza integrar el candidato definitivo y mantener el repositorio oficial público temporalmente. No autoriza despliegue ni cambios alojados. Business comunicó PASS definitivo B05 e integridad del candidato; respaldo consolidado cifrado DB + Storage 6/6 PDF restaurados/verificados y abiertos por el titular, con alcance acotado, sin paridad de seguridad ni DR integral. El requisito de respaldo previo queda satisfecho sujeto a vigencia. No repetir SEC07, exportaciones ni suites locales por rutina. Auto-Deploy OFF confirmado en Render antes de integrar; correo OFF y FLOW-UX-01-R2 pausado se mantienen como restricciones. [Checkpoint de integración](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_01_INTEGRACION_20261126.md). Las entradas anteriores son historia, no autorizaciones vigentes.

Piloto controlado: un editor por OT, sin modificaciones concurrentes de una misma atención ni rutas alternativas que omitan el cotejo económico; aprobación vigente obligatoria y evidencia de inspección persistida válida; excluir visitas completamente vacías. No inventar hallazgos. Atomicidad hallazgo-partida no certificada. QA alojada, aceptación visual del propietario y piloto Ignacio siguen pendientes. Las 33 capturas de evidencia y los paquetes/logs privados permanecen en revisión privada; no transferir datos personales ni secretos. Priorizar reutilización de Toolkit y ejecutores aprobados. No subir respaldos ni credenciales.

**Siguiente:** comprobar CI de la integración, pedir autorización específica de despliegue Render y luego aceptación humana alojada. No activar módulos adicionales.

---

## 25/11/2026 — BT-FLOW-NEXT-01-R1-FIX-ID

Corrección puntual autorizada de B05 sobre la huella visual `59e5a2c0325b34a5d15b676b1ca10a84dac3df9373ee18b2e3404a5a0fbc761d`. La identidad efectiva de la OT se comunica desde la lectura confirmada al contexto de navegación. Retomar conserva la instancia y sus borradores; una nueva entrada usa una identidad de instancia independiente cuando las guardas lo permiten. Se protegen los cambios internos de atención y se ignoran las notificaciones de instancias obsoletas. [Checkpoint FIX-ID](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_01_R1_FIX_ID_20261125.md).

Validación focalizada de las secuencias solicitadas, aislamiento de escrituras, respuestas tardías, TypeScript y compilaciones pertinentes. Las aceptaciones previas B01–B04 para el piloto y R2 técnico comunicadas por Dirección Técnica se conservan en su alcance. Las restricciones productivas y la evaluación pendiente de atomicidad siguen vigentes.

## 25/11/2026 — BT-FLOW-NEXT-01-R1, corrección local tras NO-GO

B01–B05 corregidos sobre el candidato existente. La cotización usa un puerto limitado a la OT activa, las inspecciones parciales conservan sus resultados originales, el alcance requiere cotejo explícito y las escrituras dependientes consultan precondiciones vigentes. La navegación mantiene el recorrido y sus borradores montados. Validación final focalizada de 80 pruebas, Chromium 1366/390 y builds público/privado con TypeScript. Candidato para revisión independiente, sujeto al alcance y límites del [checkpoint R1](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_01_R1_20261125.md).

El cotejo de alcance es una confirmación operativa en memoria por conjunto de evidencias, adicional a la aprobación persistida. La asociación económica entre hallazgos y partidas y la atomicidad de esa asociación no existen en los contratos actuales. Respaldo diferido y restricciones productivas vigentes. La carpeta original de revisión BT-FLOW-NEXT-01 se conserva.

## 25/11/2026 — BT-FLOW-NEXT-01 candidato local

Implementación autorizada de continuidad con control de avance, espacios completos de inspección y cotización, navegación tras lectura confirmada y reanudación por OT. Aprobación obligatoria vinculada a revisión vigente y contratos de Agenda conservados. Validación local consolidada y evidencia en [checkpoint BT-FLOW-NEXT-01](docs/checkpoints/CHECKPOINT_BT_FLOW_NEXT_01_20261125.md).

El propietario difiere el respaldo cifrado DB + Storage hasta finalizar este bloque funcional. El último conjunto permanece preservado y su vigencia está pendiente de actualización antes de otra intervención alojada que la requiera y del piloto real. Candidato local pendiente de revisión y autorización de publicación.

## 25/11/2026 — BT-AGENDA-01 SQL instalado OFF

El propietario autorizó expresamente continuar sin respaldo nuevo hasta la tarde. Excepción puntual: último conjunto DB+Storage verificado no incluye cuatro PDF posteriores; no se declara respaldo vigente ni recuperación completa. Actualizar conjunto cifrado esta tarde, incluyendo nuevos registros y objetos, sin repetir restauración SEC07. Migración registrada `20261125154009_bt_agenda_01_intake_and_scheduling_off`, desde candidato aprobado de `de599d539050225cb693f7af42830d89f67ca3ff` (DDL original, transacción del migrador, límites de espera). Postflight: 5 tablas RLS, recepción pública FORCE, 7 triggers, anónimo sin RPC, authenticated sin DML directo de recepción/fase, funciones anteriores inaccesibles a roles expuestos. 0 rollout, 0 planificadas, 0 recepciones; 4 OT, 4 cotizaciones, 1 manifiesto y 5 objetos PDF conservan sus conteos. Advisor INFO sin políticas de tablas privadas es intencional (acceso por RPC autorizadas), no se amplían permisos. Correo OFF. No se ha validado QA alojada.

**Siguiente inmediato:** ejecutar workflow manual [Agenda Edge](.github/workflows/bt-agenda-01-edge-manual.yml), confirmación `DESPLEGAR_AGENDA_EDGE_SQL_OFF_INSTALADO`, luego verificar versiones/JWT, desplegar frontend compatible OFF y habilitar solo taller QA. No se ejecutó workflow aún; no alterar secretos, datos históricos ni R2. Auto-Deploy OFF. Sin Codex.

---

## 25/11/2026 — Activación BT-AGENDA-01 autorizada, preflight SQL PASS; pendiente respaldo vigente

CI 5/5 SUCCESS en `de599d539050225cb693f7af42830d89f67ca3ff`, código visual aprobado. Propietario autoriza activación alojada secuencial exclusivamente QA. Lectura de PostgreSQL 17.11 confirma firmas CP05/EXP y dependencias, columnas y permisos esperados, Agenda ausente, cero emisiones pendientes, rollouts LIVE/REG/EXP exclusivamente QA y correo OFF. Hay tres objetos CP05 y dos de cierre; respaldo documentado 24/11 incluía un PDF, no cubre los cinco actuales. Antes de instalar SQL confirmar conjunto actualizado DB + Storage con el procedimiento existente; no repetir restauración SEC07 ni suites aprobadas. No se ha aplicado SQL ni desplegado.

Workflow preparado `.github/workflows/bt-agenda-01-edge-manual.yml`: manual, **no ejecutar antes de instalar y verificar migración con rollout OFF**. Checkout SHA fijo aprobado, hashes de fuentes y lockfile, npm ci, doble build de ambos paquetes y verificación de recursos/JWT, deploy secuencial CP05 y EXP sin tocar secretos. Confirmación DESPLEGAR_AGENDA_EDGE_SQL_OFF_INSTALADO. Conector GitHub sin dispatch; propietario lo ejecutará cuando se confirme SQL OFF. Posteriormente Render compatible OFF y activación exclusiva QA. Sin cambios funcionales, flags, Storage ni infraestructura alojada. R2 pausado.

---

## BT-AGENDA-01 — aprobación visual y publicación autorizada (25/11/2026, Chile)

El propietario aprueba visualmente `30d03fe6fc96e0c80fd68ae2ad5212289715d284`
y autoriza su publicación en main y las CI existentes. Implementación íntegra;
solo se actualiza documentación. Se conservan los resultados aprobados: 29 pruebas
focalizadas, 35 comprobaciones SQL/integración y 18 de navegador, sin repetirlas.
Agenda OFF (`VITE_BT_AGENDA_ENABLED=false`, rollout privado sin activar).
Orden futuro: respaldo/recuperación aprobados → SQL candidato nuevo → Edge CP05 y
archivo final compatibles, JWT verificado → frontend compatible OFF → autorización
expresa de rollout QA y flag de Agenda → QA humana alojada. Detalles y flags en
[checkpoint](docs/checkpoints/CHECKPOINT_BT_AGENDA_01_20261125.md).
Esta autorización levanta solo NO PUSH. NO DEPLOY/SQL alojado ni cambios de Supabase,
Render, Storage, secretos o variables. Correos OFF, R2 PAUSADO, originales intactos.
Auto-Deploy OFF. CI se informa por SHA; no se presume éxito mientras esté pendiente.

---

## BT-AGENDA-01 — candidato local integrado (25/11/2026, Chile)

Base confirmada `1161688e3c4ced40f5c9355140bd9faa9cfc52ba`, main único.
Entrega nueva: cotización anticipada CP05 sobre solicitud OT planificada, aprobación
LIVE-02 vigente, Agenda real con persistencia/RLS candidata, reagendamiento/cancelación,
recepción inmutable sobre la misma OT y continuidad CP04 → ejecución/entrega/expediente.
Diseño escritorio/móvil con AppShell R2 e indicadores desde servidor. Se conserva el
ingreso tradicional y la aprobación obligatoria; no se regeneran originales históricos.
[Checkpoint, validación, archivos y activación](docs/checkpoints/CHECKPOINT_BT_AGENDA_01_20261125.md).
`VITE_BT_AGENDA_ENABLED=false`; rollout SQL sin activar. Migración candidata nueva,
no aplicada. No ampliar el gate owner/admin+taller piloto del recorrido existente;
los demás ámbitos autorizados continúan en CP04 tras recibir. Una OT abierta por
vehículo se conserva; la idempotencia tradicional CP04 no se declara resuelta.
Pendientes aceptación visual, publicación/CI y autorización independiente de SQL,
alineación Edge y frontend, rollout QA y validación humana alojada. Reversión debe
conservar compatibilidad con solicitudes/recepciones, no volver a generadores antiguos.
SOLO LOCAL. NO PUSH/DEPLOY/SQL alojado/infraestructura/secretos/correos ni datos reales.
Auto-Deploy OFF. R2 PAUSADO. SEC07 y auditorías cerradas no se reabren.

---

## BT-PDF-UX-01-R1 — despliegue autorizado, CI 5/5 SUCCESS (25/11/2026 Chile)

Código aprobado y CI verificada en b00c0df1cdd5cf3410a1d1edc85bb0ecdbedb0a2. Edge bt-final-archive v4 ACTIVE verify_jwt=true antes del despliegue. Nuevo workflow manual [PDF UX-01](.github/workflows/bt-pdf-ux-01-manual.yml), confirmación DESPLEGAR_PDF_UX_01, checkout SHA aprobado fijo, npm ci, doble empaquetado reproducible, comprobación de hashes de recursos, manifiesto y JWT. El hash JS anterior pertenece a v4 y no se reutiliza; se registra la nueva huella generada por ambos builds del commit autorizado, sin afirmar una huella preexistente independiente. No hay modificación de secretos, SQL, flags, permisos, Storage ni archivos históricos; solo deploy de bt-final-archive cuando el propietario ejecute el workflow. Conector sin dispatch; pendiente ejecución humana, verificación versión/JWT, Render para alinear generador/assets del cliente y QA alojada de nuevos PDF. Auto-Deploy OFF. Correo OFF. R2 pausado. No repetir SEC07.

---

## BT-PDF-UX-01-R1 — aprobación visual y publicación autorizada (25/11/2026 Chile)

El propietario aprueba visualmente `cc3d0be758ceab3293523c8a9a78ee86e36e7aad`
y autoriza publicar en main el diseño íntegro existente y permitir CI. Se levanta
únicamente el NO PUSH de esta entrega; sin código adicional ni repetición de pruebas
locales aprobadas. Originales históricos intactos y R2 PAUSADO. Auto-Deploy OFF.
NO DEPLOY, NO SQL, NO desplegar Edge Functions ni modificar Supabase, Storage,
Render, variables o datos alojados. La activación alojada requiere otra autorización.

---

## BT-PDF-UX-01 — revisión vectorial local, pendiente de aprobación (25/11/2026 Chile)

Primera apariencia rechazada por el director. Corregidos curvas, iconos SVG,
tarjetas, jerarquía, datos en columnas, negrita embebida, badges, totales y referencia
OT corta. [Detalle y validación focalizada](docs/checkpoints/CHECKPOINT_BT_PDF_UX_01_20261125.md).
Nuevos PDF para revisión; no se presume aprobación. SOLO LOCAL, NO PUSH/DEPLOY
ni SQL o infraestructura. Originales históricos intactos. R2 sigue pausado.

---

## BT-PDF-UX-01 — candidato visual local (25/11/2026 Chile)

Informe y constancia premium A4 con texto real, logo oficial y lenguaje legible.
Generador compartido con archivo definitivo y recursos Edge candidatos adaptados;
originales/hashes históricos intactos. [Entrega y validación](docs/checkpoints/CHECKPOINT_BT_PDF_UX_01_20261125.md).
Pendiente aprobación visual y autorización de publicación/QA alojada. R2 PAUSADO.
NO PUSH/DEPLOY/SQL ni cambios de infraestructura, variables, datos o correos.

---

## 25/11/2026 — QA humana recorrido R1 y expediente: PASS funcional en una visita

Corrección de estados OT LIVE en `d82e86b0defb55793ce0ecccaf163fc03da913c7`, deploy `dep-dc3cvdu7bikc73crf12g`, CI 5/5 SUCCESS. Propietario confirma «todo funciono» y entrega los tres PDF descargados de COT-000002 R1. Consulta read-only confirma cotización issued, OT ready, una aprobación, una ejecución, una entrega y manifiesto prepared_not_sent de tres documentos. SHA-256 y longitud de cada PDF adjuntado coinciden exactamente con el manifiesto alojado: cotización 75.801 bytes, informe 71.638, entrega 71.919. No se confirma aún recuperación tras nueva sesión, QA física móvil ni piloto Ignacio; OT permanece ready, no cerrada automáticamente. No correo enviado. R2 eliminación aprobación sigue PAUSADO.

**Próximo:** propietario solicitará al director de arte mockups del informe de ejecución y constancia de entrega, tomando cotización como referencia; esperar aprobación visual antes de implementar. Mejorar jerarquía, marca, idioma comprensible y paginación (una página cuando contenido lo permita; no truncar); conservar trazabilidad, importes, pendientes, alcance de declaración, ausencia de firma/pago y originales históricos intactos. Cambiar solo generación futura, nunca reemplazar archivos archivados ni hashes existentes. Cuarto PDF multipunto sigue propuesta, no aprobado. Después validación de nueva sesión y diseño/implementación del correo consolidado con autorización separada. No repetir SEC07 ni pruebas cerradas. Main único, Auto-Deploy OFF; sin cambios funcionales ni infraestructura en este cierre.

---

## BT-FLOW-UX-01-R1 — estados OT, publicación autorizada (25/11/2026 Chile)

El propietario autoriza publicar en main `bce30ff6c82840f3be427798fa4999d29849416f`
y permitir la CI correspondiente, conservando íntegra la corrección existente.
No se modifica código adicional ni se repiten pruebas locales aprobadas.
Esta autorización levanta exclusivamente el NO PUSH de esta entrega.
R2 permanece PAUSADO; NO DEPLOY, NO SQL ni cambios de infraestructura.
Auto-Deploy OFF. QA humana alojada e idempotencia concurrente CP04 pendientes.

---

## BT-FLOW-UX-01-R1 — estados OT, candidato local (25/11/2026 Chile)

Integradas transiciones explícitas CP04 con updated_at fresco y relectura, sin
reabrir OT cerradas/canceladas ni retroceder ready. Ejecución solo tras formulario
válido, aprobación vigente y declaración humana; entrega conserva confirmación.
[Validación y alcance](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md).
R2 PAUSADO. NO PUSH/DEPLOY, SQL ni infraestructura alojada. Auto-Deploy OFF.
Idempotencia concurrente de creación CP04 no modificada. QA alojada pendiente.

---

## BT-FLOW-UX-01-R1 — corrección de estados OT (25/11/2026 Chile)

Propietario autoriza implementar de inmediato la integración de estados OT en las ocho etapas existentes. R2 (eliminar aprobación) sigue PAUSADO. R1 LIVE f19b19977ba1c3e16b4866368588cf8906fb5a82, CI 5/5. Incidente COT-000002 R1: guardado/emisión y aprobación confirmados; ejecución rechazada por BT_FLOW_ORDER_NOT_READY porque OT está inspecting, no se guardó informe ni entrega. [Diagnóstico y entrega focalizada](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md). Implementación local autorizada; NO PUSH funcional ni deploy hasta autorización específica. No SQL, Edge, Storage, flags, correos ni modificación directa de registros reales. Reutilizar CP04 setStatus y validación por servidor; no debilitar guardas.

---

## BT-FLOW-UX-01-R2 — PAUSADO por decisión del propietario (25/11/2026 Chile)

El propietario decide conservar por ahora la aprobación del cliente. R2 queda diferido, no autorizado para ejecución; no ocultar etapa, no enviar encargo a Codex, no aplicar migraciones ni cambios de código, Edge, Render, flags o datos. R1 mantiene sus ocho etapas y requisitos vigentes. La propuesta R2 se conserva como referencia futura, no como tarea activa. Retomar exclusivamente con nueva autorización del propietario.

---

## BT-FLOW-UX-01-R2 — recorrido de siete etapas, sin aprobación obligatoria (25/11/2026 Chile)

Tras realizar el recorrido R1, el propietario solicita eliminar la etapa Aprobación del cliente por fricción operativa. Cotización emitida → Ejecución, sin crear declaraciones ficticias. Diseño autorizado; implementación local y cambios de contratos pendientes. El director verificó dependencias SQL, transporte, historial y archivo final; no basta ocultar UI. [R2 y alcance](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md). Preservar documentos originales, aprobaciones históricas, aislamiento y confirmaciones de ejecución/entrega. Una entrega integrada local; NO PUSH funcional, NO DEPLOY, NO SQL/Edge/Storage/flags alojados ni correo hasta aprobación específica. Main único; economía de cuota.

---

## BT-FLOW-UX-01-R1 — aprobación visual y publicación autorizada (24/11/2026 Chile)

El propietario aprueba visualmente `1c23de9bf6041b226db33c6f9986eb99d1a49bd6`
y autoriza publicar los cambios existentes en main y permitir las CI correspondientes.
No se modifican funcionalidades ni se repiten las pruebas locales aprobadas.
Esta autorización levanta únicamente el NO PUSH de R1; siguen pendientes QA humana
alojada e idempotencia concurrente CP04. Auto-Deploy OFF. **NO DEPLOY, NO SQL,
NO cambios en Supabase, Storage, Edge Functions ni variables.**

---

## BT-FLOW-UX-01-R1 — candidato local corregido (24/11/2026 Chile)

Ocho etapas compactas, footer conectado al guardado real y relectura, aprobación
accionable, indicador activo azul prioritario y recepción/vínculos recuperados.
[Entrega R1, archivos, validación y límites](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md).
Pruebas locales proporcionales; pendiente aceptación visual R1 y QA humana alojada.
La idempotencia concurrente CP04 continúa pendiente, sin cambios de backend.
NO PUSH/DEPLOY ni SQL, Supabase, Storage, Edge, flags, secretos, correo o datos reales.
Auto-Deploy OFF; conservar main, roles/QA y corrección JSONB. No repetir auditorías.

---


## BT-FLOW-UX-01-R1 — correcciones de QA humana alojada (24/11/2026 Chile)

SHA frontend LIVE `3e3fef594a13c8e90fc8851c45bf1b3ba1bd410e`, deploy `dep-dc3363u7bikc73bttehg`, CI 5/5 SUCCESS. Propietario detecta overflow horizontal/vertical, exceso de contenido, etapa activa anterior verde y mensaje genérico en aprobación. QA funcional NO aceptada aún. Diagnóstico y alcance R1 en [checkpoint](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md). Implementación local única, sin push funcional/deploy/SQL/Edge/Storage/flags/correo hasta autorización específica. No repetir investigación ni pruebas cerradas; cero Codex para dirección técnica.

---

## BT-FLOW-UX-01 — aprobación visual y publicación autorizada (24/11/2026, Chile)

El propietario aprueba visualmente `45a806e5c71133c1365b1fba626edb677f1ea371`
y autoriza publicarlo en main con las CI correspondientes. No se modifica código
ni se repiten pruebas locales. Sigue pendiente la idempotencia concurrente CP04:
createOrder no tiene request_id transaccional; la consulta previa y el bloqueo
local no garantizan ausencia de duplicados entre sesiones simultáneas.
Pendientes QA alojada y autorización de cualquier adaptación backend.
**NO DEPLOY; Auto-Deploy OFF. Sin cambios en Supabase, SQL, Edge, Storage,
variables, datos ni correo.** Esta autorización levanta solo el NO PUSH de esta entrega.

---

## BT-FLOW-UX-01 — candidato local implementado (24/11/2026)

Recorrido privado superpuesto de ocho etapas reutilizando CP03/04/05, LIVE-02 y EXP.
Corrección JSONB, proyección desde servidor, bloqueos de cambios pendientes y validación
local consolidada. Limitado al taller QA autorizado, owner/admin, con gates existentes.
[Resultados, archivos y límites](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md).
Pendiente QA humana alojada y garantía backend de idempotencia de creación OT entre
sesiones; no se presume resuelta por una consulta previa. NO PUSH/DEPLOY ni cambios
en SQL, Storage, Edge, flags, secretos o datos reales. No reabrir SEC07 ni auditorías.

---

## BT-FLOW-UX-01 — nuevo estándar UX aprobado; implementación local (24/11/2026)

El propietario autoriza comenzar el recorrido guiado superpuesto desde Inicio → Nuevo ingreso de vehículo, manteniendo el fondo visible, R2, ocho pasos, guardado confirmado por etapa y reanudación desde servidor. Prioridad antes de Ignacio y QA final. [Especificación y corrección focalizada](docs/checkpoints/CHECKPOINT_BT_FLOW_UX_01_20261124.md). Reutilizar repositorios privados CP03/04/05, LIVE-02 y EXP-01; el asistente src/flow es DEMO y no se conecta al flujo real. Incidente COT-000004: ejecución bloqueada antes de RPC por comparación JSON.stringify sensible al orden de claves JSONB; corregir comparación explícita de subtotal/tax/total, mantener validación estricta y prueba regresiva. Una entrega funcional, una validación local consolidada; sin push funcional ni deploy hasta aprobación, sin SQL/Edge/Storage/gates/correo, sin repetir SEC07. Director realizó investigación y diseño sin Codex; Codex solo implementación local. No declarar recorrido completo hasta prueba humana.

---

## BT-EXP-01 — activación integral QA completada; recorrido humano pendiente (24/11/2026)

[Workflow WRITE 45510853216](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45510853216) SUCCESS en `09aa961f24c7aa2c435b486bbe4dddf8fd6c0b33`; log confirma bundle aprobado SHA256 idéntico, READ=true WRITE=true solicitados y deploy exclusivo bt-final-archive. Edge v4 ACTIVE verify_jwt=true. SQL read-only posterior: FLOW/REG ON y COM archive_read_enabled/archive_enabled true solo Taller ByteTorque de Pruebas; review/delivery false, cero objetos/manifiestos EXP. Lectura real PDF previamente confirmada por titular. Frontend ya LIVE en SHA 82c220111bad4e41f236041bf17983104155c250, no nuevo Render. **Próximo: recorrido QA ficticio completo, recepción → multipunto → emisión CP05 → declaración aprobación → ejecución → entrega → archivar → recuperar tres PDF tras nueva sesión.** Verificar aislamiento y persistencia, registrar aceptación antes de incorporar Ignacio. No repetir SEC07, SQL, CI ni activación; no correo externo ni datos reales; cero Codex. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — lectura PDF real aprobada por titular, SQL escritura QA ON (24/11/2026)

El titular confirma «pude abrir el pdf correctamente» tras prueba de lectura alojada en frontend LIVE; evidencia humana de visualización, no se confirma descarga independiente ni QA A/B completa. Autorización integral vigente. Transacción protegida verificó taller QA y gates previos; actualizó exclusivamente archive_enabled=true para Taller ByteTorque de Pruebas c943ad51-6d90-447b-8aa7-68866f69a4bc. Resultado: qa_read_write_on=1, other_workshops_on=0, mail_or_review_on=0. Edge v3 todavía READ ON/WRITE OFF hasta ejecutar [workflow manual escritura QA](.github/workflows/bt-exp01-qa-write-manual.yml) con ACTIVAR_EXP01_ESCRITURA_QA. Derivado del workflow READ aprobado, exige mismo hash JS, JWT y recursos, cambia solo gates propios READ/WRITE a true; no modifica correo ni CP05. Frontend ya LIVE; no redeploy Render. **Siguiente: verificar workflow y Edge, luego recorrido QA ficticio integral y recuperación de los tres PDF.** No repetir aprobaciones ni usar datos reales de Ignacio. Cero Codex. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — QA lectura desplegada, LIVE-02/REG/CP06/EXP frontend LIVE (24/11/2026)

Autorización integral QA vigente. [Workflow READ 45499185022](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45499185022) SUCCESS, JS SHA256 idéntico al aprobado, Edge v3 ACTIVE verify_jwt=true, READ=true WRITE=false solicitados exitosamente. SQL solo taller QA: FLOW/REG/EXP lectura ON, archivo escritura/review/correo OFF, sin objetos/manifiestos nuevos. Render intento dep-dc30pmijnfac73aul010 rechazado por guarda CP06 ausente/OFF; se agregó únicamente dependencia VITE_BT_CP06_PRIVATE_ENABLED=true al merge autorizado sin quitar guardas, preservando COM preview/correo OFF. [Deploy corregido LIVE](https://dashboard.render.com/static/srv-dbqe4quc6qcc73f275jg/deploys/dep-dc30q1etlv9c73908s00) SHA `82c220111bad4e41f236041bf17983104155c250`, chunks FinalArchiveLoader, RecordsLoader, FlowLive02Panel y verificadores postbuild PASS. **Siguiente: propietario prueba en Clientes y vehículos → Expedientes anteriores · documentos originales → cotización existente → visualizar/descargar. Confirmar PDF real; luego habilitar escritura solo QA dentro de autorización ya otorgada, correo OFF.** UI flags globales, gates SQL por taller; otro taller puede ver entrada pero debe recibir denegación, aislamiento JWT aún por probar. No repetir SEC07 ni CI; cero Codex. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — activación QA autorizada, SQL lectura ON y escritura OFF (24/11/2026)

Propietario autorizó integralmente LIVE-02/REG-01/EXP-01 gates SQL, Edge READ y WRITE en secuencia y frontend, exclusivamente Taller ByteTorque de Pruebas, correo OFF. Confirmado taller activo c943ad51-6d90-447b-8aa7-68866f69a4bc (2 managers elegibles, 3 OT, 1 revisión), taller B excluido. Transacción guardada insertó solo una fila por rollout FLOW, REG, COM; postflight independiente: FLOW/REG ON, archive_read_enabled true, archive_enabled/review_enabled/delivery_enabled false, 0 objetos/manifiestos EXP. **Siguiente: ejecutar workflow manual [lectura QA](.github/workflows/bt-exp01-qa-read-manual.yml) con ACTIVAR_EXP01_LECTURA_QA**, que exige el mismo hash JS aprobado, READ true WRITE false y redeploy solo bt-final-archive. Luego comprobar log y Edge JWT y habilitar frontend LIVE/REG/EXP (COM preview y correo OFF); validar lectura PDF existente con JWT real antes de escritura. Autorización integral ya otorgada; no volver a solicitarla para estas fases. No tocar otros talleres ni CP05. Cero Codex. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — frontend Render LIVE, módulos nuevos OFF solicitados (24/11/2026)

Propietario autorizó deploy manual con módulos nuevos y correo OFF y confirmó My Workspace. Render recibió actualización merge de cinco flags VITE (FLOW_LIVE_02, RECORDS_PRIVATE, FINAL_ARCHIVE, COM_01D_PREVIEW, CP05_EMAIL) a false sin reemplazar demás variables; la actualización inició un único deploy, no se duplicó. Deploy `dep-dc30j63m8hqs73aivgag` LIVE en `89ad25e3a6b81873b8ff3353aa44384c333a726d`, TypeScript/Vite y tres verificadores postbuild PASS, Auto-Deploy sigue OFF según consulta del servicio durante build. No hay lectura independiente de valores efectivos de variables desde conector. Sin cambios SQL/Edge/datos ni Codex. **Siguiente: preparar activación gradual solo taller QA autorizado, validar JWT real, persistencia, recuperación de originales y aislamiento, con correo OFF; solicitar autorización específica de activación.** No repetir SEC07, migraciones ni CI aprobada. [Evidencia](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — Edge alojada v1 ACTIVE, gates OFF (24/11/2026)

[Workflow manual 45494935988](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45494935988) y [CI general 45494618400](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45494618400) SUCCESS en `c3accc6810624373edb397bd7914f0453f4aa66d`, comprobados directamente. Log confirma paquete verificado, solicitud de gates READ/WRITE false exitosa antes de deploy y solo bt-final-archive desplegada. Supabase confirma v1 ACTIVE, verify_jwt=true; SQL read-only confirma 0 rollouts FLOW/REG/COM, 0 manifiestos/objetos nuevos y correo OFF. Render verificado LIVE `a92e5c87bf351eeb55ea4754187cf4452cfe0ba8`, Auto-Deploy OFF. **Siguiente: autorización específica para deploy manual frontend con módulos nuevos OFF, preservando CP05 y correo OFF; luego QA por taller autorizado.** Sin Codex ni reinstalaciones. [Evidencia y límites](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — despliegue Edge manual autorizado, pendiente de ejecución (24/11/2026)

El propietario autorizó publicar y desplegar únicamente bt-final-archive con JWT y READ/WRITE OFF. Se prepara [workflow manual](.github/workflows/bt-exp01-edge-manual.yml) sobre el empaquetador original, con Docker y CLI v2, verificación de manifest, hashes, recursos y configuración. Sin ejecución automática, sin Codex, sin modificación de CP05, SQL, Render, correo ni datos. El conector GitHub no permite iniciar workflow_dispatch; el titular debe ejecutarlo desde main con `DESPLEGAR_EXP01_APAGADO`. No declarar despliegue ni gates Edge configurados hasta verificar resultado alojado. SQL/bucket EXP-01 ya instalados OFF; no reinstalar. Después verificar versión/JWT y solicitar autorización independiente para deploy frontend OFF.

---

## BT-EXP-01 — SQL, bucket y política instalados, gates OFF (24/11/2026)

Autorización específica del propietario ejecutada: migración `20261124213926_bt_final_archive_private_off` registrada. Bucket privado `bt-closing-documents` (PDF, 20.000.000 bytes) y política restrictiva ALL para anon/authenticated instalados; CP05 intacto. Postflight: 9/9 funciones con grants previstos, 4 tablas COM RLS+FORCE sin acceso directo API, manifiesto inmutable, 4/4 RPC denegadas con gates OFF en contexto SQL simulado de owner/service_role. Rollouts FLOW/REG/COM vacíos, correo OFF y conteos de negocio/Storage conservados. Sin nuevos documentos, Edge, flags, deploy ni Codex. **Próximo: preparar paquete existente de `bt-final-archive`, JWT y gates Edge READ/WRITE OFF; solicitar autorización específica antes de desplegar/configurar.** CP05 Edge v4 ACTIVE verify_jwt=true confirmado en lectura previa. No reinstalar SQL ni repetir SEC07. Mantener main, Auto-Deploy OFF, QA ficticia antes de Ignacio. [Evidencia y límites](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-COM-01C — SQL instalado, OFF; continuidad EXP-01 (24/11/2026)

Migración `20261124213414_bt_com_01c_private_review_ledger_off` aplicada por autorización específica. 4 tablas privadas vacías RLS+FORCE, 3 triggers inmutables, servicio review denegado con gate OFF, CHECK impide correo ON; FLOW y REG OFF. Sin nuevo bucket, Edge, flags, datos de negocio ni deploy. **Próximo: revisar BT-EXP-01 SQL/bucket/política y pedir autorización específica.** Respaldo S5B+Storage recuperado y PDF abierto, no repetir; no equivale a S4 integral. Reutilizar ejecutores locales correctos y consultar registro de incidentes, no improvisar. [COM-01C](docs/BT_COM_01C_REVIEW_LEDGER_CANDIDATE.md) · [Continuidad y errores de sesión](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-REG-01 — SQL instalado, rollout OFF (24/11/2026)

Autorización específica ejecutada: migración `20261124213211_bt_records_administration_off`. Postflight: 2 tablas privadas RLS+FORCE, 7 guardas de fuentes incluidas 3 LIVE-02, 2 triggers de actividad, 4/4 RPC denegadas con rollout OFF en contexto SQL simulado de owner; conteos existentes conservados. La instalación revoca archivo directo CP03 y registra actividad futura aun OFF. Rollouts REG y FLOW vacíos. Sin despliegue, Edge, Storage, flags, correo ni operaciones de negocio. **Siguiente: revisar COM-01C y solicitar autorización específica de SQL; después BT-EXP-01.** No repetir respaldo/pruebas aprobadas por rutina ni reinstalar migraciones. QA con JWT real y recuperación integral pendientes. [Evidencia y límites](docs/checkpoints/CHECKPOINT_BT_REG_01_ADMINISTRACION_20261124.md).

---

## BT-FLOW-LIVE-02 — migración instalada, OFF (24/11/2026)

Autorización específica del propietario ejecutada: `20261124213015_bt_flow_live_02_operator_attestations_off` registrada. Postflight 3/3 historiales RLS+FORCE e inmutables, sin DML directo; rollout vacío y 3/3 RPC denegadas 42501 en contexto SQL simulado de owner, no prueba JWT real. Sin despliegue, Edge, flags, correo ni escrituras de negocio. Respaldo previo S5B+Storage aprobado en alcance acordado, no S4 integral ni paridad completa. **Siguiente: revisar y solicitar autorización SQL BT-REG-01; LIVE-02 ya existe para sus guardas opcionales.** No reinstalar CP05/LIVE-02 ni repetir pruebas; COM-01C/BT-EXP-01 pendientes. [Evidencia y límites](docs/checkpoints/CHECKPOINT_BT_FLOW_LIVE_02_PERSISTENCIA_ENTREGA_20261118.md).

---

## Respaldo previo a integración — PASS de alcance acordado (24/11/2026)

El propietario confirmó «PDF correcto» tras abrir localmente el original recuperado del sidecar cifrado. Con los resultados previos S5B (integridad, contenido restaurado, fuente intacta, limpieza) y Storage (inventario del mismo dump, único PDF CP05, bytes/hash y recibo verificados), se cierra el requisito de respaldo previo para el alcance documentado, sin declarar paridad completa de seguridad ni DR integral. No repetir el respaldo ni sus verificaciones por rutina; si cambian los datos antes de la migración, evaluar vigencia del conjunto. Custodia privada; no publicar datos, rutas ni secretos.

Próximo paso: inventario puntual de prerrequisitos alojados en solo lectura y propuesta exacta de migraciones/Edge/flags. Solicitar autorización específica antes de cada cambio productivo; no habilitar correo ni tocar datos reales. SEC07 conserva su cierre inicial; BT-REG-01 y BT-EXP-01 siguen candidatos pendientes de activación. Auto-Deploy OFF, main único. [Evidencia consolidada](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## BT-EXP-01 — cierre de publicación y CI informada por el propietario (24/11/2026)

**Candidato publicado, validado localmente y CI SUCCESS según confirmación del propietario; NO operativo en producción.** Aprobación visual otorgada para `d8101c90b408815629c1e78030d540f01f9741f6`; integración funcional `7ebcdf4ddefe509da7c4143a101c03cfe644769f`; publicación documental previa `9b34c4d6357d2dce385be6c7e87b8d34268f8c02`. Captura de Actions del propietario mostró las cinco ejecuciones de ese SHA: Verificación ByteTorque #642 y BT-REG-02 #43 SUCCESS; BT-COT-01 #39, BT-FLOW-01 #62 y BT-OFICIAL-01A #362 en curso. El propietario confirmó posteriormente «TODO VERDE». Se registra la confirmación sin atribuir una consulta independiente de los resultados finales: el conector no enumera las ejecuciones push y no se dispone de sus IDs. No relanzar suites aprobadas por esta confirmación ni declarar CI específica del archivo que no figure en evidencia.

**Pendiente productivo:** BT-REG-01 y BT-EXP-01 siguen desactivados. Desde PC personal del propietario, respaldo SEC07 actualizado/verificado y cobertura de objetos privados de Storage mediante conjunto DB+sidecar conforme al checkpoint; revisar prerrequisitos LIVE-02/COM-01C y secuencia de BT-REG-01 antes de autorizar SQL/bucket/Edge por separado, despliegue OFF y posterior activación gradual con QA ficticia alojada y aceptación. No asumir que el respaldo de PostgreSQL cubre bytes de Storage. Validación sintética previa no certifica recuperación real ni iPhone físico. SEC07 y CP04 cerrados en su alcance; selector CP05 aprobado. Render conserva el último LIVE observado `a92e5c87bf351eeb55ea4754187cf4452cfe0ba8` y Auto-Deploy OFF. Sin autorización para SQL, Storage, Edge, flags, respaldos reales, correo, datos ni despliegue. Repo público temporal autorizado; trabajar solo en main. Mantener reglas de cuota y no iniciar una nueva entrega sin aprobación.

[Checkpoint y condiciones de activación BT-EXP-01](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

---

## Metodología vigente — optimización de cuota (24/11/2026)

El propietario aprueba el reparto ChatGPT director / Codex ejecutor y la consulta focalizada de documentación y Development Toolkit. Regla canónica al inicio de [AGENTS.md](AGENTS.md). Aproximadamente 60 % de cuota consumida en la entrega de expediente final, según el propietario; causa por operación no medida. No repetir investigación o pruebas aprobadas, escalar bloqueos tras un intento focalizado, consolidar entregas y mantener íntegros los controles de seguridad. La aprobación del expediente final es local; no constituye publicación, activación ni prueba completada. BT-REG-01 sigue candidato sin activación. Consultar primero estado actual y archivos pertinentes, no el historial completo por defecto.
## BT-EXP-01 — archivo privado del expediente final, implementación local (24/11/2026)

El propietario aprueba implementar/validar esta entrega. Se reutilizan CP05, CP06
y BT-COM; consulta de originales y revisiones, archivo backend, SHA-256, manifest
inmutable y recuperación de Storage además de PostgreSQL. Toolkit privado consultado
solo en lectura. Detalle y evidencia en el [checkpoint BT-EXP-01](docs/checkpoints/CHECKPOINT_BT_EXP_01_ARCHIVO_PRIVADO_20261124.md).

**SOLO LOCAL: NO PUSH funcional, NO deploy, NO SQL/buckets/flags/secrets alojados,
NO correo ni backups reales.** Nuevos gates de lectura/creación apagados por defecto.
BT-REG-01 permanece candidato verificado pendiente; SEC07 y CP04 cerrados y selector
CP05 aceptado. Mantener main único, Auto-Deploy OFF y repo público temporal autorizado.
La autorización presente sustituye únicamente el pendiente de aprobación de la propuesta
inferior; no habilita publicación ni infraestructura. Validación consolidada solo nueva.

---

## BT-REG-01 — publicación cerrada; activación aplazada (24/11/2026)

Candidato `9484ed797fb7d6d95d54ff7c288e70bfdc8252a7`: CI general `45416339689`,
oficial `45416339355`, flujo `45416339541` y registro `45416339491` **SUCCESS**.
No se relanzaron. BT-COT-01 no se activó para ese SHA; SUCCESS en `1873057`,
run `45415057212`. Raíz `.cp03-pilot` duplicada corregida; SQL íntegro y sin aplicar.

Propietario sin acceso a su PC personal de respaldos: **NO SQL, NO deploy,
NO flags ni cambios de datos/permisos/variables productivas; NO nuevos respaldos**.
Tras respaldo SEC07 actualizado/verificado desde su PC, solicitar autorizaciones
específicas de SQL, deploy OFF y activación, QA ficticia y aceptación. Mantener
las guardas de reversión. SEC07/piloto y CP04 siguen cerrados; selector CP05 aceptado.
LIVE previo `a92e5c87bf351eeb55ea4754187cf4452cfe0ba8`, Auto-Deploy OFF y repo público temporal.

Solo cierre documental; no nueva versión funcional ni CI por filtros Markdown.
Propuesta local siguiente en roadmap: archivo recuperable del expediente final.
**No iniciar nueva implementación hasta presentar la propuesta y recibir aprobación.**
[Checkpoint y CI](docs/checkpoints/CHECKPOINT_BT_REG_01_ADMINISTRACION_20261124.md)
· [Guía productiva](docs/BT_REG_01_PREPARACION_PRODUCTIVA_20261124.md).

---

## BT-REG-01 — preparación productiva y publicación autorizada (24/11/2026)

El propietario aprueba la entrega local `bf0bf781b219505daec60c5cc288fc23c87a1896`
y sus validaciones. Autoriza publicar candidato/documentación en `main` y ejecutar
las CI existentes, con funcionalidad desactivada. Esta orden levanta únicamente
el NO PUSH de la entrega inferior; **NO SQL, NO DEPLOY, NO activación**.
Auto-Deploy OFF y repositorio público temporal. Sin ramas nuevas ni auditorías repetidas.

Antes de autorizar/aplicar SQL, el propietario realizará un respaldo actualizado
por SEC07 aprobado. No asumirlo realizado ni sustituir las condiciones de recuperación
vigentes por esta aprobación del código. No ejecutar backup, migraciones ni secretos.

[Guía de migración, compatibilidad, secuencia y reversión](docs/BT_REG_01_PREPARACION_PRODUCTIVA_20261124.md).
El SQL candidato permanece íntegro y sin aplicar. Su instalación sí revoca archivo
directo y registra actividad aun con rollout OFF; tras activación, la contención
conserva guardas y ledger, según la guía. La CI se confirma por el SHA publicado.

---

## BT-REG-01 — administración de registros, entrega local (24/11/2026)

El propietario confirma la **aceptación funcional del selector CP05 en producción**
(SHA funcional `a92e5c87bf351eeb55ea4754187cf4452cfe0ba8`). No se repite su QA.
CP04 y SEC07 siguen cerrados en su alcance aprobado.

La nueva orden sustituye la planificación inferior de «no implementar todavía»:
se implementa administración de clientes, vehículos, OT y cotizaciones únicamente
en `main`, con validación local sintética. Reutiliza archivo CP03 y anulación CP05;
RPC transaccionales validan propietario/admin, taller, versión y dependencias,
con auditoría inmutable. El SQL permanece **candidato, NO aplicado**; interruptor
privado por taller y `VITE_BT_RECORDS_PRIVATE_ENABLED` apagados por defecto.

**NO PUSH, NO DEPLOY, NO SQL/Storage/Edge ni datos productivos.** No cambiar
Auto-Deploy OFF ni visibilidad pública temporal autorizada. No activar correos,
pagos, respaldos ni otras funcionalidades. Esta orden no autoriza una activación
alojada. Antes de activarla se requieren las autorizaciones y condiciones de
seguridad vigentes, incluida la recuperación integral S4 pendiente; no se reabre SEC07.

Validación: 22 pruebas focalizadas, 43 comprobaciones PostgreSQL, concurrencia,
navegador 1366/768/390 y builds público/privado PASS. Solo datos ficticios locales.

Entrega y evidencia: [checkpoint BT-REG-01](docs/checkpoints/CHECKPOINT_BT_REG_01_ADMINISTRACION_20261124.md).
Aceptación CP05 registrada también en su checkpoint existente.

---

## Selector CP05 aprobado, publicado y LIVE — 24/11/2026

El propietario aprobó la implementación y autorizó publicación, CI existentes y
deploy manual. Commit funcional **a92e5c87bf351eeb55ea4754187cf4452cfe0ba8**
publicado mediante fast-forward. Las cuatro CI disparadas terminaron **SUCCESS**:
general 45403074603, oficial 45403074446, cotizaciones 45403074653 y flujo 45403074490.
No fueron necesarias correcciones adicionales ni nuevas pruebas locales.

Render `biomotors-taller-demo`: deploy `dep-dc2p4f3m8hqs7386htgg`, **LIVE** desde
2026-11-24T13:34:11.467183Z (10:34:11 Chile), SHA **a92e5c87bf351eeb55ea4754187cf4452cfe0ba8**.
Auto-Deploy **OFF** confirmado antes y después. HTTPS onrender HTTP 200 y bundle
CP05 vigente comprobado en lectura; no se afirma una nueva QA autenticada con
registros productivos. El commit documental posterior no cambia el código LIVE.

Repositorio público temporal por autorización expresa del propietario; no cambiar
su visibilidad. CP04 y SEC07 siguen cerrados. No se modificaron Supabase, RLS,
Edge, variables, migraciones, datos, respaldos ni nuevas funciones de negocio.

La administración de registros inicialmente planificada fue autorizada después
para implementación y validación local por la orden BT-REG-01 que encabeza este
documento. Continúa prohibida su publicación o activación sin aprobación específica.
Esta orden de deploy queda ejecutada para esta versión y no autoriza otros deploys.
Detalle en el [checkpoint CP05 existente](docs/checkpoints/CHECKPOINT_BT_CP05_ENTREGA_FUNCIONAL_20261122.md).
Las notas inferiores de «solo local» corresponden a la preparación ya superada.

---

## CP05 — selector de órdenes actualizado al regresar, solo local (24/11/2026)

CP04 aceptado funcional y visualmente en producción por el propietario; CP04 y
SEC07 permanecen cerrados. Cierre documental y autorización temporal de repositorio
público publicados en `3f5d962086a678cf7b7a1495f76fea64512e7bdf` (incluye el cierre
pendiente `f2b528e`). La excepción pública sustituye la restricción privada anterior.

Corrección focalizada local CP05: el panel conservado recibe si su sección está
activa y vuelve a consultar únicamente las órdenes al entrar. No recarga la
cotización ni sustituye borrador, partidas, condiciones, formulario o selección.
Carga/error/reintento del selector independientes; respuestas de visitas anteriores
se ignoran. Denegación de acceso limpia también la OT seleccionada.

Validación consolidada: 21/21 pruebas focalizadas, builds público/privado y dos
recorridos HTTP sintéticos (390/1366) PASS, con dos vehículos/OT nuevas por ancho,
conservación del borrador, guardado/lectura, error/reintento y carreras de lectura.
No se modifica `useWorkspaceNavigation`, repositorios, SQL, Auth, RLS ni CP04.
**Código CP05 sin push ni deploy** hasta aprobación posterior. Auto-Deploy OFF.
Continuidad en el [checkpoint CP05 existente](docs/checkpoints/CHECKPOINT_BT_CP05_ENTREGA_FUNCIONAL_20261122.md).

---

## CP04 aceptado en producción; repositorio público temporal autorizado — 24/11/2026

El propietario confirma la aprobación **funcional y visual de CP04 en producción**.
CP04 y SEC07 quedan cerrados en su alcance aprobado. Se autoriza publicar la
documentación pendiente del cierre LIVE; no se repiten pruebas ni auditorías.

El repositorio puede permanecer **público temporalmente hasta la renovación de
los minutos de GitHub Actions**, por decisión expresa del propietario. Esta orden
sustituye la restricción anterior de privado y levanta el bloqueo documental;
no intentar cambiar su visibilidad ni afirmar que sea privado.

Auto-Deploy **OFF**. Inicio del selector CP05 autorizado solo para implementación
y validación local; su código no se publica ni se despliega sin aprobación posterior.
Las adendas inferiores de privacidad pendiente y «No comenzar CP05» son históricas
y quedan sustituidas únicamente por esta autorización expresa.

---

## CP04 cerrado y desplegado LIVE — 24/11/2026

Aprobación visual del propietario conservada. `main` actualizado por fast-forward
al fix de test `bf2d0efc5ff16531db81f017fc4a7ad540bc7c8e`. Las CI general y oficial
terminaron SUCCESS antes del despliegue manual autorizado.

Render `biomotors-taller-demo` (`srv-dbqe4quc6qcc73f275jg`): deploy
`dep-dc2ofvui0phs73beuu80` **LIVE** a las 09:50:39 Chile (12:50:39 UTC),
SHA **bf2d0efc5ff16531db81f017fc4a7ad540bc7c8e**. Auto-Deploy **OFF**
antes y después. HTTPS onrender HTTP 200 y bundle CP04 vigente confirmado,
sin autenticación ni cambios de registros. `bytetorque.cl` bloqueado por proxy
CONNECT 403 en este entorno: no implica error HTTP de la aplicación.

Incidente CI anterior: `verify-cp05-browser.cjs` buscaba «Enviar correo ·
desactivado», mientras el control vigente dice «Enviar cotización · desactivado».
El propietario corrigió dos referencias en `bf2d0ef`; no se modificó lógica CP05.
CI: general [45395781431](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45395781431)
y oficial [45395781565](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45395781565) SUCCESS.

**Privacidad pendiente:** GitHub sigue devolviendo `visibility=public`, pese al
requisito actual de privado. Intento autorizado de cambiarla con CLI bloqueado
por API/proxy 403; navegador sin sesión GitHub. No afirmar que sea privado ni
publicar esta adenda mientras siga ese bloqueo. Documentación de cierre local;
no se cambia visibilidad por mecanismos alternativos ni se solicitan secretos.

SEC07 sigue cerrado para el piloto en su alcance aprobado. No se tocaron Supabase,
RLS, Edge, SQL, variables, datos ni respaldos. No comenzar CP05/selector todavía.
El presente permiso de deploy ya se ejecutó; no autoriza futuros despliegues.
Detalle en el [checkpoint CP04 existente](docs/checkpoints/CHECKPOINT_BT_INS_PDF_02_DISENO_OFICIAL_A4_20261122.md).

---

## CP04 — aprobación visual y publicación autorizadas (24/11/2026)

El propietario aprueba visualmente la corrección general y compactación CP04
implementadas en `c1020011b4b98859f6aea067f07d9787ba267713`, y autoriza publicar
en `main` y ejecutar la CI existente. Evidencia: autorización expresa en el chat.
No sustituye pruebas en Safari/iPhone físicos ni una nueva QA productiva.
**NO desplegar Render** ni cambiar Auto-Deploy, Supabase, Edge, secretos o datos.
El despliegue será gestionado separadamente por ChatGPT tras revisar la CI.
Esta aprobación actualiza el pendiente visual de la adenda CP04 inferior.

---

## CP04 — diagnóstico vigente y espacio compacto (24/11/2026)

Implementación local sobre main `169ddddbe8821fda87d49cecb3754b857dce8d56`,
actualizado por avance rápido conservando el trabajo CP05 publicado. Sin push,
despliegue, migraciones ni operaciones productivas. El selector CP05 se conserva
para su reparación separada; no modificar sus archivos ni hacer activaciones.

Se corrige la proyección histórica del resumen, la nota provisional insertada
sobre OK y la selección dependiente del orden del array. Un diagnóstico vigente
por taller/vehículo/OT/componente; pendientes del vehículo conservan antecedentes
al limpiar una X, sin declarar reparación. Cuatro pestañas persistentes, estados
compactos y cinco categorías R2. Formato oficial A4 preservado. Validación local:
53/53 pruebas, builds público/privado, tres recorridos responsive con dos vehículos
y nuevas visitas en cada ancho, más cierre visual/posición en los tres anchos PASS.

Continuidad y resultados en el [checkpoint CP04 existente](docs/checkpoints/CHECKPOINT_BT_INS_PDF_02_DISENO_OFICIAL_A4_20261122.md).

---

## SEC07 cerrado para piloto inicial — PASS_PILOTO_INICIAL

**23/11/2026 (Chile).** A `BLOCK_A_PASS_V04`, B `BLOCK_B_PASS_INFRASTRUCTURE` y C `BLOCK_C_PASS_PILOT_FLOW`. El titular ejecutó el recorrido con datos ficticios: acceso, cliente y vehículo, recepción y orden, cotización normal en borrador y persistencia verificada tras recargar. Ver [checkpoint de cierre C](docs/checkpoints/CHECKPOINT_BT_SEC07_CIERRE_C_PASS_PILOTO.md).

**Hallazgo funcional:** el selector general de Cotizaciones no mostró la orden recién creada. Abrirla desde **Órdenes de trabajo → Preparar / consultar cotización** permitió completar el recorrido. La actualización del selector queda pendiente como mejora del producto.

El piloto inicial usa cuentas gestionadas y excluye onboarding público, emisión, archivo PDF privado y correo externo. Mantener respaldos cifrados manuales cada dos días y antes de cambios de datos. No repetir A ni B. Retomar el desarrollo funcional con este alcance.

---

## SEC07 cierre B — BLOCK_B_PASS_INFRASTRUCTURE

**Estado al 23/11/2026 (Chile): A y B aprobados en su alcance. C en curso.** El titular confirmó acceso administrativo a las cinco plataformas, ajustes de Auth registrados, 12 variables de Render inventariadas (nueve flags confirmados en `true`), ausencia de reglas personalizadas Redirects/Rewrites y custodia privada de la ficha de recuperación. El detalle privado y los valores de configuración quedan fuera del repositorio. La documentación refleja la evidencia del titular. No se cambió la configuración alojada.

**Alcance del piloto inicial:** cuenta ya gestionada y cotización normal. El onboarding público no forma parte del piloto. Archivo documental CP05 y envío externo fuera del recorrido inicial. El único PDF observado en Storage pertenece al taller QA. Ver [checkpoint del bloque B](docs/checkpoints/CHECKPOINT_BT_SEC07_CIERRE_B_PASS_INFRAESTRUCTURA.md).

**Bloque C:** cargó la entrada pública canónica de ByteTorque y se mostró la pantalla de inicio de sesión. Falta el recorrido autenticado y la evidencia de persistencia del taller piloto. Cubre login, cliente/vehículo, orden de trabajo, borrador de cotización, recarga e historial. Las escrituras alojadas requieren autorización específica. Conservar la pauta de respaldo manual local cada dos días y antes de cambios de datos. No reabrir A ni B. SEC07 permanece pendiente de C.

---

## SEC07 cierre A — BLOCK_A_PASS_V04 (evidencia del propietario)

**Bloque A aprobado sobre v04**: ATTACHED_R8, BOOTSTRAP READY, GPG PASS, CONTRACT MATCH, QA PASS, CLEANUP PASS, STATUS BLOCK_A_PASS_V04, PRODUCTION NOT_TOUCHED. Según informe recibido: propietarios/ACL de 281 entradas de aplicación y dependencias Auth recuperados; 20 tablas, 35 funciones de propietario postgres, 21 políticas RLS y 6 DEFAULT ACL; positivos admin A/B, aislamiento lectura/escritura A→B y comprobación de B intacto, mecánico restringido, dos mutaciones de planes rechazadas para no creador incluso AAL2 y creador AAL1; creador AAL2 autorizado con eventos, denegados sin eventos. Fixtures sintéticos revertidos, sin roles ficticios/grants añadidos ni datos reales recargados.

**Errores/soluciones:** S3-R4 MISSING_ROLE (rol exacto desconocido) → selección propia y Auth, S3-R5 descartado; primer CLOSE_A salida silenciosa tras bootstrap (causa exacta desconocida) → eliminar ALTER ROLE redundante, template0 separado, marcadores; BOOTSTRAP_WAIT desacoplado → runner adjunto R8 con espera interna y SELECT 1 por socket. Imagen supabase/postgres:17.6.1.136, aislamiento sin red/puertos, tmpfs, GPG binario, pg_restore --schema-only --use-list. El script final completo no fue aportado, solo informe y marcadores. Ver [checkpoint único de cierre A](docs/checkpoints/CHECKPOINT_BT_SEC07_CIERRE_A_PASS_V04.md).

**No repetir A ni R8/R9 ni inventarios aprobados.** Quedan únicamente B (infraestructura activa y ficha privada) y C (recorrido funcional autorizado Ignacio, persistencia y respaldo periódico manual). MFA SQL sintético no certifica desafío Auth real; 35 funciones v04 no equivalen necesariamente a las 37 posteriores. SEC07 sigue pendiente de aprobación para piloto hasta B/C. Riesgo PC-only conservado. No modificar producción, desplegar ni ampliar alcance.

---

## SEC07 cierre A — contrato v04 extraído; listo para ensayo de permisos (23–24/11/2026)

Evidencia del propietario: `BT_SEC07_CONTRACT_GPG: PASS`, `SCHEMA:EXTRACTED`, `ACL:EXTRACTED`, `RESULT:REVIEW_INPUT_READY`, `DATA_RESTORE:NOT_EXECUTED`, `ROLE_CREATION:NOT_EXECUTED`, `PRODUCTION:NOT_TOUCHED`. Manifiesto revisado: 318 entradas candidatas, 281 de aplicación y 37 dependencias administradas auth/storage (26 ROW SECURITY + 11 triggers de storage), no selección de políticas/triggers propios de ByteTorque en estos dos esquemas en el manifiesto. 20 tablas (12 públicas y 8 privadas), 35 entradas FUNCTION (incluida rls_auto_enable de plataforma), 21 políticas públicas, 76 ACL (incluyen permisos por columna), 6 DEFAULT ACL públicos. Funciones y tablas seleccionadas de owner postgres. **35 funciones de v04 no equivalen a las 37 del inventario productivo posterior; no certificar paridad temporal.** ACL de aplicación extraídas sin roles desconocidos señalados por el resumen; aparecen grants amplios en defaults futuros, no confundir con ACL efectiva de tablas. Ausencia de LOCAL_REVIEW en la salida no constituye parser SQL exhaustivo.

No restaurar datos reales ni roles representativos. Selección explícita de 281 entradas revisadas por IDs de este archive, respetando orden original de TOC; recuperar propietarios/ACL de aplicación, dependencias Auth necesarias usando roles reales de bootstrap, no grants de conveniencia en tablas de aplicación. Probar en una sola sesión con datos ficticios positivos/negativos A/B, mecánico, RPC, MFA y privilegios efectivos. Si se requiere volver a abrir v04 para pg_restore -L (el archivo descifrado de extracción se eliminó), hacerlo dentro del mismo recinto temporal, sin repetir inventario. Bloque A sigue PENDIENTE; B/C siguen según dictamen. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_CIERRE_A_CONTRATO_V04_EXTRAIDO_20261124.md). No producción ni deploy, solo docs main.

---

## SEC07 — cierre acotado al piloto: dictamen Astra adoptado (23/11/2026)

El propietario aportó el dictamen Astra posterior a S3-R4 y solicitó continuar hacia el cierre de seguridad. **S3-R5 de roles representativos DESCARTADO, NO EJECUTAR.** R4 falló MISSING_ROLE sin identidad del rol: no se conoce si corresponde a un objeto administrado o propio. Conservar S0/S1 local/S2-R11/R8/R9/S3-R1/R2/R3 en sus alcances acreditados. No repetirlos ni reexportar la base por ese fallo.

**Tres entregas de cierre, sin requisitos nuevos innecesarios:** A) contrato real de owners/ACL/default ACL, roles y dependencias propios de la aplicación extraído de v04, revisión por objeto/firma (incluidas personalizaciones activas auth/storage y defaults globales relevantes), aplicación en lab con roles reales sin grants de conveniencia y comprobación sintética de operaciones permitidas/denegadas por taller, admin/mecánico y RPC sensibles/MFA; B) ficha privada de recuperación de Auth/Render, accesos, secretos por reposición y dependencias Edge/Storage que se usen efectivamente; C) recorrido funcional autorizado del piloto y registro del respaldo periódico manual cada dos días y antes de cambios de datos. No exigir paridad total de roles reservados, prueba de pérdida total del proveedor, USB/Drive/automatización o cambio TLS enforcement como condición adicional de este cierre. Riesgo PC-only aceptado y explícito. No desplegar ni modificar producción por este dictamen.

**Próxima acción concreta:** extraer en el recinto Docker aislado el SQL de esquema del mismo v04 y metadatos por entrada TOC para revisar el contrato. No certificar por conteos, no seleccionar automáticamente mediante heurísticas SQL, no aplicar aún ni cargar filas. Selección definitiva y pruebas deberán utilizar el contenido archivado y dependencias revisadas. [Dictamen y criterios](docs/recovery/BT_SEC07_CIERRE_PILOTO_DICTAMEN_ASTRA_20261123.md). SEC07 **PENDIENTE DE APROBACIÓN PARA PILOTO**; no confundir con DR integral.

---

## SEC07-S3-R4 — RESTORE_EXIT 1 / MISSING_ROLE; reconciliación de roles globales (23/11/2026, Chile)

**Evidencia real del propietario (PowerShell 5.1):**
```text
BT_SEC07_S3_R4: START
BT_SEC07_S3_R4_LAB: READY
BT_SEC07_S3_R4_RESTORE_EXIT: 1
BT_SEC07_S3_R4_FIRST_ERROR: MISSING_ROLE
BT_SEC07_S3_R4_RESULT: SCHEMA_ACL_NOT_COMPLETE
```

R4 arrancó el bootstrap oficial del mismo lab Supabase PG17 y ejecutó `pg_restore --schema-only --exit-on-error --single-transaction` sin omitir owners/ACL. La clasificación detectó una referencia a un rol inexistente. No se conoce la identidad del rol exacto: el clasificador descartó ese dato junto al stderr crudo al destruir el contenedor. **No atribuir el fallo a un nombre concreto ni a corrupción de v04.** No certificó el exit GPG de esta ejecución porque el wrapper sale al primer error de restore; los PASS previos R3/R8/R9 conservan su alcance. R4 no toca producción ni altera backup.

**Corrección fundamentada de diseño:** PostgreSQL `pg_dump` de una base guarda definiciones/owners/ACL de objetos, pero no crea roles globales del clúster (https://www.postgresql.org/docs/17/app-pgdump.html; https://www.postgresql.org/docs/17/app-pg-dumpall.html, y guía https://supabase.com/docs/guides/self-hosting/restore-from-platform). A diferencia de S4B-R6, el bootstrap oficial ya funciona; sus roles no garantizan coincidencia con los de Supabase administrado. El inventario real anterior identificó 15 roles no-`pg_*`, sin roles de negocio personalizados identificados: anon, authenticated, authenticator, cli_login_postgres, dashboard_user, postgres, service_role, supabase_admin, supabase_auth_admin, supabase_etl_admin, supabase_privileged_role, supabase_read_only_user, supabase_realtime_admin, supabase_replication_admin y supabase_storage_admin. Roles globales y sus 25 membresías no son equivalentes a las ACL de objetos.

**R5 propuesto, NO ejecutado:** conservar la imagen y arranque R8 probados; antes de descifrar, comparar roles del laboratorio con inventario fuente conocido. Exigir presencia de roles centrales y anon/authenticated sin SUPERUSER/BYPASSRLS/LOGIN. Solo si falta un rol de infraestructura **ya identificado en el inventario real y en la allowlist fija** (cli_login_postgres, dashboard_user, supabase_etl_admin, supabase_privileged_role, supabase_read_only_user, supabase_replication_admin), crear su representación local restringida **NOLOGIN NOSUPERUSER NOCREATEROLE NOCREATEDB NOREPLICATION NOBYPASSRLS NOINHERIT**, sin contraseñas ni memberships. No cambiar atributos de roles existentes ni crear roles desconocidos. Mostrar únicamente nombres permitidos y conteo, y reportar claramente que son placeholders de identidad, no recuperación de atributos/membresías administradas. Ejecutar una sola restauración schema-only de v04 con owners/ACL, sin cargar filas, comprobar métricas de S3-R1 y roles efectivos, indicar coincidencia o discrepancia sin atribuirla automáticamente a diferencia temporal. Si reaparece MISSING_ROLE, extraer del primer ERROR solo el nombre si pertenece al inventario permitido, no SQL ni logs; de otro modo NOT_IN_INVENTORY_OR_UNPARSED, STOP. No volver a intentar automáticamente. Cualquier PASS con placeholders es **reproducción de ACL de esquema en laboratorio con roles representativos, NO paridad de roles globales ni recuperación funcional de Supabase**.

**Estado:** S3-R4 no completado. S3-R3 inventario ACL PASS y S4B/S4C conservados. S3 global y S4 integral abiertas. No repetir etapas aprobadas, no exportar de nuevo producción por este error, no usar Codex, no despliegue, `main` docs-only `[skip render]`. La próxima ejecución debe aportar evidencia nueva de reconciliación de dependencias antes de restaurar, no una repetición de R4.
 
---

## SEC07-S3-R3 — índice ACL del respaldo v04: PRESENTE (23–24/11/2026)

**Evidencia literal real desde PowerShell 5.1, aportada por el propietario:**
```text
BT_SEC07_S3_R3: START
BT_SEC07_S3_R3_LAB: READY
BT_SEC07_S3_R3_GPG: PASS
BT_SEC07_S3_R3_TOC: READ_PASS
BT_SEC07_S3_R3_TOC_OBJECTS: 889
BT_SEC07_S3_R3_TOC_ACL_ITEMS: 213
BT_SEC07_S3_R3_TOC_DEFAULT_ACL_ITEMS: 24
BT_SEC07_S3_R3_TOC_OWNER_POSTGRES: 360
BT_SEC07_S3_R3_RESULT: ACL_ITEMS_PRESENT
```

**Diagnóstico:** el backup cifrado **v04 S2-R11** descifró correctamente mediante el `GNUPGHOME` S1A y `pg_restore --list` de PostgreSQL 17 pudo leer 889 entradas del índice. Los 213 `ACL` y 24 `DEFAULT ACL` corresponden a **entradas de todo el archive, incluidas superficies administradas**, NO equivalen a 213 GRANT individuales ni a los seis default ACL actuales medidos solo en esquemas de aplicación. 360 líneas del índice terminaron con token de propietario `postgres`: **la cuenta no demuestra restauración de owner de cada objeto**. Este conteo identifica cobertura potencial de ACL/owner preservada en el archivo; no confirma exactitud frente a producción ni que pueda aplicarse.

**Corrección de interpretación del error R8/R9:** se usaron expresamente `pg_restore --no-owner --no-acl`, opciones que **omiten aplicar** owners y permisos, y que no implican que el archive los haya perdido. Documentación PostgreSQL 17 `pg_restore`: https://www.postgresql.org/docs/17/app-pgrestore.html. **No exportar más roles/ACL remotamente todavía** ni regenerar v04. Solo se examinó TOC en contenedor Docker offline sin red, no se modificó producción ni claves.

**Próximo avance S3-R4 pendiente:** un ensayo único **schema-only** con el **mismo** respaldo v04 en laboratorio Supabase PostgreSQL 17 nuevo aislado, usando bootstrap oficial y `pg_restore --schema-only --single-transaction --exit-on-error` **sin** `--no-owner` ni `--no-acl`. Comprobar owners y privilegios efectivos (12 tablas de aplicación, funciones y default ACL) contra conteos S3-R1 y S3-R3 sanitizados, evitando restaurar datos y roles globales de producción. Si falta rol/objeto, **STOP** con categoría sanitizada; no reintentos ciegos ni creación de superusuarios arbitrarios. Éxito de aplicación en laboratorio ≠ cobertura total de recuperación externa (Auth, Storage bytes, Edge, Render). El laboratorio debe usar `--network none --rm`, tmpfs PGDATA/`/tmp`/socket, capa escribible temporal para clave `pgsodium` como R8 (NO `--read-only` al arrancar servidor). `--schema-only` no ejecutará una carga de filas del dump. S3 global y S4 integral siguen abiertas hasta salida comprobada.

**Estado:** S3-R3 `ACL_ITEMS_PRESENT` **PASS de inventario del archive**; no declarar todavía S3-R4 ni restauración de ACL aprobadas. Registrar [checkpoint S3-R3](docs/checkpoints/CHECKPOINT_BT_SEC07_S3_R3_ACL_ARCHIVO_V04_PRESENTES_20261124.md), `main`, solo docs `[skip render]`, sin Codex, Render o SQL remoto.

---

## SEC07 S3-R3 — roles/owners reales leídos y preflight ACL del v04 preparado (23–24/11/2026)

**Investigación exclusiva de lectura realizada mediante Supabase conectada sobre `biomotors-taller` en PRODUCCIÓN, PG17, y contrastada con el catálogo GitHub:**
- `BEGIN TRANSACTION READ ONLY` inventario global: **31 roles**, de ellos 16 `pg_*`, 8 `supabase_*`, 0 `bt_*`, **25 membresías entre roles**, 9 LOGIN distintos de los `pg_*`. No se consultaron contraseñas, secretos ni filas de usuarios/clientes.
- Las 15 denominaciones no-`pg_*` corresponden a `anon`, `authenticated`, `authenticator`, `cli_login_postgres`, `dashboard_user`, `postgres`, `service_role` y 8 roles `supabase_*`. **No aparece un rol personalizado ByteTorque identificado**, pero no se certifica que todos los roles gestionados sean transferibles sin configuración Supabase. `cli_login_postgres` es el rol temporal usado por CLI para conexión passwordless según documentación actual.
- Propietarios de objetos de aplicación `public` y `bt_*`: **20 relaciones de tipo tabla/objetos relacionados** y **37 funciones** propiedad de `postgres`; **2 esquemas privados** propiedad de `postgres` y esquema `public` propiedad de `pg_database_owner`. Inventario amplio de estos esquemas: 20 objetos con ACL explícita, 6 registros de default ACL. Este dato es **actual** en producción y no prueba que el snapshot v04 tenga idénticos ACL/owners en su fecha de captura.
- Dado el resultado y los errores históricos de `pg_dumpall --roles-only` de **0 bytes**, **NO se ejecutó ninguna exportación nueva de roles ni se creó contenido SQL claro**. Se identificó camino potencialmente más breve: comprobar **en modo offline** si el v04 custom `PGDMP` ya contiene elementos `ACL`, `DEFAULT ACL` y metadatos owner, normalmente disponibles en un archive custom. `pg_restore --no-owner --no-acl` de R8/R9 **omite la aplicación** de dichos privilegios; **no demuestra que el archivo original carezca de ellos**.

**Próxima acción única, nueva y necesaria, pendiente en PC:** script completo `BT_SEC07_S3_R3` entregado en el chat (23–24/11/2026): seleccionar archivo `*_nobom_v04.dump.gpg` y `GNUPGHOME` ya validado, descifrar GPG→Docker local offline por bytes sin persistir dump en claro; ejecutar `pg_restore --list` sobre el mismo archive y contar **solo número de objetos TOC, entradas ACL, DEFAULT ACL y entradas cuyo owner es postgres**, sin imprimir nombres/SQL ni restaurar. Contenedor usa `--network none --read-only --rm --pull=never --log-driver none --tmpfs /tmp` porque ahora solo corre `pg_restore` **cliente** sin entrypoint de Supabase/pgsodium ni inicialización PGDATA (diferente de R7). Consume por completo stdin para no cortar GPG; deja TOC solo en tmpfs y se autodestruye. **No es una repetición de validación TOC S2-R11:** verifica cobertura de permisos no inventariada antes. No marca S3 PASS hasta obtener salida real. Si archive contiene ACL y DEFAULT ACL, investigar restauración de permisos sin una nueva exportación remota; si faltan, preparar un único procedimiento de captura cifrada autorizado, conservando respaldo v04.

**Fuentes técnicas:** documentación PostgreSQL `pg_restore --list` y opciones `--no-owner/--no-acl`, Supabase CLI v3 local-default/remote explícito, y discusión oficial sobre `cli_login_postgres`. La exposición de roles con nombres conocidos NO acredita recuperación de secretos ni roles/políticas de usuarios Auth. No escribir producción, no repetir R8/R9, no descargar datos desde producción; uso de `main` y commit documental `[skip render]`.

---

## SEC07 S3-R2 — identificadas 6 funciones SECURITY DEFINER en public (sesión 23–24/11/2026)

El propietario entregó CSV real del SQL Editor `biomotors-taller` con las seis funciones de `public` ejecutables por `authenticated`: `bt_creator_is_creator`, `bt_creator_overview`, `bt_creator_manage_subscription`, `bt_creator04_accounts`, `bt_creator04_manage_account` y `bt_plan04_my_status`. **6/6 tienen acceso al esquema, ACL no nula y `anon_puede_ejecutar=false`.** Firma y flags compatibles con [BT_CREATOR_01](docs/sql/BT_CREATOR_01_PRIVATE_SUBSCRIPTIONS_CANDIDATE.sql) y [BT_PLAN_04A](docs/sql/BT_PLAN_04A_PERSONAL_ENTITLEMENTS_CANDIDATE.sql): función de creador basada en `auth.uid()`, comprobaciones de creador para RPC administrativas, MFA `aal2` para 2 funciones que modifican planes y membresía activa por taller en `my_status`. **Códigos CANDIDATE**, no se verificó que los cuerpos SQL remotos coincidan exactamente ni se hizo prueba de llamadas con identidades. **Inventario R2 PASS**; NO afirmar seguridad integral ni ejecutar revocaciones a ciegas. Priorizar recuperación cifrada y real de roles/owners/ACL/default privileges y cobertura externa S3, con nueva autorización para cualquier exportación conectada a producción. Checkpoint: [S3-R2](docs/checkpoints/CHECKPOINT_BT_SEC07_S3_R2_6_FUNCIONES_INVENTARIADAS_20261124.md). Solo docs `main`, `[skip render]`; sin deploy, SQL mutativo, lectura de datos ni secretos.

---

## SEC07 S3-R1 — inventario REAL de permisos SQL solo lectura (23/11/2026, Chile)

**Evidencia entregada por el propietario desde SQL Editor Supabase del proyecto `biomotors-taller`, entorno `main` (PRODUCTION):**
```json
{
  "marker": "BT_SEC07_S3_R1_INVENTORY",
  "result": "CATALOG_METADATA_ONLY_NO_CHANGES",
  "tables_found": 12,
  "tables_expected": 12,
  "tables_rls_forced": 9,
  "anon_select_tables": 0,
  "tables_rls_enabled": 12,
  "default_acl_entries": 6,
  "tables_explicit_acl": 12,
  "distinct_table_owners": 1,
  "standard_roles_present": 3,
  "public_roles_privileged": 0,
  "security_definer_functions": 18,
  "authenticated_delete_tables": 0,
  "authenticated_select_tables": 12,
  "security_definer_public_anon_executable": 0,
  "security_definer_public_authenticated_executable": 6
}
```

**Interpretación técnica y límites:** el script `docs/sql/BT_SEC07_S3_R1_INVENTARIO_CATALOGO_READONLY.sql` se diseñó con `BEGIN TRANSACTION READ ONLY`; el propietario comunicó un resultado de catálogo con `CATALOG_METADATA_ONLY_NO_CHANGES` (etiqueta generada, no auditoría independiente de SQL de la plataforma). Están presentes las 12 tablas objetivo; RLS habilitada 12/12 y FORCE 9/12 (no exigir FORCE a las otras 3 sin estudiar sus reglas); 0/12 con SELECT efectivo para `anon`; `authenticated` tiene SELECT en 12/12 y DELETE en 0/12; `anon/authenticated` sin SUPERUSER/BYPASSRLS, existen los tres roles estándar. Doce objetos tienen ACL explícitas, seis entradas de privilegios predeterminados y un único owner de las 12 tablas. **La existencia de 18 funciones SECURITY DEFINER (según alcance público + bt_ del SQL) y 6 funciones SECURITY DEFINER de `public` con `EXECUTE` efectivo para `authenticated`, 0 para `anon`, exige revisión dirigida pero NO demuestra vulnerabilidad.** La consulta solo cuenta funciones; NO proporciona identidades, cuerpos ni efectividad de controles internos. El conteo de 18 NO equivale a 18 funciones expuestas públicamente.

**Estado de etapa:** S3-R1 inventario agregado **PASS (evidencia reportada), sin cambios intencionales**; S3 global todavía **NO CERRADA**. Inventario NO constituye archivo recuperable de roles, GRANT/REVOKE/default privileges, owners ni prueba de RLS por todas las tablas/roles. S4C-R9 continúa CHECK_PASS_LIMITED. No alterar permisos ni revocar funciones sobre la sola base del conteo; impedir impactos a la app piloto.

**Siguiente paso de valor, una sola lectura dirigida:** obtener únicamente las identidades de esas seis funciones `SECURITY DEFINER` de `public` ejecutables por `authenticated`, más si el EXECUTE proviene de ACL explícita o valores predeterminados, sin bodies/secrets/data; comparar con las definiciones reales de `main` y evaluar existencia de `auth.uid()`, validación de membresía y taller, `search_path` seguro y privilegios mínimos. Script preparado para el chat: SQL metadata-only `BEGIN TRANSACTION READ ONLY`, no `GRANT/REVOKE/ALTER`. Identificar luego si hay brechas reales y avanzar respaldo de roles/ACL sin repetir restauración R8/R9.

**Registro histórico:** resultado no equivale a certificado RLS de lectura/grants restaurados; no cambiar producción o Render. Mantener `main` y commits documentales `[skip render]`; sin secretos, RUT, nombres de clientes o dumps en GitHub.

---

## SEC07 S3-R1 — inventario de permisos preparado, NO ejecutado (23/11/2026)

Avance desde S4C-R9 `CHECK_PASS_LIMITED`: se consolidó matriz de cobertura **S3** de permisos/owners/roles, Auth, Storage, Edge y Render, usando evidencias históricas CP50/51 y reglas actuales Supabase. Se preparó una sola consulta `BEGIN TRANSACTION READ ONLY` **solo catálogo agregado** para ejecución voluntaria del propietario en SQL Editor: [`docs/sql/BT_SEC07_S3_R1_INVENTARIO_CATALOGO_READONLY.sql`](docs/sql/BT_SEC07_S3_R1_INVENTARIO_CATALOGO_READONLY.sql). Matriz y alcance: [`docs/BT_SEC07_S3_MATRIZ_COBERTURA_20261123.md`](docs/BT_SEC07_S3_MATRIZ_COBERTURA_20261123.md). **No consultado remoto, sin resultados ni PASS S3 aún.** No reejecutar R8/R9 ni exponer secretos o clientes. GitHub `main` docs-only `[skip render]`.

---

## SEC07-S4C-R9 — comprobación complementaria PASS limitada (23/11/2026)

**Evidencia Windows PowerShell 5.1 aportada por el propietario, posterior al R8:**
```text
BT_SEC07_S4C_R9: START
BT_SEC07_S4C_R9_LAB: READY
BT_SEC07_S4C_R9_RESTORE_EXIT: 0
BT_SEC07_S4C_R9_GPG: PASS
BT_SEC07_S4C_R9_STRUCTURE: PASS
BT_SEC07_S4C_R9_RLS: WORKSHOPS_AB_PASS_LAB_GRANT
BT_SEC07_S4C_R9_ACL: NOT_CERTIFIED_NO_ACL_RESTORE
BT_SEC07_S4C_R9_RESULT: CHECK_PASS_LIMITED
```

**Resultado:** segunda ejecución real del v04 cifrado en laboratorio local Supabase PostgreSQL 17 aislado, reutilizando la arquitectura R8 ya validada; descifrado GPG y `pg_restore` código 0. El script S4C-R9 de esta conversación ejecutó **dentro del mismo laboratorio restaurado, antes de destruir el contenedor**: existencia de 12 tablas de aplicación definidas en `public`, RLS habilitada para cada una, existencia de `auth.users`, al menos dos talleres en `public.workshops` y una membresía, presencia **global** de al menos una FK y un índice en `public`, y ausencia de relaciones huérfanas detectadas para vehicles→customers, work_orders→vehicles, inspection_findings→work_orders y memberships→auth.users/workshops. `STRUCTURE:PASS` **NO** certifica todas las FK/índices por tabla ni un cotejo de conteos/filas contra producción.

**Alcance exacto del PASS RLS:** en el laboratorio se otorgó explícitamente y solo para la prueba `GRANT USAGE ON SCHEMA public` y `GRANT SELECT` a `authenticated` sobre workshops y memberships, porque el restore se hizo con `--no-acl`. Se seleccionó una membresía activa de un usuario Auth con correo confirmado en taller A activo y otro taller B activo sin membresía activa para ese usuario. Con `SET LOCAL ROLE authenticated` y `request.jwt.claim.sub` temporal se verificó que la policy de `public.workshops` **permitió ver A e impidió ver B**. **No** certifica todas las tablas, operaciones de escritura, revocación, roles admin/mecánico, owners/ACL originales ni seguridad RLS funcional global. El laboratorio no requiere acceso a producción para esta comprobación.

**Estado actualizado:** S2-R11 estructural PASS; S4B-R8 restauración técnica PASS; S4C-R9 estructura y RLS lectura workshops A/B **CHECK_PASS_LIMITED**. **S4 integral permanece ABIERTA**: falta comparación de datos/filas esperados, controles completos de permisos, grants/owner, RLS de tablas restantes, matrices A/B en operaciones relevantes y cobertura S3 (Auth operativo, Storage binario, Edge, Render, secretos). No convertir `NOT_CERTIFIED_NO_ACL_RESTORE` en error de backup ni declararlo PASS. El laboratorio R9 fue efímero `--rm` y no persiste. Ningún cambio a Supabase/Render/producción. No reejecutar R8 ni R9 como verificación rutinaria; el siguiente trabajo debe concentrarse en la **brecha verificable** y consolidar lo faltante, sin añadir una sucesión de reintentos.

**Referencia:** [checkpoint S4C-R9](docs/checkpoints/CHECKPOINT_BT_SEC07_S4C_R9_VALIDACION_LIMITADA_PASS_20261123.md), [runbook R8](docs/recovery/BT_SEC07_S4B_R8_SOLUCION_Y_PREVENCION_20261123.md). Documentación sanitizada, solo rama `main`, `[skip render]`.

---

## SEC07 — Runbook permanente tras S4B-R8 PASS (23/11/2026)

**Solución y prevención documentadas:** [`docs/recovery/BT_SEC07_S4B_R8_SOLUCION_Y_PREVENCION_20261123.md`](docs/recovery/BT_SEC07_S4B_R8_SOLUCION_Y_PREVENCION_20261123.md). Describe toda la secuencia real desde claves/GPG y R2-R7, causa demostrada vs hipótesis, corrección operativa R8, guardas para PostgreSQL/Supabase/Docker/PowerShell y estado posterior. **R8 RESTORE_PASS**, no significa **S4 global PASS**; S4C con controles de datos y A/B pendiente. **No repetir R8 rutinariamente ni reexportar S2-R11.**

---

## SEC07-S4B-R8 — RESTORE_PASS real en laboratorio aislado (23/11/2026)

**Evidencia recibida del propietario desde Windows PowerShell 5.1:**
```text
BT_SEC07_S4B_R8: START
BT_SEC07_S4B_R8_LAB: READY
BT_SEC07_S4B_R8_RESTORE_EXIT: 0
BT_SEC07_S4B_R8_GPG: PASS
BT_SEC07_S4B_R8_CATALOG: CHECK_PASS
BT_SEC07_S4B_R8_RESTORE: PASS
BT_SEC07_S4B_R8_RESULT: RESTORE_PASS
```

**Resultado verificado por el procedimiento y reportado por el propietario:** se ejecutó en su PC el R8 de PowerShell 5.1, usando el archivo cifrado existente S2-R11 v04 (`*_nobom_v04.dump.gpg`), `GNUPGHOME` seleccionado, GnuPG y Docker local con imagen fijada `supabase/postgres:17.6.1.136`. El entrypoint/migraciones oficiales completaron el bootstrap y la comprobación de roles estándar antes de emitir `LAB:READY`. Se creó `bt_s4` desde `template0` y `pg_restore` terminó con exit code 0, con `--exit-on-error --single-transaction --no-owner --no-acl`. GPG terminó con exit code 0 y estado `DECRYPTION_OKAY`; el stream binario hacia Docker no registró error y Docker terminó exit 0. Consulta sintética del catálogo confirmó **al menos una tabla no perteneciente a los esquemas de sistema** en la base restaurada. **S4B RESTAURACIÓN TÉCNICA PASS; primera restauración completa del archive v04 confirmada en laboratorio.** Esta evidencia procede de etiquetas compartidas, no de inspección remota del PC.

**Corrección aplicada y aprendizaje R7→R8:** R7 quedó en `BOOTSTRAP_FAILED` sin log persistente; conflicto comprobado de diseño entre `docker run --read-only` y necesidad de escritura de clave temporal `pgsodium` en `/etc/postgresql-custom/pgsodium_root.key`, cuya causalidad histórica exacta no se pudo demostrar. R8 retiró **solo** `--read-only`, preservó entrypoint, migraciones, imagen fijada, `--network none --rm --pull=never --log-driver none`, ausencia de puertos/bind mounts y `tmpfs` para PGDATA, `/tmp` y socket. R8 pasó con esta configuración; es evidencia de solución operativa, no prueba forense de la única causa de R7. La capa escribible efímera puede producir huellas temporales en disco host; no afirmar cero huella ni seguridad ante pérdida del PC. No se conectó ni modificó producción durante este procedimiento.

**Alcance que NO certifica R8:** la consulta de catálogo solo comprobó existencia de tabla(s), NO cantidades de filas, integridad semántica/datos esperados, FK/índices, owners, ACL/GRANT, políticas RLS efectivas, funciones SECURITY DEFINER, aislamiento entre talleres A/B con roles no privilegiados, ni componentes Supabase fuera del dump (Auth operativo, archivos Storage, Edge Functions, configuración/secretos, Render). `--no-owner --no-acl` impide considerar restaurados los propietarios y privilegios originales. **S4 restauración técnica PASS; S4 recuperación integral/seguridad NO CERRADA; S3 servicios/permisos PENDIENTE.** S2-R11 sigue PASS y no se repite ni reexporta.

**Siguiente acción útil, una sola ronda consolidada:** definir y ejecutar validación focalizada de datos/estructura esperados y permisos/RLS negativos de talleres A/B, con evidencia sanitizada y sin filas ni secretos; distinguir cobertura externa S3. Mantener solo `main`, cambios documentales `[skip render]`, sin Codex, producción, Render, SQL remoto, ramas ni nuevas auditorías S2. Guardar este hito en checkpoint único `docs/checkpoints/CHECKPOINT_BT_SEC07_S4B_R8_RESTAURACION_TECNICA_PASS_20261123.md`.

---

## SEC07-S4B-R7 — BOOTSTRAP_FAILED; conflicto de escritura pgsodium en rootfs RO (23/11/2026)

**Evidencia aportada por propietario:**
```text
BT_SEC07_S4B_R7: START
BT_SEC07_S4B_R7_LAB: BOOTSTRAP_FAILED
```
**Confirmado:** R7 llegó a ejecutar una inicialización de laboratorio, pero **no emitió LAB:READY ni inició GPG ni pg_restore**. Los registros del contenedor quedaron en tmpfs y fueron eliminados por --rm; la causa exacta histórica no puede reconstruirse desde esos dos marcadores. S2-R11, GPG aislado, backup v04 y pruebas previas siguen sin necesidad de repetición.

**Defecto comprobado estáticamente del diseño R7 y causa probable de BOOTSTRAP_FAILED:** invocó `docker run --read-only` mientras el mecanismo de arranque oficial del tag `supabase/postgres:17.6.1.136` migra extensiones y utiliza `/usr/lib/postgresql/bin/pgsodium_getkey.sh`, que crea `/etc/postgresql-custom/pgsodium_root.key` si no existe. Ruta dentro del rootfs no montada como escritura temporal en R7. Docker Compose oficial utiliza `db-config:/etc/postgresql-custom` escribible; el script del tag se encuentra en `https://github.com/supabase/postgres/blob/17.6.1.136/ansible/files/pgsodium_getkey_urandom.sh.j2`; Compose `https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml`. **Este conflicto es real; su relación causal exacta con la salida Windows R7 permanece probable, no demostrada**, porque stderr fue ocultado.

**Corrección propuesta R8 (NO ejecutada en PC):** conservar la imagen Supabase PG17 fijada, entrypoint y migraciones propios, `--network none --log-driver none --rm -i --pull=never`, PGDATA `/var/lib/postgresql/data`, `/tmp` y socket `/var/run/postgresql` en tmpfs; **quitar solo `--read-only`** para que Supabase pueda escribir el archivo de clave aleatoria de laboratorio y conservar los archivos de configuración de imagen. Se evita montar tmpfs encima de `/etc/postgresql-custom` porque ocultaría configuraciones originales. La capa overlay temporal de Docker puede escribirse en el almacenamiento del PC con el archivo generado de la clave del LAB, y se elimina al destruir contenedor; **no afirmar ausencia absoluta de huella en disco**, aunque el respaldo en claro fluye por pipe y los datos de PG y logs permanecen en tmpfs. La clave efímera NO es la clave de Supabase producción. Clasificar error bootstrap mediante categorías fijas del log en tmpfs, sin mostrar SQL, rutas ni contraseñas, antes de cualquier GPG. Restaurar una sola vez v04 si boot READY en bt_s4 desde template0, evaluar GPG+exit restore; no alterar S2/R6 ni producción. Shell R8 se comprobó con `sh -n` y transporte FD3 usando bytes de prueba incluido NUL en laboratorio Linux **sin Docker real ni backup**. R8 no es PASS; STOP ante fallo.

**Estado:** S4 FULL RESTORE PENDIENTE. `--no-owner --no-acl` no certifica owners/ACL/RLS A/B. Auth, Storage, Edge, Render, secretos/S3 externos pendientes. Esta investigación y error quedan respaldados para evitar repetición; no Codex, no deploy.

---

## SEC07 S4B-R6 — informe Astra recibido; bootstrap oficial Supabase propuesto para R7 (23/11/2026)

**Investigación independiente entregada por el propietario:** informe "ByteTorque S4B-R6 — Dictamen para el chat principal" (revisión de PostgreSQL 17, imagen Supabase fijada, migrador y RLS). **Causa de R6 con alta confianza, no demostrada forénsicamente:** el script invocó `initdb` directamente, eludiendo las migraciones oficializadas que crean roles globales Supabase. R6 registró `LAB:READY`, `RESTORE_EXIT:1`, `MISSING_ROLE` pero nunca reveló el nombre. `authenticated` es candidato respaldado por políticas `CREATE POLICY ... TO authenticated` del código aplicado de ByteTorque, NO identidad del primer rol confirmada. `--no-owner --no-acl` no omite referencias a roles en políticas.

**Corrección de la investigación previa:** `docker/volumes/db/roles.sql` del Compose modifica contraseñas de roles ya existentes mediante ALTER USER; **no crea** el conjunto de roles. El mecanismo correcto de arranque del tag `supabase/postgres:17.6.1.136` es `docker-entrypoint.sh` (Dockerfile-17), el cual ejecuta los archivos de `/docker-entrypoint-initdb.d` incluyendo `migrate.sh` del tag: base inicial `postgres` bajo `supabase_admin`, creación de `anon/authenticated/service_role` e internos, ejecución de migraciones y fin de bootstrap. La restauración debe ir a una base **distinta y vacía** `bt_s4` creada desde `template0` para evitar conflictos con esquemas que ya crea Supabase en `postgres`.

**Investigación comprobada con fuentes fijadas:** `https://github.com/supabase/postgres/blob/17.6.1.136/Dockerfile-17`; `https://github.com/supabase/postgres/blob/17.6.1.136/migrations/db/migrate.sh`; `https://github.com/docker-library/postgres/blob/6edb0a8c4def40c371514b34aef9037ec82d9110/17/alpine3.23/docker-entrypoint.sh`; `https://www.postgresql.org/docs/17/app-pgrestore.html`. El entrypoint imprime `PostgreSQL init process complete; ready for start up.` **solo después** de procesar init scripts; R7 usa esa marca en log protegido tmpfs más consulta local que exige roles estándar y `authenticated` sin superuser/BYPASSRLS antes de iniciar GPG. Preservar config de imagen `/etc/postgresql-custom`: no montar tmpfs sobre ella.

**Propuesta única R7 (no ejecutada):** una ejecución PowerShell 5.1 local con imagen ya descargada, Docker `--rm -i --pull=never --network none --read-only --log-driver none`; `tmpfs` PGDATA, /tmp y socket /var/run/postgresql; contraseña efímera aleatoria solo de laboratorio, sin exponerla en chat; ejecutar entrypoint oficial dentro del contenedor, stdout/stderr de bootstrap exclusivamente a /tmp tmpfs; comprobar fin de migraciones y roles (sin mostrar nombres privados ni logs). Crear `bt_s4 TEMPLATE template0`, anunciar READY, enviar ciphertext v04 a GPG con `--homedir` S1A y su salida binaria por Docker stdin/FD3 a `pg_restore` sin `-` final, `--no-owner --no-acl --exit-on-error --single-transaction`; registrar exit code, clasificar fallo solo con constantes, comprobar catálogo sintético tras éxito, detener y limpiar contenedor. **No se ejecutó Docker en el PC del usuario; no afirmar R7 PASS**. En laboratorio Linux local se comprobó `sh -n` del script interno y un ensayo ficticio de FD3 con bytes NUL, no la restauración real ni la ejecución del entrypoint Supabase.

**Riesgos/pendientes:** los roles personalizados pueden seguir faltando; el bootstrap oficial puede requerir recursos/configuración adicional; si falla registrar primera clase sin nuevos ciclos de pruebas generales. El éxito con `--no-owner --no-acl` no verifica owners, GRANT, RLS A/B ni datos por taller, funciones SECURITY DEFINER, Auth operativo, binarios Storage, Edge/Render/config/secrets externos; estos quedan pendientes y requieren comprobación separada. **S4 PENDIENTE**. Todo sin producción, Render, ramas nuevas, Codex ni nuevos backups. Traspaso completo de R6 está en conversación, no pedir al propietario repetirlo. Regla permanente de errores/soluciones/documentación activa.

---

## SEC07 S4B-R6 — imagen Supabase PG17 READY; primera dependencia MISSING_ROLE (23/11/2026)

**Resultado real reportado desde Windows PowerShell 5.1 (no contiene datos sensibles):**
```text
BT_SEC07_S4B_R6_IMAGE: READY
BT_SEC07_S4B_R6_LAB: READY
BT_SEC07_S4B_R6_RESTORE_EXIT: 1
BT_SEC07_S4B_R6_FIRST_ERROR: MISSING_ROLE
BT_SEC07_S4B_R6_RESULT: RESTORE_NOT_COMPLETE
```
**Hechos:** la imagen local `supabase/postgres:17.6.1.136` quedó disponible, `initdb`/cluster temporal y `createdb` pasaron, `pg_restore` inició y salió con código 1. El clasificador encontró texto compatible con un rol no existente. **No sabemos qué rol ni en qué instrucción del archive**, ni debemos inventarlo o dar por lograda la restauración. No se toca producción ni se repite S2-R11 (GPG, SHA, PGDMP y TOC previamente PASS).

**Investigación focalizada y evidencia externa:** la imagen Supabase no equivale a ejecutar su despliegue oficial de inicialización: el `docker-compose.yml` oficial fija `supabase/postgres:17.6.1.136` e incorpora explícitamente `./volumes/db/roles.sql:/docker-entrypoint-initdb.d/init-scripts/99-roles.sql`. La documentación oficial CONFIG.md describe migraciones/roles semilla del entorno self-hosted. El script R6 usa `initdb` directo y **no aplica esos roles**, lo que explica razonablemente `MISSING_ROLE` aun teniendo la imagen con extensiones. Referencias: `https://github.com/supabase/supabase/blob/master/docker/docker-compose.yml` y `https://github.com/supabase/supabase/blob/master/docker/CONFIG.md`, `https://supabase.com/docs/guides/database/postgres/roles`, `https://www.postgresql.org/docs/17/app-pgrestore.html`. Es **hipótesis fuerte**, no rol identificado. `--no-owner --no-acl` omite propietarios/privilegios pero no elimina referencias a roles dentro de políticas RLS, definiciones de objetos o SQL de funciones.

**Decisión del propietario:** solicitar de nuevo revisión independiente de Astra; **no emitir nuevas variantes R7 ni ejecuciones diagnósticas hasta recibirla**. Alcance Astra: decidir mecanismo reproducible mínimo de precarga de roles y configuraciones a partir de fuentes oficiales fijadas, dentro del contenedor aislado y con datos ficticios o ningún dato persistente; no crear roles indiscriminadamente ni conceder `SUPERUSER`/`BYPASSRLS` a roles de aplicación; determinar si hay forma de reconocer solo nombres de roles públicos estándar y mantener secretos/identificadores de usuario ocultos. Entregar **una sola solución consolidada**, no una cadena de pruebas, y sus criterios de PASS/STOP. R6 `MISSING_ROLE` no es evidencia de que falten roles en producción. **S4 RESTORE NO PASS; S3 servicios externos, ACL y RLS sin certificar.**

Continuar registro en los cuatro documentos obligatorios; un único checkpoint al cierre verificado. Solo `main`, docs-only `[skip render]`, sin deploy ni llamadas a producción.
---

## SEC07-S4B-R5 — RESTORE_EXIT 1, clasificación MISSING_EXTENSION (23/11/2026)

**Evidencia Windows del propietario:**
```text
BT_SEC07_S4B_R5: START
BT_SEC07_S4B_R5_LAB: READY
BT_SEC07_S4B_R5_RESTORE_EXIT: 1
BT_SEC07_S4B_R5_FIRST_ERROR: MISSING_EXTENSION
BT_SEC07_S4B_R5_RESULT: RESTORE_NOT_COMPLETE
```
**Hechos:** el laboratorio PG17 Alpine aislado inicializó y `pg_restore` se ejecutó pero terminó con código 1. El clasificador R5 encontró un patrón compatible con extensión ausente en el comienzo de stderr; **esto es categoría diagnóstica, no identifica el nombre exacto de la extensión ni demuestra la causa completa**. No existe registro del stderr crudo porque el contenedor se destruyó; no afirmar S4 PASS o daño del v04. S2-R11 GPG/SHA/TOC y GPG aislado PASS continúan; no repetir.

**Investigación posterior (fuentes oficiales):** Supabase guía `https://supabase.com/docs/guides/self-hosting/restore-from-platform` requiere habilitar extensiones de origen que falten. Registro oficial de versiones `https://github.com/supabase/supabase/blob/master/docker/versions.md` fija la imagen PG17 de autoalojamiento `supabase/postgres:17.6.1.136` desde 2026-06-17. La imagen de Supabase trae más extensiones y configuración que `postgres:17-alpine`; por tanto, se propone **cambiar solo la imagen de destino del laboratorio** en un siguiente intento de restauración consolidada, sin alterar backup ni producción. El Dockerfile PG17 actual de Supabase (`https://github.com/supabase/postgres/blob/develop/Dockerfile-17`) contiene `su-exec` mientras Docker Postgres oficial usa `gosu`; no asumir que una imagen es idéntica a la otra: elegir el ejecutor disponible en el contenedor. Fijar tag verificado y verificar su presencia/descarga sin conexiones de red **dentro** del laboratorio. La imagen fijada de Supabase puede diferir del servidor managed original en extensiones/versiones/roles; no garantizar que R6 pase.

**Propuesta operativa:** respetando la orden de evitar pruebas inconducentes, ofrecer una sola ejecución R6 con imagen Supabase PG17 fijada, PGDATA y /tmp en tmpfs, contenedor sin red/puertos ni bind mounts, GPG local streaming usando GNUPGHOME correcto, script shell transportado como Base64 por argumento y stdin por FD3, `pg_restore` **sin argumento '-'**, y salida de primer error sanitizada. No repetir GPG/PGDMP/TOC, no instalar extensiones aleatorias. Verificar códigos GPG + restore + Docker y un chequeo del catálogo si restaura. STOP ante cualquier falla nueva, sin reruns automáticos. El nombre de la extensión no es conocido y no debe inventarse.

**Límites:** `--no-owner --no-acl` no certifica propietarios/ACL/RLS/talleres A-B; el éxito de restauración PostgreSQL no implica recuperación integral de Auth/Storage/Edge/Render/secrets; tmpfs puede usar swap. S4 sigue PENDIENTE, no publicar datos/contraseñas ni modificar Supabase/Render.

---

## SEC07 S4B-R4 — dictamen técnico independiente Sol; R5 corregido y aún no ejecutado (2026-11-23)

**Fuente:** informe técnico externo entregado por el propietario, contrastado con documentación oficial PostgreSQL 17 (`https://www.postgresql.org/docs/17/app-pgrestore.html`) y su fuente en `REL_17_STABLE/src/bin/pg_dump/pg_restore.c`. El chat principal conserva el bloque R4 original completo (no hace falta pedírselo al usuario).
**Defectos comprobados por revisión estática del R4:**
1. R4 invocó `gosu postgres pg_restore ... --no-acl - <&3`; en PostgreSQL 17 el argumento posicional final `-` se interpreta como nombre de archivo, mientras que **omitir** el argumento de archivo activa lectura desde stdin. Probable causa del `RESTORE_TOOL_OR_STREAM_ERROR` de R4, **alta confianza pero no recuperado el stderr original**.
2. R4 buscaba solamente `grep -m1 -E 'ERROR:|FATAL:'`; no clasificaba `pg_restore: error:` en minúsculas. Etiqueta `RESTORE_TOOL_OR_STREAM_ERROR` es un fallo del clasificador y NO demuestra pérdida del respaldo ni dependencia Supabase.

**Corrección R5 consolidada (propuesta, no comprobada en Windows):** conservar imagen local `postgres:17-alpine`, aislamiento (`--network none --read-only --rm --tmpfs /var/lib/postgresql/data --tmpfs /tmp`), `gosu`, Base64 del script shell preservando líneas, FD3 binario, `GNUPGHOME` S1A explícito, GPG BaseStream y stderr concurrentes; **eliminar el último argumento `-`** en `pg_restore`, agregar `--single-transaction --no-password` manteniendo `--no-owner --no-acl`, registrar exit code y clasificar diagnósticos cliente/servidor en minúsculas sin imprimir SQL, nombres o rutas. Si `pg_restore` sale 0, consultar solo conteo de tablas de usuario a nivel catálogo (sin nombres ni filas), emitir `CATALOG:CHECK_PASS` al éxito de la consulta y destruir el contenedor; esto NO prueba conteos de filas ni RLS.

**Comprobaciones locales (no en PC usuario):** `/bin/sh -n` PASS sobre texto Linux extraído del R5 y prueba sintética POSIX de `exec 3<&0; printf BASE64 | base64 -d | /bin/sh` con bytes incluidos NUL, preservados en salida; revisión estática comprobó ausencia del `-` posicional y presencia de clasificación y marcadores R5. **No contamos con PowerShell 5.1 ni Docker del titular en este entorno:** la ejecución de R5 y restauración PostgreSQL siguen PENDIENTES; no inferir PASS de S4.
**Límites:** `--no-owner --no-acl` no valida owners/GRANT/ACL ni tenant A/B; futura comprobación con identidades sin BYPASSRLS, Auth/Storage/Edge/Render/secrets externos siguen S3 abiertos; tmpfs no excluye por sí solo swap físico. No repetir S2-R11 ni pruebas aisladas de GPG.

**Decisión operacional:** propietario pidió no realizar más pruebas sin sentido. Presentar una sola ejecución integral R5, después de la revisión del informe y su aprobación, con salida reducida a `BT_SEC07_S4B_R5_*` y STOP ante el primer fallo. No crear nueva rama, no push de aplicación, no desplegar Render ni conectar producción. El R5 completo para uso PC se entrega como archivo `ByteTorque_S4B_R5.ps1` en el chat principal, no se suben backups/secretos.

---

## SEC07 — S4B-R4 laboratorio READY, restore no completado: escalar revisión a Astra (23/11/2026)

**Evidencia nueva del propietario (Windows):** `BT_SEC07_S4B_R4: START`, `BT_SEC07_S4B_R4_LAB: READY`, `BT_SEC07_S4B_R4_FIRST_ERROR: RESTORE_TOOL_OR_STREAM_ERROR`, `BT_SEC07_S4B_R4_RESULT: RESTORE_NOT_COMPLETE`. El laboratorio PG17 aislado arrancó; **`pg_restore` falló, pero el script ocultó su diagnóstico real al buscar solo `ERROR:|FATAL:`**. La etiqueta no demuestra defecto de backup ni de Supabase, y puede deberse a mensajes `pg_restore: error:` en minúsculas o falla de stdin/FD3. GPG aislado PASS, S2-R11 PASS estructural; no volver a probar claves/TOC. R4 ya terminó y el log tmpfs no persiste.

**Decisión explícita del propietario:** `No mas pruebas si sentido, ocupemos astra para que lo solucione.` Suspender ejecuciones iterativas y pedir revisión de causa y UNA corrección consolidada a Astra; no pueden invocarse modelos externos automáticamente desde este chat. Traspaso técnico: `docs/recovery/BT_SEC07_S4B_R4_ASTRA_HANDOFF_20261123.md`. No afirmar S4 PASS; no tocar producción, Render, Supabase ni backup v04. El siguiente intento solo tras revisión técnica razonada y aprobación del propietario; documentación continuada en cuatro archivos.

---

## SEC07 S4B-R3 — DOCKER_START_FAILED por defecto en empaquetado del script (23/11/2026)

**Salida real informada por propietario:** `BT_SEC07_S4B_R3: START`, `BT_SEC07_S4B_R3_STOP: DOCKER_START_FAILED`. No hay marcador `LAB:READY`; **no se confirmó** que `initdb` se invocara ni que empezara `pg_restore`.

**Defecto determinado mediante revisión estática del script R3 entregado:** `$linux = ($linux -replace '[\r\n]+', ' ').Trim()` convirtió líneas de código shell en espacios aunque varias carecían de `;` al final. Ejemplo `set -u\ngrep -q ...` pasó a `set -u grep -q ...`; sentencias `if/case` también quedaron concatenadas inválidamente. Esto puede explicar que Docker no emitiera marcador; **sin stderr del intento no puede asegurarse que sea la única causa**. El script R3 no debe reejecutarse.

**Corrección R4 propuesta (pendiente en PC):** preservar script POSIX completo en UTF-8 usando Base64 en la línea de comandos del contenedor, sin sustituir saltos de línea; decodificar dentro con `base64 -d | /bin/sh`. Duplicar entrada binaria Docker a descriptor `3` con `exec 3<&0`, y pasar `<&3` a `pg_restore` para que el script y el dump utilicen streams diferentes sin escribir payload en disco. Se comprobó en laboratorio Linux local la sintaxis `sh -n` del texto corregido y la conservación de fd3 en una prueba ficticia; **NO se comprobó Docker/Windows ni restore de v04**. Corregir `su-exec` por `gosu`, presente en Dockerfile oficial postgres 17 alpine; iniciar PGDATA y /tmp en tmpfs, network none, read-only, sin puertos; no tocar Supabase ni S2. Clasificar fase de laboratorio antes de invocar GPG y primer `ERROR/FATAL` solo por categoría. No imprimir SQL, secretos ni logs completos.

**Estado:** GPG aislado `PASS`; S4 restauración `PENDIENTE`. Si R4 devuelve clase PostgreSQL real, atender esa causa y no sumar otro ciclo de diagnóstico genérico. Sin despliegue; documentar validación posterior como hecho separado, en un checkpoint final único.

---

## SEC07-S4B — causa raíz INIT_FAILED: `su-exec` ausente (23/11/2026)

**Evidencia Windows del propietario:** `BT_SEC07_S4B_INIT_DIAG: START`, `BT_SEC07_S4B_INIT_DIAG: INITDB_FAILED`, `<PATH>: su-exec: not found`, `BT_SEC07_S4B_INIT_DIAG: COMPLETED`.

**Causa demostrada para `INIT_FAILED`:** el script S4B-R2 intentaba ejecutar `su-exec postgres initdb` pero la imagen oficial `postgres:17-alpine` no dispone del ejecutable `su-exec`. Así, `initdb` **nunca se llegó a invocar**; no es fallo PostgreSQL del backup, de credenciales GPG, de Docker tmpfs ni de dependencias de Supabase. El Dockerfile oficial `docker-library/postgres/17/alpine3.23/Dockerfile` utiliza e instala `gosu` para bajar privilegios. Fuente: https://github.com/docker-library/postgres/blob/master/17/alpine3.23/Dockerfile

**Corrección localizada:** sustituir las **cuatro** invocaciones `su-exec postgres` por `gosu postgres` en el script de laboratorio (initdb, pg_ctl, createdb y pg_restore); preservar flags de Docker `--network none`, `--read-only`, `--tmpfs` PGDATA + /tmp, `--pull=never`, GNUPGHOME correcto, respaldo v04 inalterado y salida sanitizada. Se trata de una corrección basada en código fuente oficial y mensaje observado, **no de prueba de restauración completa**. No repetir diagnóstico initdb separado, GPG aislado ni comprobaciones S2; realizar la siguiente restauración S4B con este ajuste y clasificar primer ERROR real de `pg_restore` o siguiente falla.

**Estado:** CAUSA de `INIT_FAILED` identificada; **fix R3 propuesto, aplicación en PC y `pg_restore` pendientes**. Al recibir salida Windows documentar error real/solución verificada. Sin producción/Render/Edge ni Codex. Mantener un solo checkpoint final consolidado.

---

## SEC07-S4B-R2 — initdb bloqueado en laboratorio temporal (23/11/2026)

**Evidencia real comunicada desde PowerShell:** `BT_SEC07_S4B_R2: START`, `BT_SEC07_S4B_R2_LAB: INIT_FAILED`, `BT_SEC07_S4B_R2_RESULT: LAB_BLOCKED`. Este marcador proviene del fallo de `su-exec postgres initdb` en Docker `postgres:17-alpine` con datos y /tmp configurados en tmpfs, sin red. **No se llegó a crear el clúster PostgreSQL ni a ejecutar `pg_restore`; por tanto no es fallo de dependencias Supabase ni evidencia de corrupción v04.** GPG ya había dado PASS en prueba aislada con GNUPGHOME explícito.

**Causa específica:** aún desconocida; el script anterior redirigía stderr de `initdb` a `/tmp/bt_init.log` y solo devolvía `INIT_FAILED`. Al ser contenedor `--rm`, ese archivo efímero ya no existe. El fallo puede deberse a permisos/capacidad, opciones o entorno de initdb, pero estas son hipótesis, no conclusiones.

**Siguiente corrección diagnóstica mínima:** ejecutar solo `initdb` en un contenedor nuevo sin GPG ni respaldo, con las **mismas opciones Docker de R2**, y mostrar exclusivamente hasta 3 líneas de error/hint del initdb de clúster vacío, con rutas sanitizadas, o un marcador fijo; no hacer otra restauración hasta tener la causa. Posteriormente cambiar solo el requisito que falle y ejecutar una restauración completa, no series de pruebas repetidas. No revelar secretos/SQL/datos, no cambios Supabase/Render, no deploy, backup v04 y S2-R11 intactos. S4 sigue `NO PASS`.

Fuentes de referencia: PostgreSQL 17 `https://www.postgresql.org/docs/17/app-initdb.html`; Docker `https://docs.docker.com/engine/storage/tmpfs/`.

---

## SEC07 S4B — clave de v04 descifra correctamente; corregir diagnóstico Docker/GPG (23/11/2026)

**Resultado nuevo real en PowerShell 5.1:** `BT_SEC07_S4B_ISOLATED: START`, `BT_SEC07_S4B_ISOLATED: GPG_PASS`, `BT_SEC07_S4B_ISOLATED: COMPLETED`, utilizando explícitamente el `GNUPGHOME` de custodia S1A y pasando la salida binaria del respaldo v04 a `Stream.Null`, sin guardar plaintext. **GPG DESCIFRADO PASS para esta operación**, no equivale a restauración PG.

**Causa corregida parcial:** `NO_SECKEY` inicial provino de consultar un almacén GPG distinto del almacén S1A, inferencia apoyada por correspondencia de key-id en dos almacenes S1A, y la operación correcta con `GNUPGHOME` explícito. **Origen exacto del falso `GPG_DECRYPTION_FAILED` tras seleccionar almacén todavía no demostrado:** el script S4B comprobaba primero exit GPG aunque Docker/pg_restore puede cerrar el pipe en un error anterior y causar salida no-cero de GPG. No asumir aún que fallo sea de dependencias Supabase.

**Ajuste técnico autorizado por continuidad de S4:** reusar v04, `GNUPGHOME` actual, motor Docker Linux; **sustituir, no repetir sin corrección,** el script S4B por uno que capture y priorice marcadores `LAB` y `FIRST_ERROR` de Docker/pg_restore antes de culpar a GPG, drenando GPG stdout ante cierre de pipe, stderr concurrentes y señal GPG `DECRYPTION_OKAY` solo para confirmación de restauración completa. Laboratorio sin red, PGDATA y /tmp tmpfs. Emitir solo etiquetas sanitizadas. Si etapa devuelve fallo, no repetir a ciegas. No S2-R11, generación de respaldo ni cambios Supabase/Render. **S4 FULL RESTORE PENDIENTE** y S3 externas pendientes.

**Fuentes de referencia:** PostgreSQL 17 pg_restore (`https://www.postgresql.org/docs/17/app-pgrestore.html`), Docker tmpfs (`https://docs.docker.com/engine/storage/tmpfs/`), GnuPG status (`https://github.com/gpg/gnupg/blob/master/doc/DETAILS`). Documentación es análisis/preparación; la siguiente ejecución de restauración aún no ocurrió.

---

## SEC07 S4B — fallo reiterado tras seleccionar GNUPGHOME (23/11/2026)

**Reporte del propietario:** tras `BT_SEC07_S4B_GPG_HOME: SELECTED_FOR_SESSION` y repetir el bloque S4B, "me dijo lo mismo de nuevo". Se interpreta provisionalmente como reiteración del marcador anterior `GPG_DECRYPTION_FAILED`, pero el usuario **todavía no compartió el marcador literal del nuevo intento**. **No declarar** fallo permanente de clave, respaldo ni restauración por esa referencia ambigua. No reejecutar S4B completo.

**Defecto adicional identificado en el script anterior:** comprobar el exit code GPG antes que el resultado `pg_restore` puede enmascarar una terminación anticipada de Docker/restore y un pipe interrumpido como `GPG_DECRYPTION_FAILED`. Los dos keyrings que coinciden por ID no prueban desbloqueo. Error y su hipótesis siguen abiertos.

**Corrección diagnóstica pendiente de ejecución:** una única prueba aislada GPG explícitamente con `$env:GNUPGHOME` ya seleccionado, `--status-fd 2`, datos binarios descifrados a `System.IO.Stream.Null`, consumo concurrente stderr, sin Docker y sin escritura en archivos, que produzca solo códigos `DECRYPTION_OKAY`, `NO_SECKEY`, `BAD_PASSPHRASE` u otra categoría. Es diagnóstico de la falla **nuevo contexto GNUPGHOME**, no repetir S2-R11 completo. Si GPG da PASS, reparar clasificador/tubería del script restaurador en vez de investigar claves otra vez; si falla, resolver causa GPG según estado. No publicar secretos ni mensajes crudos. Sin cambios productivos; S4 pendiente.

---

## SEC07 S4B — correspondencia de claves v04 en dos almacenes (23/11/2026)

**Evidencia PowerShell 5.1 del propietario:** `BT_SEC07_S4B_MATCH: START`, `BT_SEC07_S4B_KEY_MATCH: MULTIPLE_MATCH`, `BT_SEC07_S4B_MATCH: COMPLETED`. El diagnóstico leyó únicamente metadatos públicos del paquete destinatario y registros de claves privadas/subclaves, no descifró el v04. Dado que se hallaron dos almacenes `GNUPGHOME` y ambos tenían registro `sec`, `MULTIPLE_MATCH` indica correspondencia de identificador de destinatario en **ambos**. Esto no prueba que las claves estén desbloqueables ni que el restore funcione.

**Causa probable reforzada, aún no comprobada:** los S4B previos invocaron GPG sin `--homedir` o `GNUPGHOME`, lo que hizo consultar el keyring predeterminado (`NO_SECKEY`); la custodia S1A sí tiene ambos keyrings pertinentes. **Próximo paso mínimo propuesto:** seleccionar el primero de los dos keyrings coincidentes configurando `GNUPGHOME` solo para la sesión PowerShell actual y ejecutar una vez el S4B ya preparado, sin modificar script ni backup. GnuPG documenta que `GNUPGHOME` establece el almacén cuando no se pasa `--homedir`. Si fallo, no repetir ciegamente: clasificar según marcadores y actualizar causa/solución verificada. No revelar rutas de custodia ni identificadores en salida; no producción, no deploy, no Codex. S2-R11 sigue PASS estructural, S4 pendiente.

---

## S4B — custodia GPG localizada: 2/2 almacenes con clave privada (23/11/2026)

**Evidencia Windows comunicada:** `BT_SEC07_S4B_KEYRING: START`, `BT_SEC07_S4B_KEYRINGS_FOUND: 2`, `BT_SEC07_S4B_KEYRINGS_WITH_SECRET: 2`, `BT_SEC07_S4B_NEXT: VERIFY_KEY_MATCH`, `BT_SEC07_S4B_KEYRING: COMPLETED`. **Hecho confirmado:** la custodia local S1A contiene dos almacenes `GNUPGHOME` que exponen registros `sec` de clave privada. **No confirmado:** que cualquiera corresponda a la subclave destinataria del ciphertext v04, que esté desbloqueable o que `pg_restore` funcione. Por tanto no crear ni importar claves ni repetir S2. Hipótesis reforzada (no demostrada) de que el script S4B consultó el almacén GPG predeterminado, distinto de los dos hallados.

**Acción mínima propuesta, todavía no ejecutada:** comparar solo metadatos `keyid` de los paquetes públicos destinatarios del v04 (`gpg --list-only --list-packets`, sin descifrar) con ID de las claves secretas/subclaves de cifrado en los dos almacenes (`gpg --with-colons --list-secret-keys --homedir`). Procesar datos únicamente en memoria, no mostrarlos ni guardar archivos. Reportar solo clase y recuento de coincidencia; si existen destinatarios ocultos/IDs cero o parser no reconoce formato, marcar `INCONCLUSIVE`, nunca inventar MATCH. Confirmación definitiva de descifrado/restore sigue separada.

**Estado:** S4 NO PASS; se espera resultado del cotejo. No modificar Supabase, Render, respaldos, claves ni S2; no usar Codex. Continuar documentación de error, causa y corrección verificada tras próximos marcadores.

---

## S4B — GPG NO_SECKEY y custodia S1A (23/11/2026)

**Evidencia nueva del PC:** `BT_SEC07_S4B_DIAG: START`, `BT_SEC07_S4B_GPG: SECRET_KEY_UNAVAILABLE`, `BT_SEC07_S4B_DIAG: COMPLETED`. El diagnóstico de GnuPG devolvió `NO_SECKEY` (clave secreta no disponible para el destinatario en el almacén consultado). **No demuestra** que la clave se haya perdido, que el respaldo v04 esté corrupto o que PostgreSQL haya fallado; no se llegó a restaurar.

**Revisión de evidencia ya documentada:** S1A registró `BT_SEC07_S1_IMPORTACION: PASS`, `BT_SEC07_S1_CANARY_RECUPERACION: PASS` y una custodia local `%LOCALAPPDATA%\\ByteTorque-Custodia-Criptografica-v1`, con almacén GPG aislado. Los procedimientos S4B anteriores invocaron `gpg.exe` sin `--homedir` ni `GNUPGHOME`, pudiendo usar el almacén predeterminado. Esta **discordancia de almacén es hipótesis probable, no causa todavía comprobada**.

**Corrección siguiente, acotada:** inspeccionar **solo metadatos locales de almacenes GPG existentes** bajo la custodia S1A (directorios `private-keys-v1.d` y registro `sec`), sin descifrar v04, crear llaves, importar secretos, copiar respaldos ni tocar producción. No imprimir rutas, identificadores ni huellas. Si se halla un almacén con clave privada, se debe confirmar después que la clave corresponde al destinatario del v04 y ejecutar el S4B usando explícitamente ese `--homedir`; si no aparece, revisar exportación privada protegida S1A con procedimiento autorizado. No repetir S2-R11; S4 permanece PENDIENTE. Registro de hecho, hipótesis, solución propuesta y verificación pendiente conforme a regla permanente.

---

## S4B — incidencia nueva de ejecución local (23/11/2026)

**Evidencia reportada por el propietario en PowerShell 5.1 (NO PASS):**
1. Primer intento: `BT_SEC07_S4B_INICIO: START` seguido de error Docker al acceder a `npipe:////./pipe/dockerDesktopLinuxEngine`: no existe la canalización / daemon Linux no disponible en esa ejecución. No se inició restauración; **no es fallo del backup**.
2. Intento posterior: `BT_SEC07_S4B_INICIO: START`, `BT_SEC07_S4B_STOP: GPG_DECRYPTION_FAILED`. La prueba original oculta el motivo detallado y **no demuestra corrupción de v04, falta de clave, contraseña incorrecta ni dependencia de Supabase**. No se obtuvo el primer error de `pg_restore`.
**Diagnóstico pendiente y solución propuesta no verificada:** no reejecutar el S4B completo; comprobar motor Linux Docker y aislar UNA operación GPG sobre el mismo v04, enviando salida binaria directamente a `Stream.Null`, clasificando solo `--status-fd 2`/exit code sin imprimir stderr, claves, rutas o datos. Si GPG funciona, revisar exclusivamente tubería/preparación de Docker; si no, resolver causa concreta de GPG. No repetir GPG/SHA/PGDMP/TOC estructurales S2-R11 de rutina ni generar otro respaldo. **S4 sigue PENDIENTE**.
**Regla de documentación:** conservar error y resultado exactos, separar hipótesis/solución/validación, y actualizar los mismos archivos con la causa comprobada cuando se obtenga. Solo documentación en `main`, `[skip render]`, sin deploy ni escritura Supabase.

---

## Regla permanente SEC07 — investigación, errores y soluciones verificadas (23/11/2026)

**Orden del propietario:** toda investigación técnica relevante, error real, causa, corrección y resultado debe quedar respaldada en `AGENTS.md`, `agent.md`, `roadmap.md` y, para seguridad, en `docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md`. Anotar **fecha, etapa, evidencia verificable, distinción entre hechos e hipótesis, corrección propuesta/aplicada, verificación real, estado y próxima acción**; sin volcar SQL, stderr sin sanitizar, nombres privados, datos de clientes, rutas locales, secretos o respaldos. Las investigaciones externas se revisan críticamente antes de incorporarlas. No convertir recomendaciones en PASS; dejar un solo checkpoint consolidado para el trabajo terminado, no una secuencia de micro-checkpoints. No repetir pruebas aprobadas ni usar Codex/Work sin necesidad concreta. Actualizar documentación tras cada error/corrección comprobada, sin alterar retrospectivamente el sentido de checkpoints anteriores.

**S4B — investigación independiente incorporada, ejecución PC aún PENDIENTE.** S2-R11 v04 (GPG, SHA-256, PGDMP offset 0 y TOC PG17) permanece **PASS estructural** y NO se repetirá ni se generará otro backup. S4A quedó `ISOLATED_RESTORE_NOT_COMPLETE`; el marcador `SUPABASE_DEPENDENCY_OR_ROLE_MISSING` agrupaba causas y **no identifica** dependencia concreta. Hipótesis: la imagen genérica `postgres:17-alpine` puede carecer de extensiones/roles/configuración Supabase; elegir alternativa compatible `supabase/postgres` PG17 **solo después de clasificar el primer ERROR/FATAL real**. El bloque S4B anterior fue sustituido por un candidato corregido: PGDATA `/var/lib/postgresql/data` y `/tmp` explícitos en `tmpfs`, red Docker `none`, sin bind mounts ni puertos; PowerShell 5.1 transmite bytes binarios por `BaseStream` sin BOM, lee ambos stderr concurrentemente y distingue códigos de GPG y Docker; error primero clasificado sin mostrar contenido. **Este nuevo script NO ha sido ejecutado ni aprobado en el PC**; no afirmar que toda ejecución Docker evite cualquier escritura del host ni que el backup sea restaurable hasta prueba completa. `--no-owner --no-acl` permite diagnóstico, NO certifica owner/ACL/GRANT/RLS. Restauración final: transacción única cuando sea compatible, nunca trabajos paralelos sobre stdin; verificar tablas/conteos agregados, integridad, permisos y aislamiento A/B. Diferenciar alcance PG de recuperación externa Auth, Storage, Edge, Render y secretos. Seguir el checkpoint S4A y detenerse ante error nuevo concreto antes de cambios. **No Supabase productivo, no Render, no despliegues, no claves ni respaldos en chat/GitHub; solo PC personal y `main`.**

Referencia: `docs/checkpoints/CHECKPOINT_BT_SEC07_S4A_RESTORE_DEPENDENCIA_PENDIENTE_20261121.md` y `docs/checkpoints/CHECKPOINT_BT_SEC07_S2_R11_BACKUP_CIFRADO_VALIDADO_20261121.md`.

---

## Publicación Render de BT-COM-01 y CP05 correo — 23/11/2026

**Autorización del propietario recibida y ejecución confirmada.**
Servicio estático Render existente `srv-dbqe4quc6qcc73f275jg` (`bytetorque.cl`), Auto-Deploy OFF.
Deploy manual por API **`dep-dc288ot6e07s73b23qo0`** terminado **LIVE**
el 23/11/2026 18:22:50 UTC, código exacto **`871b4835c94b1cb738046d96f45b28db753d70cf`**.
Despliegue anterior `dep-dc26hok9v7es73ch95u0` (`e0fee642`) quedó `deactivated`.
La CI principal del código [45237203282](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45237203282)
**SUCCESS**, incluidas pruebas TypeScript/Vitest Web/PWA, Android y compilación candidata
BT-COM-01D con variables solo en CI. La CI visual [45237203385](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/45237203385)
estaba todavía ejecutándose al documentar; aprobación visual BT-COM-01 previa por propietario.

**Alcance:** se publicó el código BT-COM-01 ZIP y la interfaz candidata de
revisión de correo CP05; **no se cambiaron flags ni servicios de Supabase,
SQL, Storage, Edge ni proveedor de correos**. No se activó LIVE-02 ni el
correo real. Por ello BT-COM-01 no es aún utilizable por taller en Render:
requiere gate privado / S4 integral restaurado y aprobación independiente.
El piloto CP05 lo ejecutará el propietario con datos y destinatario de prueba;
CP06 viene después. Esta nota de cierre documental no cambia el código desplegado.

---

## CP05 correo revisado / BT-COM-01 Render autorizado · 23/11/2026

El propietario **aprobó visualmente BT-COM-01**, CI general y visual de `5a837409` SUCCESS. Autoriza publicar esta integración CP05 en `main` y desplegar manualmente el código BT-COM-01 en el **servicio Render existente**, Auto-Deploy OFF. **No implica activar** variables de correo, migraciones SQL, Storage, funciones alojadas LIVE-02, envío externo, clientes reales ni configuraciones Supabase. Verificar SHA LIVE en Render antes de declarar despliegue completado.

Para el correo CP05 de cotización anterior al trabajo, se reutiliza `server/cp05`, Resend candidato y `quote_delivery_events`. El usuario operador confirma destinatario, revisión exacta y declaración de autorización de contacto; el servidor relee la revisión, archivo PDF, sesión, rol/taller y **dirección actual CP03** antes de pasar al proveedor. Nunca inferir consentimiento externo, recepción, firma o pago de esa declaración. El correo consolidado final de BT-COM-01 es **otra capacidad**, no activada.

Correo sigue OFF. **Antes de activar:** recuperación integral S4 verificada, permiso independiente para proveedor, remitente verificado y secretos solo del servidor, piloto inicial del propietario con correo propio y datos ficticios. Luego cierre de CP05 y CP06; no repetir otras auditorías o crear ramas.
---

## BT-COM-01 — ajuste focalizado de CI para ZIP privado (23/11/2026)

El commit `0f4af648` incluyó `src/entrega/closingZip.ts`.
En CI `45231658760`: TypeScript, Vitest, PWA, Android y builds previos
pasaron; falló únicamente el build privado BT-COM-01D porque el guardia
`official-public-boundary` no reconocía el módulo nuevo en su allowlist.
La corrección permite `closingZip.ts` **solo con** COM-01D preview, LIVE-02,
CP05 documentos y CP06 privado habilitados simultáneamente.
`verify-official-bundle.mjs` impide incluir ese módulo en compilaciones OFF.
No se relajan permisos SQL/servidor ni se altera lógica del ZIP.
La nueva CI debe confirmar el resultado; no anunciar PASS antes de verlo.

---

## BT-COM-01 — desarrollo de paquete documental (23/11/2026)

Partiendo de `main` posterior a LIVE-02 `1efdceb`, se publica con autorización
una acción de ZIP local con cotización CP05 original validada y las dos copias
históricas generadas desde LIVE-02. Se revalidan sesión/taller al comienzo y
antes de descargar; nada se envía ni archiva. Se añade un lector de bytes
al helper de archivo CP06 sin cambiar su validación. Sin cambiar backend,
Render, Auth ni datos. CI del candidato aún no ejecutada.
CP05 QA aprobada != CP05 integral del piloto terminada. Consultar
`docs/checkpoints/CHECKPOINT_BT_COM_01_PAQUETE_LOCAL_20261123.md`.

## BT-FLOW-LIVE-02 — entrega de código autorizada (23/11/2026)

Propietario: aprobación visual de CP05 confirmada y **autorización puntual**
para publicar código+documentación LIVE-02 sólo a `main`, con CI habitual.
Base e0fee642f41516968023c52a14fc2583f2bb0636. No hay autorización para Render/Supabase/flags/
migración/rollout ni ejecución con clientes reales. Recuperación S4 integral pendiente.
Se reutilizó el SQL, interfaz, RPC e historial existentes; se añadió lectura
visible de partidas/notas persistidas en CP05 y validación de respuestas RLS/RPC.
Escrituras remotas de LIVE-02 siguen OFF. Consultar roadmap y checkpoint LIVE-02;
el resultado de CI se reportará tras su ejecución y no debe inferirse aquí.

---

## CP05 — APROBADO EN QA por el propietario (23/11/2026)

El titular confirma emisión ficticia en `https://bytetorque.cl`: **COT-000001**,
**Taller ByteTorque de Pruebas**, vehículo **QA1234**, revisión **1**, total
histórico **$107.411 CLP**, mensaje «Revisión emitida y archivo privado verificado»,
estado **emitida e inmutable**, historial visible y botón «Descargar PDF emitido»
disponible. **APROBADO EN QA** para esa emisión y registro de revisión.
Fuente: evidencia funcional declarada por el propietario, no una ejecución nueva
de este agente. No acredita descarga efectiva del PDF, S4 integral ni permiso
para clientes reales. Correo externo OFF y backend limitado al taller QA se
conservan. No modificar estados manualmente en Supabase para registrar aprobación.

Rediseño compacto implementado y validado localmente sobre `ec5a665`: cabecera y
acciones sticky, pestañas persistentes, estado coherente y detalle histórico.
15/15 pruebas focalizadas, builds público/privado y seis recorridos Chromium PASS
(OFF: 390/1366; QA simulado: 360/390/768/1366). Sin operaciones alojadas nuevas.
Un único commit local `feat(cp05): compact quote workspace and record owner QA approval [skip render]`.
No publicar ni desplegar sin autorización posterior; aprobación visual nueva y
Safari/iPhone físicos pendientes.
Continuidad en el [checkpoint CP05 existente](docs/checkpoints/CHECKPOINT_BT_CP05_ENTREGA_FUNCIONAL_20261122.md).

---

## CP05 — entrega funcional local consolidada (22/11/2026)

Sobre main `f6937a1`, sin tocar CP04/CP06. Se reutilizan editor, RPC de borrador,
IVA, PDF R3 y archivo candidato; se completan conciliación GET tras escritura
confirmada, recuperación de emisión completada sin volver a renderizar y detalle
histórico. 66/66 pruebas CP05, PostgreSQL local, paquete Edge offline y builds
PASS; navegador 390/1366 e historial congelado PASS. Incidentes CP05-FUNC-01/02 y TEST-01…04, archivos exactos y resultados de
navegador en [checkpoint único](docs/checkpoints/CHECKPOINT_BT_CP05_ENTREGA_FUNCIONAL_20261122.md).
Código/SQL solo locales, sin push/deploy. S4 integral pendiente: no activar SQL,
Storage, Edge, emisión ni correo reales. Revisión/publicación requieren permiso.
No reabrir S4I ni repetir multipunto para continuar este bloque.

## Continuidad consolidada - main publicado, despliegue pendiente (22/11/2026)

GitHub main verificado en efc87801caefe1e501805e46d5733f72507f43d0: el multipunto oficial YA ESTA IMPLEMENTADO y PUBLICADO en codigo.47/47 pruebas y A4 unica corresponden a la evidencia del entorno desarrollador y al checkpoint BT-INS-PDF-02; no se repitieron ni modificaron aqui. Despliegue efectivo de esta revision NO verificado; no confundir publicacion con disponibilidad productiva. Las notas inferiores que dicen sin push son historicas.

S4I integrado anteriormente en0bb0ea59d78d:11 archivos,CI general/oficial SUCCESS,sin deploy. Auth/CORS se conservan. S4 integral PARCIAL;respaldo manual operativo cada2dias;automatizacion R6 cancelada. Mantener Render OFF hasta autorizacion especifica; After CI Checks Pass es propuesta futura,no permiso para desplegar.

No reimplementar,investigar o probar el multipunto. Siguiente publicacion propuesta SOLO documental,tras revision y autorizacion de staging/commit/push;sin ramas nuevas,SQL,flags,Storage,Edge,correo o cambios productivos. Nunca copiar carpetas o documentos privados completos desde ZIP sobre main.

---

## BT-INS-PDF-02 — formato oficial CP04 A4 único (22/11/2026)

Implementado y validado **localmente** sobre `0bb0ea5`, única main; sin push/deploy.
34 componentes, estados guardados y tres colores; notas completas en expediente.
47 pruebas pertinentes PASS, TypeScript/builds público/privado PASS; UI PDF
1366/390 byte-idéntico entre preview/descarga, geometría A4/34 X verificadas;
regresión CP04/autosave 11 resultados PASS. PDF02-INC-01…04 resueltos en
[checkpoint](docs/checkpoints/CHECKPOINT_BT_INS_PDF_02_DISENO_OFICIAL_A4_20261122.md).
Técnico/combustible/horas no persistidos muestran «—»; nombres extremos que no
caben bloquean PDF sin truncar. Falta aprobación visual, publicación y deploy
expresos. No tocar S4H, backups, Supabase ni CP05 para continuar este formato.

## SEC07 S4H - continuidad y publicacion controlada (22/11/2026)

S4 integral PARCIAL. Respaldo manual PostgreSQL OPERATIVO; uso por el titular cada 2 dias, sin programacion automatica ni borrado. No reactivar S5C-R6 ni repetir pruebas de respaldo aprobadas.

Preparacion local S4H: guarda de autoridad para clientes pendientes tras logout/cambio de taller y CORS exacto para dominios canonicos. 24 casos nuevos PASS mediante adaptador Node sin red; Deno no disponible y runtime Edge pendiente. Esto no revoca access JWT copiados ni acredita cambios remotos. Mantener identidad confirmada, membresias activas, permisos y RLS.

Leer [procedimiento S4H](docs/recovery/SEC07_S4H_INTEGRACION_SEGURA.md). Historicos inferiores conservados; sus instrucciones de automatizacion/exportacion no reactivan autorizaciones. Solo main, nunca push/deploy/migraciones automaticos. Render On Commit requiere pausa autorizada y verificada antes de publicar; skip render es defensa adicional. No publicar material privado ni copiar el ZIP completo.

---

## BT-SEC07-S4A-SUPABASE-DEPENDENCY-CLASS-NOT-SPECIFIC-20261121

R11 v04 archivada cifrada y manifest SHA PASS; R4A S4A inició restore contenedor PostgreSQL17 sin red en tmpfs, GPG integrity + header PASS, `RESTORE_CLASS SUPABASE_DEPENDENCY_OR_ROLE_MISSING` y STOP. Esta clase es broad grep (role/extension/function/type/relation); fallo real específico aún desconocido. S4 restaura NO PASS. No remediar a ciegas, no repetir export, no modificar producción. S4B clasificar primera línea ERROR del stderr pg_restore dentro del contenedor y solo emitir códigos, jamás SQL/descripciones/nombres ni datos. S2 sigue cerrado estructural. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_S4A_RESTORE_DEPENDENCIA_PENDIENTE_20261121.md).

## BT-SEC07-S2-R11-CLOSED-STRUCTURAL-20261121

S2 **PASS_BACKUP_AND_TOC** evidenciado Windows: v04 cifrada PGDMP offset0, GPG integridad PASS, PostgreSQL17 Linux TOC PASS, SHA256 PASS y manifest creado, v03 intacto, sin nueva conexión a prod. S2 cerrado para respaldo estructural en PC; S4 RESTORE real PENDIENTE. Siguiente usar solo v04 final + hash manifest, restaurar en contenedor PG17 aislado sin red/volúmenes persistentes e informar dependencias faltantes sin exponer datos. BOM UTF8 + compatibilidad .NET PS5.1 corregidos, mantener UTF8 sin BOM antes de arrancar proceso. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_S2_R11_BACKUP_CIFRADO_VALIDADO_20261121.md).

## BT-SEC07-LOG-OUTPUT-NOT-COMMANDS-20261121

Incidente de uso Windows: usuario ejecutó textos `BT_SEC07_S2_R10_...: PASS` como comandos, provocando `CommandNotFoundException`. No implica fallo técnico S2; R10 PASS y R11 pendiente. Siempre distinguir 'CÓDIGO para ejecutar' y 'RESULTADO esperado, NO pegar'. Instrucción mínima Ctrl+C si línea activa y copiar exclusivamente el bloque completo PowerShell de R11 `& { ... }`. [Registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-S2-R10-WINDOWS-NO-BOM-FIX-TOC-PASS-20261121

Resultado real `PASS_TOC_NO_NEW_FILE`: v03 existente GPG íntegro, payload 3-byte UTF8 BOM + PGDMP, omitido BOM, Linux Docker pg_restore --list PASS; SHA fuente intacto, sin producción. Propiedad StandardInputEncoding .NET Framework unavailable confirmada, uso `Console.InputEncoding=UTF8Encoding(false)` antes de iniciar proceso y restaurar funcionó. No hay v04 partial de R9. R11 debe generar v04 CIFRADO NUEVO sin BOM mediante stream binario no-BOM, validar PGDMP offset 0 y TOC Docker y registrar SHA/manifiesto antes de cerrar S2. Nunca repetir pg_dump ni pedir USB. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_S2_R10_LINUX_TOC_PASS_20261121.md); main docs [skip render].

## BT-SEC07-S2R9-STANDARDINPUTENCODING-DOTNET-FRAMEWORK-INCOMPATIBLE-20261121

R9 abortó `CREATE_CLEAN_CIPHER / LOCAL_ERROR_UNCLASSIFIED` tras validar Docker local y key. R9 contenía `ProcessStartInfo.StandardInputEncoding`, propiedad NO disponible en .NET Framework (Windows PowerShell 5.1); causa MUY PROBABLE, aún pendiente confirmación en PC. Evitar R9/repetir. No introducir nuevas dependencias ni reutilizar copias históricas; preservar v02/v03 y posible v04. Próxima vía compatible: `Console.InputEncoding= new UTF8Encoding(false)` durante Process.Start para controlar preámbulo StdIn, restaurar enseguida; probar lectura TOC con bytes PGDMP offset0 en Docker antes de crear derivado, sin producción. Ver [registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-R8-BOM-CONFIRMADO-STANDARDINPUT-ENCODING-20261121

R8 identificó UTF8_BOM EF BB BF antes de PGDMP en v02 y v03 a offset 3, ambas GPG PASS. R6 retiró 3 bytes pero R8 derivado los contiene otra vez. Causa inmediata: prefijo BOM; origen técnico probable: `.NET StreamWriter Process.StandardInput` y input encoding por defecto en PS5.1. Reparación planeada no verificada: `ProcessStartInfo.StandardInputEncoding = new UTF8Encoding(false)` para GPG stdin y Docker stdin; eliminar sólo el BOM conocido, generar v04 nuevo y exigir PGDMP offset0, GPG+Docker Linux pg_restore TOC+SHA. Conservar v02/v03 intactos, no DB/pg_dump. R8 entrada completa anotada en [registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-R7-NEW-CLEAN-HEADER-INVALID-20261121

R7 Docker ni siquiera recibió archivo: abortó en MAGIC_CHECK antes de pipe con `CLEAN_ARCHIVE_MAGIC_INVALID` de derived `_clean_v03`, archivos preservados, producción no conectada. S2 aún no certificada. R5/R6 muestran prefijo de 3 bytes en original; nuevo derivado podría repetirlo durante descifrado, pero causa NO corroborada. Comparar ambas firmas/offsets y clasificación segura local con GPG decryption complete, sin nuevo ciphertext, sin datos visibles. Actualizar registro al comprobar el origen. [Registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-S2R6-THREE-BYTE-PREFIX-TOC-STILL-FAILS (21/11/2026)

R6: prefix 3, PGDMP found, source decrypt GPG PASS, derived encrypt PASS, derived GPG readback PASS; `pg_restore --list` NONZERO, error class OTHER. El error de cabecera R4 se explica por prefijo de 3 bytes, pero retirar prefijo NO arregló todo. Preservar original `_v02...partial` y nuevo derivado `_clean_v03...partial` sin re-ejecutar R6, no usar producción. Próxima acción: clasificar error real `pg_restore` desde derivado v03 en un único chequeo local, sin salida con datos. Ver [registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-S2R5-RECOVERABLE-MAGIC-WITH-PREFIX-20261121

R5 Windows confirma GPG exit0/integrity, contenido descifrado con firma PGDMP **desplazada dentro primeros 96 bytes**. pg_restore antes devolvía NONZERO; prefijo explica rechazo header, origen exacto del prefijo pendiente. No descartar `.partial`, no nuevo pg_dump ni DB. Corregir sólo archivo derivado cifrado LOCAL eliminando preámbulo antes de PGDMP; verificar TOC/cipher/custodia/manifest antes de certificar; si falla, preservar. [Registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-S2-R4-NOT-PGDMP-20261121

R4 read-only: `PARTIAL FOUND_UNIQUE`, `ARCHIVE_MAGIC NOT_PGDMP`; STOP, producción no conectada y archivos preservados. Evitar reintentar `pg_restore` sobre misma copia: necesita cabecera PGDMP. R3 GPG exit0, TOC exit nonzero. Causa pendiente, NO afirmar contenido/dump recuperable. Una clasificación local segura de stdout descifrado (longitud, tipo de cabecera, status GPG) sin exponer bytes para aislar origen. No nuevos backups ni reexport hasta corregir. Ver [incidentes](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-S2R3-RESTORE-NONZERO-20261121

Desde archivo cifrado S2-R2 existente: GPG exit0, pg_restore --list exit nonzero. No promueve archivo, no manifiesto nuevo, no toca prod. No asumir corrupción o pipe; consulta oficial PostgreSQL17 confirma stdin válido para pg_restore sin --jobs. Próxima lectura puntual cabecera `PGDMP` y clasificación sanitizada de stderr/estado pg_restore para causa comprobada. [Registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md). No repetir dump.

## BT-SEC07-S2R2-TOC-PIPE-STOP-20261121

Windows S2-R2 confirmó pg17/verify-full/transaction READ ONLY + `ENCRYPTED_DUMP PASS` pero `ARCHIVE_TOC_READBACK_FAILED`. HAY archivo `.partial` candidato, sin manifiesto ni certificación. No repetir S2/db/dump ni usar archivos antiguos. Reanudar localmente desde `.partial`; separar pg_restore --list exit/TOC y GPG decrypt exit/status, drenar stdout completo incluso tras cierre temprano de pipe (posible causa no confirmada). Resolver y registrar en AGENTS, agent, roadmap, incidentes sólo con Windows PASS. [Registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md).

## BT-SEC07-INCIDENT-LOG-PERMANENT-20261121

Nueva regla explícita usuario: tras encontrar soluciones, documentar siempre en roadmap/agent/AGENTS y registro operativo con error, causa CONFIRMADA vs hipótesis, arreglo, prueba/verificación, prevención. S2 preflight `IDENTIDAD_O_SOLO_LECTURA_INCORRECTA` sigue abierto: psql conectó/terminó exit0 pero CASE mezcló 3 condiciones, `PGOPTIONS` read-only quizá no aplicado por pooler; solución propuesta transacción explícita READ ONLY y verificación por columnas. `pg_dump` S2 NO iniciado, no hay copia real. [Registro](docs/BT_SEC07_REGISTRO_INCIDENTES_OPERATIVOS_20261121.md). No exigir USB, sin cambios prod.

## BT-SEC07-USER-DECISION-PC-ONLY-BACKUP-20261121

Titular eliminó copias en dos USB: **NO EXIGIR USB ni detener S2**. Custodia sólo PC, S1A GPG y canary PASS_LOCAL_ONLY. Riesgo residual pérdida/compromiso de PC no cubierto, no afirmar resiliencia 3-2-1. S2 primer dump PG17 prod nuevo con TLS verify-full, read-only, stdin/stdout binarios a GPG y manifiesto local; S3 cobertura Auth/Storage/roles, S4 restore real aislado, S5 retención/automatización PC solamente. [Checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_S1B_PC_SOLO_DECISION_S2_REAL_20261121.md); main docs [skip render].

## BT-SEC07-S1A-LOCAL-RECOVERY-PASS-20261121

Clave nueva: cert Ed25519, cifrado Curve25519; export privado GPG protegida S2K, canary ficticio desde GNUPGHOME vacío PASS_LOCAL_ONLY comunicado por dueño. NO hay custodia externa ni recovery sin caché y S1 no cerrado globalmente. Incident $home alias $HOME protegida en PowerShell resuelto usando $gpgHome. Ver [S1A checkpoint](docs/checkpoints/CHECKPOINT_BT_SEC07_S1A_RECUPERACION_CRIPTOGRAFICA_LOCAL_PASS_20261121.md). Prioridad: copia real a dos USB físicos distintos, SHA/readback, recovery desde medios; contraseña aparte. Ningún secret/DB/backup/identificador privado en repo público. Main docs [skip render].

## BT-SEC07-S0-WINDOWS-PASS-S1-PENDIENTE (21/11/2026)

S0 en PC Windows informó PASS de preflight, 8/8 carpetas, ACL/owner, NotContentIndexed, 3 documentos; sin secretos, sin producción, sin modificar legados. Refiere a [checkpoint S0](docs/checkpoints/CHECKPOINT_BT_SEC07_S0_ESTRUCTURA_ACL_WINDOWS_PASS_20261121.md). S1: clave GPG nueva/custodia FUERA de árbol de respaldos, canary cifrado+importación en GNUPGHOME vacío+descifrado, y dos medios físicos externos independientes por verificar. No confundir canary local con recuperación ante pérdida de PC. No usar secretos ni fuentes de producción en S1. Repo en metadatos figura public; no subir contenido sensible. Main y docs [skip render].

## BT-SEC07-SECURITY-REAL-FRESH-START-CP79

Usuario pidió explícitamente **REINICIO ORGANIZADO de infraestructura seguridad/backup, no código app**, con llaves nuevas, carpetas nuevas, backups nuevos, custodia externa, restores y documentación completa; **sin reutilizar legados** y **sin borrar** legados. Inicio por S0 PowerShell completo inline, luego S1 GPG nuevo y recovery canary, S2 pg_dump real, S3 cobertura roles/ACL/RLS + Supabase/Render servicios, S4 restore aislado, S5 segunda copia 3-2-1/automatización, S6 seguridad app/Auth/RPC/TLS. Contrato [base SEC07](docs/BT_SEC07_NUEVA_BASE_SEGURIDAD_REAL_20261121.md), [CP79](docs/checkpoints/CHECKPOINT_BT_SEC07_REINICIO_SEGURIDAD_REAL_ORGANIZADO_20261121.md). Leer AGENTS/agent/roadmap + HEAD antes de tocar repo, main única rama, docs [skip render]. **Nunca secretos en GitHub/chat** y PowerShell SIEMPRE íntegro en el chat. Auditoría read-only hoy: Supabase PG17.11 ACTIVE_HEALTHY, 6 SECURITY DEFINER RPC, 8 private no-policy RLS, Auth leaked password prevention OFF; no concluye vulnerabilidad sin QA. No producción modificada, security not certified.

## BT-SEC07-R3-PRIVATE-FILE-ARMORED-MESSAGE-NOT-KEY-78

Windows metadata header: `EXTENSION OTHER_OR_HIDDEN_EXTENSION`, `HEADER ASCII_ENCRYPTED_MESSAGE` para supuesto privado. 160B permiten observar armor PGP MESSAGE, no clave OpenPGP exportada; **no se descifró** ni importó. No asumir contenido interno ni clave perdida; archivo no termina efectivamente en .pgp/.asc/.gpg. Pública .asc PRIMARY_MATCH manifest, privada no validada, GPG real falla por ahora. Próxima: ubicar archivo verdadero de clave privada o proceso de encapsulado con permiso aparte; evitar renombrar/descifrar. [CP78](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_PRIVATE_FILE_IS_ARMORED_MESSAGE_NOT_KEY_20261121.md).

## BT-SEC07-R3-PUBLIC-ASC-PRIMARY-MATCH-PRIVATE-PGP-HEADER-PENDING-77

CP76 PUBCHECK Windows del propietario PASS: `.asc` pública reconocida y PRIMARY_MATCH con manifest; `.pgp` privado NO accedido. El supuesto privado necesitó «Todos los archivos» aunque CP75 filtro incluía *.pgp; verificar extensión real sin exponer nombre. Bloque PowerShell INLINE entregado para leer 160 bytes de encabezado del archivo identificado como privado y clasificar ARMOR/BINARY_PGP_CANDIDATE/OTHER, sin GPG ni import/decrypt. Pendiente salida; no certificar recuperación. [CP77](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_PUBLIC_ASC_PRIMARY_MATCH_PRIVATE_PGP_HEADER_PENDING_20261121.md).

## BT-SEC07-R3-KEY-FILE-FORMAT-STOP-PUBLIC-ASC-FOUND-76

Propietario CP75 `STOP_KEY_FORMAT_OR_READ` con archivo privado `.pgp`; encontró clave pública `.asc`. Causa del STOP desconocida, puede no ser paquete secret-key OpenPGP directamente; no renombrar ni importar. Próximo paso: examinar solo public `.asc` con GPG show-keys y comparar huella con manifest, PowerShell INLINE y salida `BT_SEC07_PUBCHECK_*` sin UID, huellas ni rutas. No decrypt ni GPG/TOC real. [CP76](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_KEY_FILE_FORMAT_STOP_PUBLIC_ASC_FOUND_20261121.md).

## BT-SEC07-R3-PRIVATE-KEY-FILE-FINGERPRINT-READONLY-AUTHORIZED-75

Permitido SOLO leer metadatos de archivo de clave privada original + manifest para cotejar fingerprints, sin `--import`/`--decrypt`. PowerShell íntegro en chat: OpenFileDialog doble, GNUPGHOME aislado en TEMP con GPG `--show-keys --with-colons`, salida sanitizada MATCH primary/subkey y secreto record list, cleanup TEMP. Test GPG sintético Linux ok, **Windows real pendiente**. Match no certifica clave desbloqueada ni paquete real; permisos separados para importación/descifrado posteriores. CP74 keyring normal NONE_LISTED. [CP75](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_PRIVATE_KEY_FILE_FINGERPRINT_READONLY_AUTHORIZED_20261121.md).

## BT-SEC07-R3-GPG-METADATA-NO-SECRET-KEYS-LISTED-74

Windows CP73 terminó: manifest recipient DECLARED, GPG FOUND, `SECRET_KEYS NONE_LISTED` y `RECIPIENT_MATCH NO_EXACT_MATCH_IN_LIST`, `DECRYPTION NOT_ATTEMPTED`, `PASSPHRASE NOT_REQUESTED`. Conclusión estricta: no hay claves privadas **listadas en keyring local consultado**, no que estén perdidas en absoluto. Posible causa de CP72 GPG STOP. Localizar clave privada original de forma segura, no compartir/importar ni repetir decrypt sin permiso; no crear clave nueva para descifrar copia antigua. CP67 solo consistencia cifrada parcial. PowerShell siempre inline CP66. [CP74](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_METADATA_NO_SECRET_KEYS_LISTED_20261121.md).

## BT-SEC07-R3-GPG-METADATA-DIAG-AUTHORIZED-73

Permiso nuevo: inspección SOLO manifest y lista metadatos claves privadas GPG locales, sin ciphertext/decrypt. PowerShell completo entregado directo en chat (CP66), sin ZIP; imprime solo marcadores. Compara `recipient_fingerprint` opcional de manifest con `fpr` de `sec/ssb` de `gpg --list-secret-keys --with-colons`; sin imprimir UID, fingerprint ni ruta. MATCH ≠ descifrado posible, NO_MATCH ≠ clave definitivamente ausente; no diagnostica BAD_PASSPHRASE/Pinentry. Aún sin salida Windows, CP71 real decrypt STOP. [CP73](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_METADATA_DIAG_AUTHORIZED_20261121.md).

## BT-SEC07-R3-REAL-TOC-STOP-GPG-DECRYPTION-FAILED-72

Win real CP71: manifest PARCIAL + SHA ciphertext MATCH + GPG/PG17 PRESENT; `STOP_GPG_DECRYPTION_FAILED`, no TOC ni restore certificado. Docker luego abierto es irrelevante salvo diseño con contenedor (el inspector usa ejecutables nativos). Fuente ZIP exacta: `gpg --batch --no-tty --status-fd 2 --output - --decrypt` y cualquier exit!=0 devuelve STOP sin causa, stderr se oculta. Puede faltar clave privada, fallar agent/Pinentry, etc; no inferir corrupción ni identificar causa. Antigua herramienta encrypt public-key con fingerprint, 19/11 puede ser exportador distinto. Nueva autorización para diagnóstico de metadatos de destinatario vs secret keys y estado GPG seguro, sin nuevo decrypt. PowerShell siempre íntegro en chat. [CP72](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_REAL_TOC_STOP_GPG_DECRYPTION_FAILED_20261121.md).

## BT-SEC07-R3-GPG-TOC-REAL-LOCAL-RUN-AUTHORIZED-71

Usuario autorizó inspección local UNA VEZ del backup 19/11: GPG real con keyring/agent + PG17 `pg_restore --list` por pipes, no conexión ni restore; PowerShell completo entregado directamente en chat. ZIP SHA `dd6e5b7851039eefbc5d01c3245899fa9f13e689f402b645829984bebbc24a58`, 37/37 sintéticos Windows CP70 y extracción revalidada. Todavía NO tenemos salida GPG/TOC real Windows; si STOP no reintentar sin diagnóstico. Un PASS sería TOC solamente, no roles/ACL/restore, manifest sigue parcial. [CP71](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_TOC_REAL_LOCAL_RUN_AUTHORIZED_20261121.md).

## BT-SEC07-R3-GPG-TOC-PREP-V1-WINDOWS-SYNTHETIC-PASS-70

Windows propietario verificó ZIP y aprobó **37/37 tests sintéticos**, GPG real NO llamado, pg_restore real NO llamado, keyring y backup real NO accedidos. `REAL_TOC_WINDOWS: NOT_CERTIFIED` esperado para pruebas ficticias. No repetir. CP67 SHA internos de copia parcial sí PASS. Puerta siguiente requiere autorización expresa para descifrado LOCAL read-only de `database.dump.gpg` con keyring histórico y pg_restore --list sin DB/restore; después permiso distinto para restore aislado. Regla PowerShell íntegro en chat. [CP70](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_TOC_PREP_V1_WINDOWS_SYNTHETIC_PASS_20261121.md).

## BT-SEC07-R3-REAL-GPG-TOC-READER-PREP-V1-69

Preparado inspector GPG→TOC en ZIP **PRIVADO**, 11554 bytes SHA256 `dd6e5b7851039eefbc5d01c3245899fa9f13e689f402b645829984bebbc24a58`; 37/37 tests ficticios PASS antes/después ZIP. Bloque PowerShell INLINE recibido por propietario solo para validar paquete y fixtures; no se ejecuta inspector real todavía. Futuro GPG→pg_restore --list mediante pipes binarios, con estado de cifrado e indicadores de MDC, sin archivo plaintext escrito deliberadamente y sin salida de metadatos privados. Exige permiso nuevo para leer keyring y ciphertext, GPG agent puede mantener caché. Restores/ACL/roles/SSL pendientes. [CP69](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_REAL_GPG_TOC_READER_PREP_V1_20261121.md).

## BT-SEC07-R3-GPG-TOC-SYNTHETIC-HANDOFF-68

Autorizada y entregada preparación exclusivamente sintética (no backups reales): ZIP `BT_SEC07_R3_GPG_TOC_SYNTHETIC_GATE_20261121.zip` SHA256 `1c6dfc5111202d2c2f6d97c913a433acbf60ef1a4766dcd3a8d3fc3a59015adb`, 6475B, **59/59 tests nuevos PASS antes y después extracción**. Simula clasificador de señales GPG y TOC inventado, no usa GPG ni pg_restore y no acepta rutas de usuario. CP55 TOC 40 sintéticos ya hecho, evitar duplicación. Próximos hitos con permisos distintos: GPG/TOC real aislado; recuperación DB aislada con roles/owners/ACL/RLS y componentes excluidos; nueva generación y automatización de backups. CP67 cifra/manifest parcial PASS pero no recuperabilidad. PowerShell íntegro en chat CP66. [CP68](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_TOC_SYNTHETIC_HANDOFF_20261121.md).

## BT-SEC07-R3-MANIFEST-V4-WINDOWS-CIPHERTEXT-PASS-67

V4 ejecutada en Windows por propietario sobre respaldo local 19/11: 69/69 tests PASS, selector YES, `PARTIAL_BACKUP_DECLARED`, proyecto/backup_id MATCH, tamaños MATCH, SHA MATCH_MANIFEST_ONLY, `PASS_LOCAL_CIPHERTEXT_CONSISTENCY_ONLY` y `PASS_CIPHERTEXT_ONLY_NOT_RESTORE`. Cierra verificación de consistencia local, **no** certifica autenticidad externa, GPG, SQL dump recuperable, roles/owners/ACL ni restore. Próximas puertas independientes: referencia externa de hash, GPG aislado/TOC read-only y restauración aislada con permiso nuevo; SSL enforcement pendiente sin tocar. PowerShell siempre completo en chat. [CP67](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_MANIFEST_V4_WINDOWS_CIPHERTEXT_PASS_20261121.md).

## BT-SEC07-POWERSHELL-INLINE-RULE-V4-AUTHORIZED-66

Regla del titular: siempre entregar el ejecutor PowerShell íntegro EN EL CHAT; archivo .ps1 opcional. Autorizada ejecución local V4 de solo lectura, bloque ya entregado con comprobación ZIP V4 SHA 9fea99fb10eab18e6ba2ee78b51ad78e54b82f407f8fe7d45d284bc237fbdd0f y preflight 69 pruebas. Pendiente salida real Windows; no GPG/SQL/restore/SSL. [CP66](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_POWERSHELL_INLINE_RULE_V4_AUTHORIZED_20261121.md).

## BT-SEC07-R3-MANIFEST-PARTIAL-V4-OFFLINE-READY-65

Con autorización para PREPARAR (no ejecutar backup real), reconstruido V4 sobre V3: `full_project_backup=false` explícito ahora reporta `PARTIAL_BACKUP_DECLARED` pero permite verificar tamaño/SHA cifrado; flags inválidos/missing STOP. ZIP V4 SHA `9fea99fb10eab18e6ba2ee78b51ad78e54b82f407f8fe7d45d284bc237fbdd0f`, 8720B; ejecutor PowerShell SHA `a69899bb3adb9c514d8eef0b9325ca3ed80bc53a0dd49db83933fe1c8148985e`, 2361B. 69/69 sintéticos PASS antes y después ZIP. Windows V4, manifiesto real SHA aún pendientes. Fallos preparatorios de mocks sys.argv y falso positivo gpg textual corregidos. No GPG/SQL/restore/SSL. [CP65](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_MANIFEST_PARTIAL_V4_OFFLINE_READY_20261121.md).

## BT-SEC07-R3-WINDOWS-V3-INCOMPLETE-DECLARATION-STOP-64

Windows propietario: `PACKAGE_V3 VERIFIED`, `PASS_53_OF_53_SYNTHETIC`, `MANIFEST_AUDIT STOP_INCOMPLETE_BACKUP_DECLARED`, `MANIFEST_WINDOWS_V3 STOP`. Fuente V3 ZIP SHA verificado: `full_project_backup` debe ser exactamente true o se detiene **antes de comparar hashes/tamaños de .gpg**. Dos `BACKUP_SELECTED:NO` son marcadores al inicio, no evidencia de selección fallida. No editar manifiesto ni afirmar cifrado inválido. Proponer versión verificador de **consistencia parcial** que informe bandera incompleta sin convertirla en PASS global, bajo nuevo permiso. Sin GPG/SQL/restore/SSL. [CP64](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_WINDOWS_V3_INCOMPLETE_DECLARATION_STOP_20261121.md).

## BT-SEC07-R3-WINDOWS-V3-LAUNCHER-DELIVERED-63

Entregados al dueño ZIP V3 7334B SHA `07316406274f1b2662e5a5978fb039b6751ab35cd58acb6227b466667308b484` y lanzador `BT_SEC07_EJECUTAR_V3.ps1` 2195B SHA `f10991a2600cb0ba6f1214ab3525a0c22e5b61af646700f3c8c7598179e6771c`. Hallazgo más reciente 19/11 con manifest y database+roles catalog ciphertexts; todavía **sin resultado Windows V3**. Ejecutar solo PowerShell con ZIP hash validado y 53 tests, luego seleccionar manifest, recibir `BT_SEC07_*`. Sin GPG/SQL/SSL/restore ni certificar roles SQL. [CP63](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_WINDOWS_V3_LAUNCHER_DELIVERED_20261121.md).

## BT-SEC07-R3-GPG-SIZES-PARTIAL-62

Capturas Windows: carpeta con 2 archivos total 89.242 bytes, de los cuales un `.gpg` tiene tamaño lógico 151 bytes y 0 bytes en disco (nombre recortado/no identificado). No certificar que el pequeño sea `roles.sql.gpg`; si ambos pertenecen a carpeta, otro ~89.091 bytes. Falta `manifest.json`. Pedir solo identificación del archivo de 151B y tamaño separado de ambos; no descifrar, generar manifest, repetir V3/SQL/restore. [CP62](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_SIZES_PARTIAL_20261121.md).

## BT-SEC07-R3-GPG-EXTENSIONS-CONFIRMED-SIZES-PENDING-61

Propietario mostró extensiones en Explorer: `database.dump.gpg` y `roles.sql.gpg` fechados 17/11/2026 11:42, sin `manifest.json` visible. No se conoce tamaño ni integridad/cifrado verdadero de contenido. Próximo: Propiedades > Tamaño de cada archivo, lectura visual de metadatos; no ejecutar V3 de nuevo ni generar manifest ni GPG/SQL/restore. [CP61](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_EXTENSION_CONFIRMED_SIZES_PENDING_20261121.md).

## BT-SEC07-R3-MANIFEST-NOT-VISIBLE-WINDOWS-60

Capturas Windows del titular: selector V3 muestra cero archivos JSON; filtro sin opción `Todos los archivos`; Explorador en carpeta `bytetorque-local-20261117T1441...` solo muestra `database.dump` y `roles.sql` (17/11 11:42), sin `manifest.json` visible. **No se confirmaron extensiones completas, tamaño, hashes, naturaleza del contenido ni integridad**. Cancelar selector, verificar visualmente extensiones/tamaños con Ver→Mostrar→Extensiones de nombre de archivo y Detalles. No manifest manual, no GPG/SQL/restore ni reintento sin diagnóstico. [CP60](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_MANIFEST_NOT_VISIBLE_WINDOWS_20261121.md).

## BT-SEC07-R3-MANIFEST-WINDOWS-V3-PACKAGE-59

Entregado paquete ZIP privado nuevo **V3** al propietario al no recuperarse bytes V2 original: `BT_SEC07_R3_MANIFEST_READONLY_WINDOWS_V3_20261121.zip` SHA256 `07316406274f1b2662e5a5978fb039b6751ab35cd58acb6227b466667308b484`, 7334B. 53/53 tests sintéticos Linux PASS antes/después ZIP, compatibilidad Windows simulada NO certificada. El verificador coteja localmente manifest/ciphertext sin descifrar ni SQL/SSL/PG/red. Próximo: propietario valida hash V3 en Downloads, ejecuta runner sintético y solo con PASS selecciona manifest. STOP sin reintento. [CP59](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_MANIFEST_WINDOWS_V3_PACKAGE_20261121.md).

## BT-SEC07-R3-CHAT-CONTINUITY-V2-WINDOWS-PENDING-58

Verificados `AGENTS.md`, `agent.md`, `roadmap.md`, CP57 y HEAD `1be3b7f` en GitHub. **Sin nuevo Windows real/backup inspeccionado**; ZIP V2 original sólo documentado, SHA `950651ceed451e4156847e3af8b02cdb888f3856a479467e3905cb6ddcab92fe`, 53/53 pruebas sintéticas offline anteriores. Próximo: propietario verifica hash en Descargas y usa bloque PowerShell CP57; con tests PASS se permite selector de `manifest.json`, read-only; ante STOP no reintentar. Github informó repositorio público, no modificado. Sin SQL/GPG/restore/SSL/deploy. [CP58](docs/checkpoints/CHECKPOINT_BT_SEC07_R3_CHAT_CONTINUITY_V2_WINDOWS_PENDING_20261120.md).

## BT-SEC07-R3-MANIFEST-WINDOWS-V2-REGRESSION-FIX-57

Usuario reportó V1 `BT_SEC07_PACKAGE: VERIFIED`, tests `48` fallidos `15 fails/5 errors/2 skipped`, `MANIFEST_TESTS: STOP` y **NO SELECTOR**. Preflight se detuvo ANTES de abrir backup real. INC-57: comparación cruzada demasiado estricta `Path.lstat()` contra `os.fstat()` en Windows. V2 ZIP privado `BT_SEC07_R3_MANIFEST_READONLY_WINDOWS_V2_20261120.zip` SHA256 `950651ceed451e4156847e3af8b02cdb888f3856a479467e3905cb6ddcab92fe`, 10777 B, 53/53 nuevos tests completos PASS antes y después de extracción, incluye fstat Windows simulado y runner sanitizado. **Windows real de V2 pendiente**, no atribuir PASS al backup. V1 obsoleto. Sin GPG, PostgreSQL, escritura o acceso real. [CP57](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_MANIFEST_WINDOWS_V2_REGRESSION_FIX_20261120.md). R3 ACL/owners pendientes, TLS enforcement OFF.
## BT-SEC07-R3-MANIFEST-READONLY-PREP-56 · herramienta no mutante preparada (20/11/2026)

Autorizado preparar verificación local solo lectura para backup existente (no abrir/descifrar fuente en asistente). Validado esquema real de `bytetorque_respaldo_local.py`: manifest `files` lista nombre/tamaño/SHA, backup_id, project_ref. ZIP `BT_SEC07_R3_MANIFEST_READONLY_20261120.zip` SHA `d052e3fdc05e8896bbf1f6b8c6bf48c27b2fffb5b7d51432f8077927278ac4a8` 8751 B, 48/48 tests sintéticos PASS antes y después de extraer; CLI Python sin red/GPG/SQL/subprocess, solo elige manualmente `manifest.json`, calcula huellas de ciphertexts reconocidos y compara sin imprimir rutas/hash/secretos ni escribir backups. PASS significa SOLO consistencia con ese manifiesto, no autenticidad independiente ni posibilidad restore. README detalla formato/STOP, roles.catalog es metadatos y old roles.sql.gpg SQL0 inválido. No pruebas con Windows/backup original todavía. Próxima acción usuario ejecuta bloque SHA + ZIP read-only y comparte solo BT_SEC07_*; si STOP no repetir. [CP56](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_MANIFEST_READONLY_PREP_20261120.md). Preservar main privado, R3 owners/ACL y TLS backend pendientes.

## BT-SEC07-R3-TOC-OFFLINE-AUDITOR-READY-55 · 40/40 PASS sin respaldo real (20/11/2026)

Consentimiento solo preparación offline sintética, NUNCA descifrado GPG/lectura snapshot ni acceso remoto. ZIP `BT_SEC07_R3_TOC_OFFLINE_AUDIT_20261120.zip` SHA256 `fa0c7606fb80523d9de455719693947284c123de482e71d05ac89465ad859566`, 7074 bytes, biblioteca Python pura para shape de listados TOC, sin lectura de archivos, ni subprocess, red, GPG o PG; autoprueba no acepta rutas. 40/40 tests nuevos PASS antes y después de ZIP; smoke `BT_SEC07_TOC_GATE: PASS_OFFLINE_ONLY`. Hallazgos incidentes sintéticos 55A (version header `1.16-0`) y 55B (fixture comment inactivo) corregidos, suites repetidas y PASS. ACL y DEFAULT ACL son señales NO prueba de GRANT; owner no certificado sin restore completo. Siguiente paso: permiso explícito independiente para verificar hash/manifiesto de snapshot real y usar keyring histórico; luego PG restore --list y posteriormente prueba restauración aislada con otro permiso. [CP55](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_TOC_OFFLINE_AUDITOR_READY_20261120.md). CP54 0 roles propios, R2 estructura solo, SSL enforcement OFF/no end-to-end.

## BT-SEC07-R3-ROLE-CATALOG-CORRECTED-PASS-54 · inventario definitivo para criterio actual (20/11/2026)

UNA SELECT SQL correctiva autorizada y ejecutada: 31 roles visibles, **31 reservados, 0 candidatos adicionales, 0 falsos positivos** del filtro `LIKE 'pg_%'`. Usó `starts_with(rolname::text,'pg_')`, lista oficial de CLI 3.0.0, sin devolver nombres/secretos/clientes. INC-53 CERRADO y CP53 anterior PROVISIONAL reemplazado por CP54. Sin `pg_dumpall`, GPG, backups, SQL mutante ni SSL. El cero es solo del catálogo bajo ese criterio y fecha; **no acredita owners, grants, ACL, membresías ni restauración integral**. Antiguo roles.sql.gpg SQL0 + pg_dumpall exit1 sigue inválido. Próxima puerta: inspeccionar offline inventario/TOC del snapshot ya existente (no descifrar ni conectar sin permiso), y diseñar validación/captura de ACL. [CP54](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_ROLE_CATALOG_CORRECTED_WINDOWSLESS_PASS_20261120.md).

## BT-SEC07-R3-ROLE-CATALOG-AGGREGATE-PROVISIONAL-53
UNA SELECT SQL autorizada, pg_roles 31 total / 31 filtrados / 0 candidatos; filtro LIKE 'pg_%' demasiado amplio por wildcard _, INC-53 abierto, resultado CERO PROVISIONAL. Necesaria nueva aprobación para SELECT corregida starts_with rolname pg_ y contador de falsos positivos, sin nombres. Sin dump, GPG, restore ni cambios; roles.sql.gpg viejo SQL0 sigue inválido, owners y ACL por certificar. [CP53](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_ROLE_CATALOG_AGGREGATE_PROVISIONAL_20261120.md).
## BT-SEC07-R3-CLI-V3-OFFLINE-ADAPTER-READY-52 · preparación autorizada sin producción (20/11/2026)

AUTORIZACIÓN: preparar export cifrado de roles reales sin ejecutarlo contra Supabase. Se revisó contrato CLI v3 y checkpts, `main` HEAD, docs PG17: `pg_dumpall --roles-only --no-role-passwords`, CLI filtra roles reservados y puede emitir solo `RESET ALL;`; no fiarse de bytes/exit solos ni usar linked/ref por rol temporal. ZIP privado `BT_SEC07_R3_CLI_V3_OFFLINE_ADAPTER_20261120.zip` SHA256 `a30de4ba1f619de2654da206e9804cb753fac386c7ad2ac3ef85b8e49cc51596`, **5513B**, adaptador **solo fixtures offline** sin SQL real/subprocess/network/keyring, 27/27 tests nuevos PASS antes y después de extraer. Clasifica errores, inventario esperado 0/positivo/desconocido, SQL parcial, duplicados, UTF8, GRANT/RESET y contenido ajeno; nunca certifica restore. R3 remoto aún NO IMPLEMENTADO ni autorizado; roles.sql.gpg histórico SQL0 y causa pg_dumpall exit1 desconocida, owners/ACL/privilegios separados. CP46 cliente TLS PASS, backend SSL NO; CP48 enforce SSL OFF UI; export remoto exige consentimiento propio. Próxima propuesta: **SELECT agregado solo lectura del número de roles personalizados y cobertura ACL**, SIN nombres/SQL y solo tras nuevo permiso. [CP52](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_CLI_V3_OFFLINE_ADAPTER_READY_20261120.md). No Drive, piloto A REPASAR, sin deploy.

## BT-SEC07-EDGE-FUNCTIONS-DEPLOYED-READONLY-AUDIT-51 · auditoría real no mutante (20/11/2026)

Con autorización expresa para auditoría read-only Supabase se verificó `biomotors-taller` ACTIVE_HEALTHY, `list_edge_functions`: solo `bt-owner-onboarding` ACTIVA v2, `verify_jwt=true`. `get_edge_function` devolvió un `index.ts` que **coincide EXACTAMENTE** con contenido `main`. Emplea `SUPABASE_URL`+HTTPS `fetch` a `/auth/v1/user` y RPC `/rest/v1/rpc/bootstrap_workshop_owner`, no driver/conexión PG directa. Contiene bandera de habilitación y service-role en env, **valores runtime NO consultados**. Otros 4 entrypoints de funciones están en repo pero **NO desplegados** en el proyecto, como indican comentarios en `supabase/config.toml`. Sin invocaciones, secrets, SQL, datos clientes, cambios ni despliegues. Edge Function activa compatible EN DISEÑO con enforcement SSL del servidor, no validación real post cambio ni del upstream SSL. [CP51](./docs/checkpoints/CHECKPOINT_BT_SEC07_EDGE_FUNCTIONS_DEPLOYED_READONLY_AUDIT_20261120.md). Falta clientes externos y R3 roles/ACL; ON reinicia DB, permiso no otorgado.

## BT-SEC07-RENDER-RUNTIME-READONLY-AUDIT-50 · Render My Workspace verificado (20/11/2026)

Usuario CONFIRMÓ workspace `My Workspace` para inventario read-only; Render `list_services` enumeró 18, uno solo ByteTorque: `biomotors-taller-demo` es **static_site**, repo `biomotors-taller` main, autoDeploy=yes, `npm install --no-audit --no-fund && npm run build` publica `dist`, último despliegue LIVE. Render `list_postgres_instances` reportó 0 Postgres en workspace. Esto **cierra topología Render**: no servicio backend PostgreSQL de ByteTorque allí; frontend `supabase-js` vía HTTPS; no certificar Edge Functions externas u otros DB clients. Conector **no tiene get_env**: variables no auditadas, no se vieron secretos. Solo metadatos, sin modificar Render/GitHub productivo/Supabase. SSL enforcement OFF UI, backend SSL NO, PC→pooler TLS verify-full PASS; roles reales/owners/ACL siguen sin backup. Siguiente clientes externos y plan de mantenimiento, autorización nueva antes de ON/reinicio. [CP50](./docs/checkpoints/CHECKPOINT_BT_SEC07_RENDER_RUNTIME_READONLY_AUDIT_20261120.md).

## BT-SEC07-SSL-COMPATIBILITY-STATIC-AUDIT-49 · auditoría código SSL (20/11/2026)

Se leyó main, AGENTS/agent/roadmap/CP48 e incidentes. Auditoría estática de frontend y Edge Function entries: `supabase-js` HTTPS / `SUPABASE_URL/fetch`, sin conexión PG directa observada en archivos revisados. Backups `postgres_config.py`, `cloud_backup.py` requieren TLS verify-full y pooler 5432; cliente PC→pooler ya PASS CP46. Workflows `bt-encrypted-backup` y `bt-readonly-pooler-diagnostic` son **solo manuales**, no lanzarlos. **Render runtime/otras integraciones PENDIENTES** por falta de workspace Render seleccionado (no inferir). SSL enforcement OFF UI CP48, backend ssl REPORTED_NO, end-to-end no certificado. Plan bloques: A inventario runtime/clientes; B protección roles/owners/ACL; C compatibilidad + ventana y rollback; D activación ON solo bajo autorización explícita, seguida de QA controlado. Ni producción ni workflows cambiados. [CP49](./docs/checkpoints/CHECKPOINT_BT_SEC07_SSL_COMPATIBILITY_STATIC_AUDIT_20261120.md).

## BT-SEC07-SSL-ENFORCEMENT-OFF-UI-OBSERVED-48 (20/11/2026)

Captura aportada por propietario en Dashboard Supabase: **Enforce SSL on incoming connections = OFF** (interruptor gris blanco a izquierda). Solo evidencia **VISUAL** `SSL_ENFORCEMENT_UI: OBSERVED_OFF`, no API GET; CP47 estaba UNKNOWN por limitación conector, ahora observado por el propietario. CP46: PC→pooler TLS verify-full CONFIRMED_BY_LIBPQ; backend `pg_stat_ssl: REPORTED_NO`, end-to-end NOT_CERTIFIED. OFF significa no exigir SSL a Postgres en el ajuste, no que toda sesión sea sin cifrar. **No cambiar ON ahora**: Supabase requiere reiniciar DB al modificar. Usuario autorizó solo consultar y compartir estado; cambio requiere permiso independiente y auditoría de compatibilidad/continuidad. No SQL/dump/GPG/restores/deploy. [CP48](./docs/checkpoints/CHECKPOINT_BT_SEC07_SSL_ENFORCEMENT_OFF_UI_OBSERVED_20261120.md). Roles/owners/ACL siguen sin respaldo completo, piloto A REPASAR.

## BT-SEC07-SSL-ENFORCEMENT-READONLY-LIMIT-47 · GET no disponible en conector (20/11/2026)

Autorizado solamente observar SSL enforcement de proyecto. `list_projects` y `get_project` Supabase verificaron `biomotors-taller` ACTIVE_HEALTHY/Postgres17/sa-east-1. **Conector no expone GET /ssl-enforcement y get_project no contiene campo**; no hay base para afirmar ON ni OFF. Fuente oficial muestra Dashboard Database Settings → SSL Configuration → Enforce SSL on incoming connections, y GET Management API con autenticación. No se solicitó token, ni SQL de producción, ni cambio. Si propietario observa manualmente el switch SIN TOCAR, registrar su resultado como dato declarado por él. Ajuste al cambiarse reinicia PostgreSQL, requiere nueva aprobación. CP46 cliente TLS PASS, backend SSL NO, end-to-end NO certificado; upstream pendiente. [CP47](./docs/checkpoints/CHECKPOINT_BT_SEC07_SSL_ENFORCEMENT_READONLY_LIMIT_20261120.md).

## BT-SEC07-R3-CLIENT-TLS-V2-WINDOWS-PASS-46 · lectura TLS cliente completada (20/11/2026)

Propietario aportó salida Windows V2 real tras segundo intento único autorizado: `RO_V2_ZIP: VERIFIED`, `SOURCE_CONFIG: SAFE_STATIC_MATCH`, `REMOTE: CONNECTED_CLIENT_TLS_VERIFY_FULL`, `CLIENT_POOLER_TLS: CONFIRMED_BY_LIBPQ`, `TRANSACTION_READ_ONLY: ON`, `SERVER_MAJOR: 17`, `SERVER_IDENTITY: CONSISTENT_WITH_LOCAL_SOURCE_NOT_INDEPENDENTLY_ATTESTED`, `QUERY: STATIC_SELECT_ONLY`, `PRECHECK: PASS_SINGLE_READONLY_CONNECTION`, `RO_V2_WINDOWS: PASS_CLIENT_TLS_ONLY`. **Backend SQL informa `DB_BACKEND_SSL: REPORTED_NO`; `END_TO_END_TLS: NOT_CERTIFIED`**. No se exportaron roles ni usó GPG. Cerrar INC-44 del criterio V1, mantener hallazgo SSL upstream-46 pendiente, no inferir estado global de enforcement. Fuente oficial Supabase documenta que para pooler compartido enforcement cubre ambos tramos y cambiarlo reinicia DB. **Siguiente: solicitar permiso separado para leer solamente el estado actual de SSL enforcement**; ninguna modificación automática. No repetir tests/pg_restore, roles/ACL pendientes. [CP46](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_CLIENT_TLS_V2_WINDOWS_PASS_BACKEND_SSL_PENDING_20261120.md).

## BT-SEC07-R3-READONLY-TLS-CLIENT-V2-AUTHORIZED-45 · segundo intento consentido (20/11/2026)

Usuario AUTORIZÓ **una sola segunda conexión read-only** para validar TLS PC→pooler desde `psql \\conninfo` del mismo proceso; no dump/migración/SSL enforcement ni cambios. ZIP `BT_SEC07_R3_READONLY_CONN_V2_20261120.zip` SHA `baa30182d30470c8ff31dc5d6a175c4ad357e832cc6279ec5c78cfc173a5534b` comprobado nuevamente en contenedor; contiene script y README/test; fuente inspeccionada, sin secretos. Anteriores 35/35 tests offline PASS CP44, **Windows V2 PENDIENTE**. Si STOP no reintentar; salida solo `BT_SEC07_*`. Reportar backend SSL sí/no separado de cliente, siempre `END_TO_END_TLS: NOT_CERTIFIED`. [CP45](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_READONLY_TLS_CLIENT_V2_AUTHORIZED_20261120.md).

## BT-SEC07-R3-READONLY-TLS-BACKEND-FALSE-FIX-PREP-44 · falso STOP V1 por `pg_stat_ssl` detrás de pooler (20/11/2026)

**Windows V1 real:** `RO_ZIP: VERIFIED`, `PG17_PSQL: PRESENT`, `SOURCE_CONFIG: SAFE_STATIC_MATCH`, `CA: PUBLIC_PEM_LOADABLE_NO_TLS_YET`, `SSL_POLICY: VERIFY_FULL_AND_READ_ONLY_ENFORCED`, `TARGET: ORIGINAL_SOURCE_POOLER_5432`, `PRECHECK_STOP: SESSION_TLS_NOT_CONFIRMED`, `ROLES_BACKUP: NOT_ATTEMPTED`, `RO_WINDOWS: STOP`. Auditoría fuente ZIP V1 SHA `ea7a7d53208b63481c8cb69462ed152ee4fb0c69b08af8528cac59947c5f7f35`: se aprobó psql RC 0, database/rol/PG17/transaction_read_only ON, pero `pg_stat_ssl.ssl=false` para backend de **pooler->DB** bloqueaba inválidamente verificación PC->pooler. **Causa de criterio V1 CONFIRMADA; TLS de cliente no probado con ese indicador, upstream SSL del backend NO observado.** V2 privada `BT_SEC07_R3_READONLY_CONN_V2_20261120.zip` SHA `baa30182d30470c8ff31dc5d6a175c4ad357e832cc6279ec5c78cfc173a5534b`, 10542B, consulta `\\conninfo` en mismo psql, fuerza SSL cliente verify-full + gssencmode disable, rechaza ausencia TLS, reporta backend ssl por separado + `END_TO_END_TLS: NOT_CERTIFIED`. 35/35 QA sintético PASS y tras ZIP 35/35 PASS, comparación V1 STOP/V2 PASS con respuesta inventada. **No hay segundo acceso Windows autorizado aún**; usuario autorizó primera conexión y ya la ejecutó, pedir AUTORIZO nuevo antes de repetir. No dump/roles/GPG/restores ni configurar SSL enforcement sin otro permiso. [CP44](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_READONLY_TLS_BACKEND_FALSE_FIX_PREP_20261120.md). R2 estructura PASS, histórico roles SQL 0, Drive fuera, piloto A REPASAR.

## BT-SEC07-R3-READONLY-CONNECTION-PREP-43 · autorización real de primera conexión solo lectura, paquete listo (20/11/2026)

Usuario respondió `autorizo` para **primera comprobación de conexión Supabase en modo lectura**, sin respaldo ni modificación. Se revisaron AGENTS/agent/roadmap, CP42/contrato R3, texto del exportador local original en Files y fuente CLI v3.0.0: `linked/ref` puede crear login-role temporal, se evita CLI usando `psql` local PG17. ZIP PRIVADO `BT_SEC07_R3_READONLY_CONN_20261120.zip` SHA256 `ea7a7d53208b63481c8cb69462ed152ee4fb0c69b08af8528cac59947c5f7f35`, 8903B, **24/24 tests OFFLINE PASS y 24/24 tras extracción**; **WINDOWS AÚN NO EJECUTADO**, no certificar conexión. GUI solicita escoger `bytetorque_respaldo_local.py` ORIGINAL solo para AST estático; acepta únicamente HOST/PORT/DB/PROJECT/USER conocidos de pooler sesión 5432. Detecta un único CA candidato público bajo BT-Secrets y lo carga con ssl. Pide password vía `getpass` **solo PC** y pasa `PGPASSWORD` efímero solo a hijo `psql` sin file ni argv; SSL verify-full y `BEGIN TRANSACTION READ ONLY` + SELECT constante de identidad/versión/pg_stat_ssl, suprime stderr y stdout SQL. Identidad solo consistente con fuente local, no corroborada externamente. **No `pg_dumpall`, backup, GPG, rol/DDL/migraciones.** Bloque PowerShell hash + ZIP + GUI en [CP43](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_READONLY_CONNECTION_PREP_20261120.md). Después de PASS exigir autorización distinta para exportación real roles, uso GPG histórico o restore. Labs 18/14/15 y R2 cerrados; SQL roles antiguo 0 bytes, causa origen sin clasificar, piloto A REPASAR, Drive fuera.

## BT-SEC07-R3-CONN-OFFLINE-WINDOWS-PASS-42 · preflight local en Windows aprobado (20/11/2026)

**Evidencia real del propietario:** `CONN_ZIP: VERIFIED`; `PG17_CLIENTS: ALL_PRESENT` + `PG17_PSQL/PGDUMPALL/PGDUMP/PGRESTORE: PRESENT`; `NODE/NPX: FOUND`; `TLS_CERT_LIKE_FILES: ONE_UNVALIDATED_CANDIDATE`; `SYNTHETIC_DB_URL_NO_PASSWORD: PASS`; `PREFLIGHT: COMPLETE_LOCAL_METADATA_ONLY`; `CONN_WINDOWS: PASS_OFFLINE_ONLY`. Estados de seguridad explícitos: `SESSION_POOLER_5432: HISTORICAL_POLICY_ONLY_NOT_CHECKED`, `TLS_VERIFY_FULL: REQUIRED_FOR_FUTURE_NOT_TESTED`, `TEMP_PGPASS_STRATEGY: DESIGNED_NOT_CREATED`, `CLI_V3_REMOTE_DB_URL: SOURCE_REVIEWED_NOT_EXECUTED`, `SUPABASE_REMOTE: NOT_CONNECTED`, `GPG_HISTORICAL_KEYRING: NOT_ACCESSED`, `ROLES_BACKUP: NOT_ATTEMPTED`. **Cierra únicamente inventario local, no certifica TLS/credenciales/origen ni roles SQL.** No reinstalar PG/Node; no ejecutar Supabase ni GPG histórico, y no repetir labs 18/14/15/R2/metadata. Próximo bloque agrupar validación offline CA sintáctica, contrato TLS/host y estrategia PGPASS efímera, sin conexión ni secretos expuestos. Conexión real requiere consentimiento NUEVO. [Checkpoint 42](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_CONNECTION_OFFLINE_WINDOWS_PASS_20261120.md). Piloto A REPASAR, Drive excluido.

## BT-SEC07-R3-CONN-OFFLINE-PREP-41 · contrato de conexión local + requisitos offline (20/11/2026)

**AUTORIZACIÓN:** propietario respondió `autorizo` solo para **preparar/comprobar método de conexión local**, sin conectar Supabase ni generar nuevos respaldos. Leídos AGENTS/agent/roadmap, checkpoint 40, informe y fuente CLI v3.0.0. `--remote=postgresql://...` se clasifica `DbUrl` (sin capa API login-role del modo linked); `--remote=service=...` NO procede; `PGPASSFILE`/PGPASSWORD pueden resolver secreto cuando la URL no lo contiene, y TLS `verify-full` será obligatorio. NINGUNA credencial/host de origen se ha usado. ZIP privado de inventario metadata local `BT_SEC07_R3_CONNECTION_OFFLINE_PREFLIGHT_20261120.zip` SHA `37ef628d973b65a999e5be4b516ccc28c34aa311ef7600396173b0ad90e87edc` (4973 B), **18 NUEVAS pruebas sintéticas PASS en asistente y tras extraer**, PC Windows PENDIENTE. Detecta cliente PG17 en carpeta estándar, Node/NPX (sin ejecutarlos), archivos candidatos CA de `BT-Secrets` (solo nombres reconocidos por extensión, sin leer contenido ni imprimir nombres), URL ficticia. Runner Windows en [Checkpoint 41](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_CONNECTION_OFFLINE_PREFLIGHT_PREP_20261120.md). Evitar confundir presencia con conexión probada, no usar GPG histórico ni DB. R3 roles/ACL pendiente, piloto A REPASAR, no Drive.

## BT-SEC07-R3-RECIPIENT-V2-WINDOWS-PASS-40 · metadatos V2 del backup real PASS y clave histórica reconciliada (20/11/2026)

**Resultado real de Windows:** ZIP V2 SHA VERIFIED, respaldo principal seleccionado, `HEADER_ONLY_NO_DECRYPT`, `RECIPIENT_COUNT: 1`, `HIDDEN_COUNT: 0`, `PUBLIC_MATCH: ALL_VISIBLE_MATCH`, `SECRET_MATCH: NO_VISIBLE_MATCH` **en el GPG home predeterminado**, `RECOVERABILITY: NOT_PROVEN`, `COMPLETE_NO_DB_NO_DECRYPT_NO_WRITE`, `META_V2_WINDOWS: PASS_HEADER_CHECK_ONLY`. **INC-39 cerrado operativamente** (V1 fallaba ante longitudes parciales OpenPGP válidas, V2 sobre backup real PASS). AUDITORÍA HISTÓRICA CLAVE: `docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md` ya documenta un **GNUPGHOME aislado histórico** con `SECRET_KEY_RECORDS: FOUND`, `SECRET_RECIPIENT: MATCH` y pública coincidente; R2 `PARITY_GPG_PROCESS: OK` + restore PostgreSQL mismo snapshot aislado `SNAPSHOT_STRUCTURE_ONLY PASS`. Por ello **no afirmar perdida la llave privada**; cero secreta en default es esperable. No repetir localizadores GPG, labs 18/14/15, metadata V1/V2 o R2 restore. El actual inventario libpq PG* sin set no prueba pérdida de credenciales previas. Próximo: R3 roles reales/owners/ACL y método conexión sin crear login-role temporal, **requiere permiso independiente**; evitar usar GPG histórico/DB remota todavía. [Checkpoint 40 + traspaso](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_RECIPIENT_V2_WINDOWS_PASS_HISTORICAL_KEYRING_20261120.md). Drive fuera, piloto A REPASAR.

## BT-SEC07-R3-RECIPIENT-PARTIAL-FIX-PREP-39 · V1 STOP reconocido, V2 solo cabeceras preparado (20/11/2026)

Evidencia Windows real: `META_ZIP: VERIFIED`, `META_SELECTION: ACCEPTED_NO_PATH_PRINTED`, `RECIPIENT_STOP_CLASS: PARTIAL_PACKET_UNSUPPORTED`, `RECIPIENT_CHECK: STOP_NO_DB_NO_DECRYPT`, `META_WINDOWS: STOP`. **Causa en código v1 comprobada:** rechazaba todas las longitudes parciales, válidas en OpenPGP para encrypted data. **El backup no está certificado corrupto; sí se respetó cierre sin decrypt**. ZIP privado v2 `BT_SEC07_R3_RECIPIENT_METADATA_V2_20261120.zip` SHA `eed81875dfca9f70929983a82b3490c62ff15f170d2a89ea410967033eb82842` acepta únicamente primera cabecera cifrada parcial tag9/18/20 tras destinatario, sin tocar carga. 19/19 tests v2 PASS y prueba GPG 2.4.7 REAL clave efímera + 1.25MB datos inventados por pipe produjo paquete parcial, parser pasó; 19/19 tras extraer. **WINDOWS V2 PENDIENTE**. Usuario autorizado solo metadata; runner GUI+SHA en [Checkpoint 39](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_RECIPIENT_PARTIAL_PACKET_FIX_PREP_20261120.md), no repetir suites 18/14/15 ni V1, no DB ni decrypt. 1 pub/0 sec en home GPG, roles/ACL pendientes, piloto A REPASAR, Drive fuera.

## BT-SEC07-R3-RECIPIENT-META-PREP-38 · parser OpenPGP solo metadatos preparado (20/11/2026)

Con AUTORIZO expreso del usuario para **comparar metadatos de destinatario del ciphertext existente y GPG local, sin descifrar, tocar backups ni Supabase**, se preparó ZIP privado `BT_SEC07_R3_RECIPIENT_METADATA_20261120.zip` SHA256 `3095885292baeca30a1785723143d1e99785baf735b793fee7e03196d69cbc8c` (3995 bytes) con parser PKESK v3 header-only y lectura de ID de claves públicas/secretas en memoria, sin nombres/IDs/rutas visibles. 13/13 pruebas sintéticas nuevas PASS en asistente y tras extraer ZIP, integración independiente con GPG real efímero + ciphertext inventado PASS. **WINDOWS PENDIENTE; no se leyó backup real.** El usuario ya tiene 1 pública/0 privadas en home GPG seleccionado. Si coinciden IDs, **recuperación NO demostrada**. Siguiente: PowerShell único verifica SHA y abre selector local de un .gpg principal existente, imprime solo `BT_SEC07_*`. No repetir suites 18/14/15, no conectar DB/usar privada/descifrar sin otra autorización. [Checkpoint 38](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_RECIPIENT_METADATA_PREP_20261120.md).

## BT-SEC07-R3-GPG-INVENTORY-PASS-37 · GPG home presente, 1 pública, 0 privadas (20/11/2026)

Propietario reportó `BT_SEC07_PS_MAJOR: 5`, `BT_SEC07_GPG_HOME: PRESENT`, `BT_SEC07_GPG_PUBLIC_KEYS_COUNT: 1`, `BT_SEC07_GPG_SECRET_KEYS_COUNT: 0`, `BT_SEC07_GPG_DIAG: PASS_NO_DB_ACCESS_NO_SECRETS_PRINTED`. Inventario PowerShell/libpq/GPG autorizado y cerrado sin contacto Supabase/backup; 0 secret keys **en el home seleccionado** no prueba pérdida global ni equivalencia con destinatario de respaldo. INC-36 listado anterior **resuelto operativamente, raíz exacta desconocida**; INC-35 `$HOME` corregido. No cifrar roles reales con esa pública hasta verificar custodia recuperable de privada mediante autorización separada. Suites Windows 18/14/15 PASS, R2 snapshot estructura PASS, R3 roles/owners/grants PENDIENTES, Drive excluido y piloto A REPASAR. [Checkpoint 37, advertencias y traspaso](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_INVENTORY_PASS_ZERO_SECRET_20261120.md).

## BT-SEC07-GPG-LIST-UNCLASSIFIED-36 · GPG_HOME PRESENT pero listado abortó (20/11/2026)

Propietario informó `BT_SEC07_GPG_HOME_SOURCE: GPGCONF`, `BT_SEC07_GPG_HOME: PRESENT`, `BT_SEC07_GPG_INVENTORY: FAILED_NO_DB_ACCESS`. La corrección INC-35 de `$HOME` permitió ubicar home GPG; ahora el error ocurre en listado de llaves o PowerShell. **No hay conteos, exit codes ni mensaje de excepción: causa NO IDENTIFICADA; no afirmar corrupción de keyring**. Hipótesis: `ErrorActionPreference='Stop'` y stderr de GPG, o fallo real GPG/ACL. Instrumentación de un solo bloque acotado GPG, `ErrorActionPreference=Continue`, muestra PowerShell major, fase, clase de excepción, código de salida y conteos, pero NO secretos/huellas/rutas. **Pendiente resultado Windows**. Solo inventario local autorizado; no repetir inventario PG, suites 18/14/15, ni tocar DB/backup. [INC-36 checkpoint y prompt mudanza](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_LIST_INVENTORY_FAILED_DIAG_PREP_20261120.md).

## BT-SEC07-LOCAL-INV-HOME-RO-35 · bug propio PowerShell `$home`/ `$HOME` tras detectar GPG (20/11/2026)

**Salida Windows real:** PG variables de proceso `NOT_SET`, pgpass/pg_service/cert predeterminados y variables específicas `ABSENT`, `TLS_ENV_VERIFY_FULL: NO_OR_UNSET`; `GPG_COMMAND: FOUND`; `LOCAL_INVENTORY: FAILED_NO_DB_ACCESS` **sin** marcadores GPG_HOME/counts. Causa verificable en el bloque del asistente: `$home = $null` intenta sobrescribir variable automática PowerShell `$HOME` read-only, ya que nombres son case-insensitive; la excepción fue ocultada por catch. **No atribuir falla a GPG/DB/clave.** Se preparó un nuevo comando que verifica SOLO GPG con `$gpgHomePath`/gpgconf, imprime exclusivamente estados y conteos sin secretos; **Windows todavía pendiente**. No repetir PG/env, QA Windows 18/14/15, reinstalaciones ni backups. Autorización sigue sólo inventario local; remoto y GPG histórico operativo requieren consentimientos separados. [INC/checkpoint 35 y prompt](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_LOCAL_INVENTORY_HOME_COLLISION_INC_20261120.md). R3 roles/grants pendientes; Drive fuera; piloto A REPASAR.

## BT-SEC07-R3-LOCAL-INVENTORY-PREP-34 · autorización de inventario local GPG/libpq (20/11/2026)

El usuario respondió `autorizo` **sólo** a revisar en su PC la configuración de conexión PostgreSQL/libpq y claves GPG existentes sin mostrar secretos, generar respaldos ni conectarse a Supabase. El asistente NO tiene acceso directo al PC; se prepara un bloque PowerShell de estados presentes/ausentes y **conteos** de claves sin revelar rutas/UID/huellas/passwords. **PENDIENTE de ejecutar en Windows y traer salida**; ninguna inspección real de keyring/variables se ha hecho aquí. No conectar a API/DB, no cifrar/descifrar con keyring histórico y no repetir mocks Windows 18/18, GPG efímero 14/14 o combinado 15/15, todos PASS. Riesgo CLI v3.0.0: linked/ref sin password puede crear login role `read_only:false`; alternativa por URL sin contraseña con PGPASSFILE es sólo un candidato. R3 roles/owners/ACL pendiente; Google Drive excluido, piloto A REPASAR. [Checkpoint con script exacto y prompt de mudanza](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_LOCAL_CREDENTIAL_KEYRING_INVENTORY_PREP_20261120.md).

## BT-SEC07-R3-COMBINED-WINDOWS-PASS-33 · integración real GPG con productor sintético 15/15 Windows PASS (20/11/2026)

Propietario confirmó ZIP SHA-256 `e4fda9667879998aa5214d8bb6357b618b67e14e9bcf7ee484a706578526f44c` verificado; `Ran 15 tests in 10.588s ... OK`, `COMBINED_WINDOWS_QA: PASS`, `COMBINED_RESULT: PASS`, `KEYRING: EPHEMERAL_REMOVED`, `SUPABASE_REMOTE: NOT_CONNECTED`, `REAL_ROLES_BACKUP: NOT_ATTEMPTED`, selftest PASS. MOCK 18/18 y GPG efímero 14/14 ya PASS en PC: **NO repetir**. Nueva lectura fuente CLI v3.0.0 `pg_dumpall --no-role-passwords` filtra reservados y añade `RESET ALL;` (SQL no vacío puede no contener roles útiles); linked/ref sin contraseña puede crear login-role con `read_only:false`. Evaluar `--remote=<URL sin contraseña>` más libpq/PGPASSFILE como alternativa, todavía NO probada en producción. Próximo paso: candidato de adaptador CLI→GPG offline contra salida simulada; exportación GPG real/DB remota solo con consentimiento separado. [Checkpoint / traspaso](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_COMBINED_WINDOWS_PASS_AND_REAL_EXPORT_GATE_20261120.md) y [runbook](./docs/BT_SEC07_R3_CONTRATO_EXPORTACION_REAL_ROLES_20261120.md); roles/owners/ACL, Auth/Storage/Edge y piloto A REPASAR; Drive fuera.

## BT-SEC07-R3-COMBINED-BRIDGE-PREP-32 · Lab integrado mock-producer + GPG verdadero, 15/15 asistente (20/11/2026)

Nuevo ZIP privado `BT_SEC07_R3_COMBINED_BRIDGE_20261120.zip`, SHA256 `e4fda9667879998aa5214d8bb6357b618b67e14e9bcf7ee484a706578526f44c`, tamaño 9.880 bytes: **15/15 pruebas integradas PASS** en entorno del asistente, 15/15 PASS tras extracción, selfcheck PASS; productor Python **simulado**, GPG real con clave efímera y SQL inventado. **Windows aún PENDIENTE**; no reabrir los labs antiguos MOCK 18/18 ni GPG 14/14, ambos PASS en PC. Verifica hash, extrae fuera de repo/backup y ejecuta solo `py -3 -m unittest -v test_bt_sec07_combined_bridge` y selfcheck. Sin acceso Supabase, CLI dump, credenciales, keyring original ni restore. Próximo después de PASS Windows: especificar wrapper CLI v3.0.0 stdout binario → GPG + fail-closed; el acceso remoto y GPG histórico requieren autorización específica. R3 roles/grants/ACL pendientes, Drive fuera, piloto A REPASAR. [Checkpoint de mudanza](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_COMBINED_BRIDGE_PREP_20261120.md).

## BT-SEC07-R3-GPG-WINDOWS-PASS-31 · laboratorio GPG efímero 14/14 PASS y nuevo gate de roles (20/11/2026)

El propietario confirmó `BT_SEC07_GPG_ZIP: VERIFIED`, `Ran 14 tests in 7.402s ... OK`, `GPG_WINDOWS_QA: PASS`, `GPG_REAL: PASS_EPHEMERAL_KEY`, `GPG_HOME: TEMPORARY_AND_REMOVED`, `REAL_ROLES_BACKUP: NOT_ATTEMPTED`, `GPG_SELFTEST: PASS`. **R3 GPG efímero Windows CERRADO: no repetir**. Se auditó solo lectura el código oficial de Supabase CLI **tag v3.0.0**: `--role-only` usa `pg_dumpall`, salida stdout binaria sin `--file`, `-f` crea/trunca SQL plano modo 0644 y reintentos con stdout pueden dejar fragmentos. En flujos ligados puede haber provisioning temporal de rol según autenticación; no demostrado para ByteTorque. Próximo: candidato privado de puente stdout→GPG con productor simulado y fallos cerrados; conexión real/clave real/restauración requieren autorizaciones separadas. Antiguo roles.gpg 0 bytes, R2 estructura PASS, R3 ACL abierta; piloto A REPASAR. [Checkpoint y prompt de mudanza](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_GPG_WINDOWS_PASS_ROLE_EXPORT_GATE_20261120.md).

## BT-SEC07-R3-WINDOWS-QA-PASS-30 · 18/18 en Windows, GPG efímero real 14/14 en asistente (20/11/2026)

El usuario ejecutó paquete R3 sintético y obtuvo `BT_SEC07_ZIP: VERIFIED` + `Ran 18 tests in 4.768s` + `OK` + `BT_SEC07_WINDOWS_QA: PASS`. No repetir esa prueba. Preparado ZIP **privado** `BT_SEC07_R3_GPG_EPHEMERAL_20261120.zip` SHA `051cbe04f6b7b900310bcab615b7b240ff8ff8b22abfe445b555e537ae4d078e`, 14/14 GPG real con **clave temporal exclusiva y SQL inventado**, prueba nuevamente tras extracción 14/14; **Windows aún NO ejecutado**. No usa GPG histórico, Supabase ni DB. Siguiente: comprobar SHA/extracción y correr solo laboratorio efímero Windows con permiso del propietario. Posteriormente diseñar exportación real con autorización específica y prueba de roles/owners/ACL en aislamiento. Old `roles.sql.gpg` SQL 0 bytes, R2 snapshot estructural PASS; piloto A REPASAR. [Checkpoint/mudanza](./docs/checkpoints/CHECKPOINT_BT_SEC07_R3_WINDOWS_PASS_GPG_EPHEMERAL_PREP_20261120.md).

## BT-SEC07-ROLES-CLI-FLAGS-PASS-29 · preflight Windows PASS + laboratorio sintético 18/18 (20/11/2026)

El propietario ejecutó el bloque `npx supabase@3.0.0 db dump --help`: `FILE=True`, `ROLE_ONLY=True`, `REMOTE=True`, `DATA_ONLY=True`, `COMPLETE_NO_DB_ACCESS`. **Cerrar solo preflight CLI**, sin repetición. Preparado ZIP privado `BT_SEC07_R3_SYNTHETIC_LAB_20261120.zip` SHA256 `48634f2c5118a2af2b6c4449f68d71f19c72942454b5bcb9ec38d875b04e627a`, con tests de flujo binario y fallos simulados: **18/18 PASS** en el entorno del asistente y tras descomprimir; **Windows aún no ejecutado**. Importante: cifrador `.mock` NO ES GPG real, no SQL de Supabase, no conexión remota ni garantía de roles. Siguiente: hash del ZIP y 18 pruebas Windows sin acceso DB, luego diseño aparte del productor/GPG real solo con aprobación nueva. Antiguo `roles.sql.gpg` descifra 0 bytes; R2 snapshot estructural PASS y roles/ACL + piloto pendientes. Drive fuera y repositorio observado público, sin cambios. [Checkpoint y traspaso](./docs/checkpoints/CHECKPOINT_BT_SEC07_ROLES_CLI_FLAGS_AND_SYNTHETIC_LAB_20261120.md).

## BT-SEC07-ROLES-OUTPUT-CONTRACT-PREP-28 · contrato de salida CLI v3 revisado (20/11/2026)

Verificadas en documentación oficial las opciones `--file`/`-f`, `--role-only`, `--remote` y `--data-only` de `supabase db dump`; **todavía NO verificadas en nueva salida Windows**. Próximo paso: preflight único de `db dump --help` mediante `npx supabase@3.0.0` fuera del repo, solo booleanos, cero DB/credenciales. No confundir con exportación: antiguo `roles.sql.gpg` descifra 0 bytes, snapshot cifrado R2 sí pasó paridad estructural pero propietarios/ACL reales no fueron restaurados; recuperación integral y piloto siguen pendientes. Después del preflight, diseñar y testear wrapper binario/salida no vacía/GPG antes de pedir autorización remota aparte. Drive excluido. GitHub reporta repositorio público; no cambiado. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_ROLES_OUTPUT_CONTRACT_PREP_20261120.md).

## BT-SEC07-ROLES-CLI-V3-READY-27 · Supabase CLI 3.0.0 disponible con npx sin DB (20/11/2026)

Salida real Windows: `NODE_NPX: READY`, usuario `AUTORIZO`, `ROLES_CLI: AVAILABLE`, `VERSION: 3.0.0`, `ROLE_ONLY: True`, `REMOTE: True`, `DB_URL: False`, `PREFLIGHT: SUCCESS_NO_DB_ACCESS`. Ausencia del flag --db-url en ayuda es **normal en v3: deprecado/oculto**, `--remote` explícito lo sustituye; v3 apunta a local por defecto. No hay archivo roles SQL nuevo, conexión remota ni cambios al repositorio por esta ejecución. Evitar CLI global/Scoop; npx fijado a 3.0.0 en TEMP funciona. Siguiente bloque R3: contrato de ayuda/flags `--file`, definir exportación remota separada y comprobable con productor/GPG SQL no vacío, tests sintéticos de fallo y flujo binario sin PowerShell textual, antes de acceder a Supabase **con autorización específica**. Roles.sql.gpg viejo cero bytes NO recuperable; restore R2 omitió propietarios/ACL. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_ROLES_CLI_V3_READY_20261120.md). Drive excluido, piloto A REPASAR.

## BT-SEC07-ROLES-CLI-PREFLIGHT-26 · CLI no localizada en PATH; ruta oficial Windows controlada (20/11/2026)

Evidencia Windows del propietario: `BT_SEC07_ROLES_CLI: NOT_INSTALLED`, `ROLES_PREFLIGHT: COMPLETE_NO_CHANGES`. Significa que `Get-Command` no halló `supabase` globalmente **en esa sesión**, no que exista daño en base/dump/GPG. Supabase ofrece Windows vía Scoop o Node.js >=20 + `npx`. Antes de instalar/descargar: detectar Node/npx, requerir `AUTORIZO` para ejecución con descarga npm, trabajar fuera del repo, versionar CLI v3 y consultar solo `--version`/`db dump --help` (flags `--role-only`, `--remote`); nunca ejecutar `db dump` ni acceso remoto en este preflight. CLI v3 usa local por defecto; no hacer `supabase link` ni `login` ahora. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_ROLES_CLI_PREFLIGHT_20261120.md). R2 snapshot PASS estructural permanece; R3 roles/ACL sin comprobar, archivo roles SQL antiguo 0 bytes; Drive excluido y piloto A REPASAR.

## BT-SEC07-PARITY-STRUCTURE-PASS-25 · Paridad estructural real del snapshot actual PASS (20/11/2026)

**Propietario ejecutó en Windows** `BT_SEC07_PARITY_LAB_V2_20261120.zip` (40/40 tests PASS y `AUTORIZO`). `SQL_PREFLIGHT: PASSED_BEFORE_GPG_RESTORE`, `GPG_PROCESS/PG_RESTORE_PROCESS: OK`, 12 tablas públicas + 8 privadas, RLS 20/20, FORCE privadas 8/8, 21 políticas, 35 funciones, 4 extensiones instaladas, 0 índices inválidos y 0 constraints pendientes. `TABLES_ROW_COUNTED: 20`, 37 filas del snapshot (33 public + 4 private), 12 tablas con filas. Contenedor eliminado y hashes backup/manifiesto intactos, exit 0. **`CERTIFICATION: SNAPSHOT_STRUCTURE_ONLY`**. V1 `PARITY_QUERY_FAILED` por `physical_tables` ausente corregido y solución validada en PostgreSQL real antes de restore. `SOURCE_ROW_PARITY: NOT_VERIFIED`, `ORIGINAL_OWNERS_AND_ACL: NOT_VERIFIED` por `--no-owner --no-acl`; NO certificar usuarios reales, aislamiento A/B ni Auth/Storage/Edge, secreta, segundo backup. **Siguiente:** plan R3 roles SQL/privilegios con guía oficial Supabase, comprobar CLI v3 `--version`/`db dump --help`, no conectar a producción ni volcar nuevos SQL sin autorización explícita; nunca repetir `pg_dumpall` antiguo sin causa y sin corregir bytes 0. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_PARITY_STRUCTURE_PASS_20261120.md). Drive excluido, piloto `A REPASAR`.

## BT-SEC07-PARITY-SQL-INC-24 · Defecto identificado en consulta de paridad, V2 con preflight antes de restore (20/11/2026)

El propietario ejecutó el paquete V1 (32/32 QA) y reportó **GPG/pg_restore OK**, container offline/cleanup OK, backup intacto, **`BT_SEC07_STOP: PARITY_QUERY_FAILED`** antes de mostrar métricas. Código original auditado y SHA verificado: `CATALOG_METRICS` solicitaba `physical_tables` pero `stat` NO la declaraba. **Causa confirmada por código**, no atribuir a GPG, imagen Docker ni pérdida de datos. Tests V1 simularon números y omitieron validación SQL. Nuevo paquete privado `BT_SEC07_PARITY_LAB_V2_20261120.zip` SHA `0d315b637730500ebfaf7f058c98cde3c1abfa28dc115c70a1e569608f26d667`: corregido `c.relkind` y `physical_tables`, 40/40 tests PASS, 40/40 -O PASS, integración sintética/fallo temprano PASS y ZIP limpio. Incluye **preflight SQL real en DB vacía local antes de descifrar/restaurar**, clasifica fallas por etapa, cleanup solo contenedor propio. No probado aún en Windows ni autorizado para repetir; requiere **nueva autorización explícita**. Preservar V1 y backup; no hacer nuevos dumps/Drive. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_PARITY_SQL_INC_20261120.md). No certificar paridad ni seguridad integral y `BT-PILOT-QA-04 A REPASAR`.

## BT-SEC07-PARITY-PREP-23 · Prueba de paridad local preparada, sin conexión a producción (20/11/2026)

ZIP privado `BT_SEC07_PARITY_LAB_20261120.zip`, SHA256 `795b7d2f38b43bd817f4c63e11770a8f4f8c8ccf33c791afa1d9583847c31cf8`: **32/32 tests sintéticos PASS** y tras extracción PASS; no Docker real desde entorno de asistente. Importa el laboratorio que ya produjo `LAB_PG_RESTORE_PROCESS: OK` y 12 tablas públicas, validando previamente SHA `9a5ff6167552814ba84bd1ea31242a9b11eb77e58f5a5e4edd3c20f80be7cdb0`. **Solo ejecutar con nueva autorización AUTORIZO** en Windows, un único contenedor sin red, sin montajes ni puertos; comprueba conteos agregados por tabla en memoria y total público/privado, 12 públicas y >=8 privadas, RLS/FORCE/políticas, restricciones/índices/funciones/extensiones SQL, cleanup/hash. **No comparar origen Supabase ni revelar SQL/PII**, no certificar propietarios/ACL porque el restore base usa `--no-owner --no-acl`, ni Auth/Storage/Edge. Si hay error, detener sin repetir; documentar clase/causa/prueba en [checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_PARITY_PREP_20261120.md). GPG/backup intactos; Google Drive excluido; piloto `BT-PILOT-QA-04 A REPASAR`.

## BT-SEC07-RESTORE-ISOLATED-PASS-22 · Restore lógico del ciphertext PostgreSQL actual exitoso en Docker Supabase (20/11/2026)

Propietario ejecutó ZIP `BT_SEC07_SUPABASE_ISOLATED_RESTORE_20261120.zip` en Windows, QA **25/25 PASS**, consentimiento `AUTORIZO`; `EXISTING_BACKUP: HASHES_VERIFIED_NO_CHANGES`, Supabase imagen `17.12.0.002` digest OK, `LAB_GPG_PROCESS: OK`, `LAB_PG_RESTORE_PROCESS: OK`, `LAB_ERROR_CLASS: NONE`, `LAB_STREAM: NONZERO`, `LAB_PUBLIC_TABLE_COUNT: 12`, `LAB_RESTORE: SCHEMA_LOADED_ISOLATED_SCOPE_ONLY`, `LAB_CONTAINER_CLEANUP: VERIFIED_REMOVED`, manifest sin cambios, exit 0. **Hecho:** carga lógica de snapshot actual completada en laboratorio efímero sin red/puertos. **Límite crítico del código:** `--no-owner --no-acl` + roles NOLOGIN placeholders; solo contó tablas públicas, no filas, paridad RLS, funciones, grants, roles, Auth/Storage/Edge. `FULL_PROJECT_RECOVERY: NOT_CERTIFIED` y manifiesto sigue NOT_VALIDATED. **Próximo paso:** planificar una sola repetición más potente únicamente para auditar paridad, sin exportaciones, sin Supabase/Drive y previa autorización concreta. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_RESTORE_ISOLATED_SUCCESS_20261120.md). Piloto aún `BT-PILOT-QA-04: A REPASAR`.

## BT-SEC07-SUPABASE-IMAGE-MATCH-21 · Catálogo Supabase PG17 completo; laboratorio de restore aislado candidato (20/11/2026)

**Evidencia Windows real:** imagen `supabase/postgres:17.12.0.002` descargada con autorización y digest `0b64586fb84124b9070525a6528616594a1aa84a75d84cd4c3d43acc8de3ba92`; comparador 15/15 OK, `ARCHIVE_EXTENSION_COUNT: 4`, `SUPABASE_PG17_ABSENT: 0`, `CIPHERTEXT_AND_MANIFEST: UNCHANGED`, exit 0. Un archivo de control no prueba extensión ejecutable ni recuperación. **Próximo candidato privado** ZIP `BT_SEC07_SUPABASE_ISOLATED_RESTORE_20261120.zip` SHA256 `3a50b7bf010b7c8a4362f06d099467a5bbdbbdd2cbb243e588ce1caf4ccd7012`, 25/25 QA offline PASS (sin Docker real en asistente): exige consentimiento para un ensayo **único** solo en Docker local sin red/volúmenes/puertos con imagen digest fijado, datos tmpfs, roles NOLOGIN temporales, base template0, GPG->pg_restore transacción única, stderr reducido a categorías, cleanup verificable y hashes sin modificar. Evitar nueva exportación remota/Drive. Resultados insuficientes para `FULL_PROJECT_RECOVERY` por Auth/Storage/Edge/roles SQL, y `BT-PILOT-QA-04 A REPASAR`. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_SUPABASE_IMAGE_MATCH_AND_LAB_PREP_20261120.md).

## BT-SEC07-EXTENSION-MISMATCH-20 · Inventario de 4 extensiones completo, 1 ausente en PostgreSQL estándar (20/11/2026)

**V2 ejecutado realmente en Windows:** `ARCHIVE_TOC: PARSED_NO_SQL_EXECUTION`, `ARCHIVE_EXTENSION_COUNT: 4`, `UNRECOGNIZED: 0`, `EXTENSIONS_ABSENT_LOCALLY: 1` (`NONPUBLIC_COUNT_ABSENT: 1` por allowlist, **no inferir carácter privado**), `BACKUP_AND_MANIFEST: UNCHANGED`, `DIAG_EXIT_CODE: 0`. GPG/readback del ciphertext comprobado, restauración completa **NO**. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_EXTENSION_MISMATCH_20261120.md). Solo preparado paquete de comparación metadatos `BT_SEC07_SUPABASE_IMAGE_COMPARE_20261120.zip` (SHA `0440ad7e1323d91a8f2f531ad595b04317ee1f1dcb743d01bbb36b449a53f540`, 15/15 QA sintética) contra `supabase/postgres:17.12.0.002`, imagen local opcional con pull autorizado solo por propietario; sin instalar extensiones/SQL, sin backups ni restore. **No confundir existencia .control con compatibilidad ni imprimir nombres no allowlisted**. Google Drive excluido. R2 recuperación y pilotos siguen bloqueados.

## BT-SEC07-ARCHIVE-TOC-V2-19 · TOC Windows falló; V2 offline exclusivamente Docker PG17 preparado (20/11/2026)

Inventario V1 sobre snapshot GPG actual: `EXISTING_SNAPSHOT: INTEGRITY_VERIFIED_NO_CHANGES`, `LOCAL_PG17: VERIFIED`, `STOP: ARCHIVE_TOC_NOT_READABLE`, exit 2. Docker iniciado manualmente y funcionando; causa exacta del error TOC **no determinada** porque V1 usa `pg_restore --list` **Windows**, descarta stderr y mezcla rc/pipe/bytes. V2 ZIP privado `BT_SEC07_EXTENSION_INVENTORY_V2_20261120.zip`, SHA `15d9def921e3ceb0f8721ca3a2b1f964c47916e2b8e898623ff8261822acbdc6`: usa `docker run --rm -i --network none --pull=never --read-only --cap-drop=ALL --security-opt=no-new-privileges --entrypoint pg_restore <PG17> --list` en la imagen local, no inicia base ni expone datos, captura errores solo para códigos fijos. 19/19 tests sintéticos y prueba aparte de pipe binario sintético PASS; **no ejecutado con snapshot real/Windows**. Ejecución focalizada de una sola acción solo bajo control del titular; preservar backup cifrado, no más export ni restore de DB hasta inventario. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_ARCHIVE_TOC_V2_20261120.md). **Drive fuera del roadmap; piloto A REPASAR**.

## BT-UX-PERSIST-01 · WEB/PWA LIVE verificado 20/11/2026

Con autorización expresa del titular se publicó `main` commit `7da13a3f` en el servicio Render **existente** `biomotors-taller-demo` (`srv-dbqe4quc6qcc73f275jg`, workspace `tea-daum20gjo6nc73dndfqg`), deploy `dep-dc09s9jncjis7387ghv0`, **LIVE** confirmado 20/11/2026 19:23:40 UTC. La revisión de código `badea20b` tenía 744/744 PASS, compilaciones pública/privada, [CI general](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44798553027) y [CI visual](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44798552931) SUCCESS. El anterior LIVE `bd9c8e5` se sustituyó. El despliegue se hizo por API `clearCache:false`; no hubo cambio de env/flags ni de Supabase, Auth alojado, SQL, RLS, Edge, Storage, correo, pagos, APK ni otro servicio. **Pendiente QA manual** foco/captura, navegación a 5 módulos, regreso a subpantallas/scroll/cursor, edición sin perder datos y Safari/iPhone físico. La revocación/offline debe seguir bloqueando privada. No declarar final de piloto Ignacio ni SEC-07. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_UX_PERSIST_01_20261120.md).

## BT-UX-PERSIST-01 — candidato de navegación continua (20/11/2026)

Cierre local: 744/744 pruebas PASS, builds público/privado PASS y UX Chromium
1366/390/768 PASS. Ajustes de autoridad/plan y destino explícito de otra OT
probados también con PLAN04 y CP05 sintéticos. Código `badea20`: CI general
44798553027 y visual Chromium/WebKit 44798552931 SUCCESS, al igual que FLOW/COT/REG.
Publicado en main con `[skip render]`; NO desplegado. Render conserva `bd9c8e5`.

Base `bfa7556`, main única. Revalidación coordinada preserva el contexto confirmado,
cinco vistas visitadas en memoria conservan formularios/scroll y contexto; una
invalidación real sigue retirando datos/repositorios. Sin cambios Render,
Supabase/flags/SQL/RLS, Android ni SEC-07. Despliegue pendiente de autorización.
Incidentes UX-INC-01…07 y UX-TEST-01, pruebas y límites en
[checkpoint UX](docs/checkpoints/CHECKPOINT_BT_UX_PERSIST_01_20261120.md).
No confundir HTTP sintético y CI con prueba física Safari/Edge o piloto real.

## BT-PILOT-QA-04C · RENDER LIVE del arreglo de pendientes (20/11/2026)

Autorización expresa del propietario tras QA: **[CI Web/PWA+Android #44774998665](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44774998665) SUCCESS y [navegador #44774998785](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44774998785) SUCCESS**, código `e617542`; solo docs posteriores. Despliegue manual en Render existente `biomotors-taller-demo` / `srv-dbqe4quc6qcc73f275jg` / workspace `tea-daum20gjo6nc73dndfqg`: `dep-dc086ugm7kps73d78ue0` sobre `bd9c8e5` **LIVE confirmado 20/11/2026 17:29:52 UTC**. El previo `f757daf2` quedó deactivated. No cambios de env, Supabase, SQL/RLS, Auth/Edge/Storage, correo, pagos ni APK. **No se validó físicamente** cambio atención→OK en QA1234 ni descarga PDF real: usuario debe revisar guardado, pendientes, recarga y prueba de histórico. No confundir LIVE con aprobación piloto Ignacio; SEC-07 sigue pendiente. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_PILOT_QA_04C_PENDIENTES_VIGENTES_20261120.md).

## BT-PILOT-QA-04C · OK actualiza pendientes multipunto (20/11/2026)

Bug reportado en QA1234: al reemplazar atención/cambio inmediato por OK, la lista histórica de pendientes seguía mostrándolo y la nota provisional antigua bloqueaba el PDF. Código `3c68daf`, arreglos de tests `e2a86e` y TS `e617542` en **`main`**; `effectivePendingFindings` proyecta solo el hallazgo multipunto vigente por taller/vehículo/categoría sin borrar diagnósticos ni inferir reparación; CP04/CP06 y bloqueo del PDF/cola usan ese estado. `not_checked` no limpia un problema, los «Frenos» genéricos independientes permanecen, y revisiones posteriores de atención reabren pendiente. [CI general #44774998665](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44774998665) PASS Web/PWA y Android, 84 archivos tests PASS; [QA navegador #44774998785](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44774998785) aún pendiente de resultado final al registrar. **No desplegado**, sin Supabase alojado, SQL/RLS/Storage/Auth/correos/Edge; Render LIVE anterior `f757daf2`. Validación de UI/descarga en orden real QA1234 tras una nueva autorización de deploy, y SEC-07/R05–R08 pendientes. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_PILOT_QA_04C_PENDIENTES_VIGENTES_20261120.md).

## BT-INS-PDF-01 · Render LIVE verificado 20/11/2026

El propietario autorizó el despliegue del PDF multipunto y confirmó **My Workspace** de Render. Servicio correcto `biomotors-taller-demo` (`srv-dbqe4quc6qcc73f275jg`) en workspace `tea-daum20gjo6nc73dndfqg`. Despliegue manual `dep-dc074fec6qcc73bafvag` de `main` commit `f757daf2` terminó **LIVE** 20/11/2026 16:16:23 UTC, sustituyendo el LIVE antiguo `d8d6ed99`. Permite "Vista previa PDF"/"Descargar borrador" de inspección multipunto dentro del detalle CP04; ambos se deshabilitan si hay guardados pendientes o notas provisionales. **No se cambiaron flags/env, Render service, Supabase, correo, Storage, SQL ni otros alojados.** Se publicó `main` completo, no solo un commit aislado; otros módulos siguen sujetos a sus gates. Código/CI previamente verificados [general](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44762455426) y [navegador sintético](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44762455300) SUCCESS. QA manual de PDF en dispositivo físico, revisión visual final, R05–R08, SEC-07 y piloto real pendientes. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_INS_PDF_01_20261120.md).

## BT-INS-PDF-01 · Informe multipunto PDF candidato (20/11/2026)

En `main` existe generación local PDF vectorial A4 desde hallazgos confirmados de la orden CP04, UI "Vista previa PDF" y "Descargar borrador", bloqueos por cola autosave y diagnóstico provisional, 34 componentes exactos e identidad de taller/vehículo/OT desde contexto autorizado; no envío, firma, emisión ni Storage. PDF creado con `pdf-lib` + fuente local DejaVu, con paginación para notas largas; renderer cargado mediante importación diferida solo en CP04 privado. Guardas de módulos actualizadas por **dos nombres exactos** bajo flag CP04, sin desactivar la frontera pública. Fallos CI comprobados y corregidos: TS2454 inicial (`44761078168`) y módulos CP04 no incluidos en whitelist (`44761522752`). CI de `bf131773` [general](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44762455426) **SUCCESS** (84/84 archivos; 6/6 PDF; TypeScript/Android/compilaciones privadas) / [navegador](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44762455300) **SUCCESS**: cinco tamaños, CP04, QA04B F01–F06, CP05, WebKit Linux y build R1 sintéticos; no declarar PASS prematuro. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_INS_PDF_01_20261120.md). Proyecto sin despliegue, sin backend alojado y sin envío real; SEC-07 y piloto Ignacio siguen BLOQUEADOS.

## BT-PILOT-QA-04B · Cierre QA sintético F01–F06 (20/11/2026)

Código candidato en `main`, 12 recorridos automatizados de Chromium (F01–F06 × 390/1366) con React CP03/CP04 y HTTP interceptado. [CI general #44757774410](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44757774410) **SUCCESS** (Web/PWA/Android), [QA visual #44757774392](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44757774392) **SUCCESS** y paso QA04B PASS. Incidentes QA04B-INC-01 (`Patente` ambiguo) y QA04B-INC-02 (`Resultado` no encontrado por locator) documentados en checkpoint; se corrigieron selectores de pruebas sin tocar lógica de aplicación. Commits `7a7f9808`, `4502b1a1`, `fb6ce866`, `df17b74c`. R05–R08, 14 pasos humanos, dispositivos físicos, Supabase alojado y SEC-07 **siguen pendientes**, piloto Ignacio no habilitado. [Checkpoint QA04B](./docs/checkpoints/CHECKPOINT_BT_PILOT_QA_04B_BROWSER_SYNTHETIC_20261120.md).

## BT-SEC-OPERATING-STANDARD-20NOV-01 · Seguridad profesional basada en fuentes y retiro de Google Drive (20/11/2026)

El propietario solicita investigar métodos y repositorios profesionales y decide que **Google Drive NO forma parte del roadmap futuro** de ByteTorque. NO autorizar nuevos workflows Drive ni OAuth, y no proponer Drive de nuevo. Conservar como historial sus fallos; `bt-encrypted-backup.yml`, `bt-provision-drive-folder.yml`, `bt-readonly-drive-diagnostic.yml` y `scripts/backup/cloud_backup.py` permanecen legado en repo pero **NO deben ejecutarse**. Su limpieza requiere cambio de código aislado, revisión CI y permiso. **Cifrado GPG se conserva**; se considera una copia externa en SSD/USB cifrado desconectado bajo decisión separada, no se configura otro proveedor. Investigación de PostgreSQL/Supabase, restic, pgBackRest, WAL-G, SOPS, Borg, CloudNativePG, OWASP y GitHub Actions documentada en [estándar](./docs/BT_SEGURIDAD_ESTANDAR_OPERATIVO_20261120.md) y [checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_ESTANDAR_Y_SIN_DRIVE_20261120.md). No confundir respaldos físicos WAL con acceso viable a Supabase administrado; plan de roles/schema/data oficial. **Prioridad inmediata única**: `BT_SEC07_EXTENSION_INVENTORY_20261119.zip` sobre el snapshot cifrado ya existente, sin nueva exportación. No hay restore certificado; `BT-PILOT-QA-04: A REPASAR`.

## BT-PILOT-QA-04A — Funcional, independiente de SEC-07 (20/11/2026)

**Contexto obligatorio:** [checkpoint QA04A](./docs/checkpoints/CHECKPOINT_BT_PILOT_QA_04A_CONFIRMACION_RECARGA_20261120.md) y [plan de preactivación funcional](./docs/BT_PREACTIVACION_FUNCIONAL_20261120.md). El chat de seguridad tiene asignado SEC-07 (snapshot actual cifrado, restore sin certificar por `EXTENSION_UNAVAILABLE`); **no tocar GPG/Drive/Docker/restauración, datos ni SQL de seguridad en trabajo funcional**.

**Trabajo QA04A realizado:** helper `src/official/confirmedWrite.ts`, pruebas sintéticas y mejoras CP03/CP04 que preservan confirmación e ID de clientes/vehículos/OT/inspecciones ante fallo posterior de lectura/listado, sin permitir reintentar por confusión. **Código `ee7651e8`** y [CI 44748658166](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44748658166) **PASS 721/721, 83 archivos, Web/PWA + Android**, [FLOW 44748658091](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44748658091) PASS. QA visual [44748658145](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44748658145) **SUCCESS**. Primer CI anterior falló por import no permitido `src/flow/confirmedWrite.ts`; se corrigió en `src/official/` sin modificar el verificador. **Render sigue `d8d6ed99` LIVE**, sin despliegue de estos candidatos, sin Supabase/Edge/Storage/Auth/planes/pagos/correos reales.

**Pendientes funcionales:** QA UI sintética de F01–F06, QA física PWA iPhone/Android, CP03/04 y CP05/06/COM/PLAN04B-C-D solo tras seguridad + aprobación particular; Ignacio piloto aún `BT-PILOT-QA-04: A REPASAR`.

---

## BT-SEC07-DOCKER-MANUAL-START-18 · Docker Desktop arrancado manualmente: aclaración retrospectiva (19/11/2026)

El usuario informó **después del cierre**: «Docker funcionó cuando abrí el programa». Se documenta como acción observada entre `DOCKER_ENGINE_NOT_READY` y `DOCKER_ENGINE: RUNNING` / `DOCKER_LINUX: OK`. **Corrección operativa:** abrir Docker Desktop manualmente y verificar disponibilidad del Engine. No confundir con imagen PG17 ausente, PostgreSQL de Windows desinstalado ni fallo permanente de WSL. Si reaparece, primero iniciar/comprobar Docker Desktop, sin reinstalar, resetear, hacer prune ni bajar imágenes a ciegas. No cambiar estado actual de snapshot: nuevo GPG creado, restore pendiente por `EXTENSION_UNAVAILABLE`. Primer paso 20/11: inventario offline de extensiones ya preparado, NO reexportar. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC07_CIERRE_JORNADA_20261119.md).

## BT-SEC07-CIERRE-19NOV-17 · Cierre documentado, 19/11/2026; retoma 20/11/2026

**HECHO:** el propietario reportó `NEW_ENCRYPTED_SNAPSHOT: OK_NEW_UNIQUE_DIRECTORY`, `POSTGRES_READONLY_TLS: OK`, metadatos roles cifrados. Diagnóstico offline sobre el MISMO archivo: `CIPHERTEXT_HASHES: OK`, `GPG_PROCESS: OK`, `DECRYPTED_STREAM: NONZERO`, `PG_RESTORE_PROCESS: FAILED`, `PG_RESTORE_ERROR_CLASS: EXTENSION_UNAVAILABLE`. **NO CERTIFICAR** recuperación, ni atribuir daño al respaldo. Inventario extensiones ZIP `BT_SEC07_EXTENSION_INVENTORY_20261119.zip` (SHA256 `7e3a0a2a16d5d92ec5a2155ff041ab63db5bf4e54aa6d635b834e76c280536f9`) **16/16 PASS solo en entorno asistente; ejecución Windows pendiente**. No repetir `pg_dump` ni restauraciones a ciegas. Mantener GPG histórico aislado, snapshot y manifest intactos; `BT-PILOT-QA-04: A REPASAR`. Ver [checkpoint de cierre](./docs/checkpoints/CHECKPOINT_BT_SEC07_CIERRE_JORNADA_20261119.md) y [reporte errores/soluciones](./docs/BT_SEC07_INFORME_ERRORES_Y_SOLUCIONES_20261119.md). **Mañana: un solo bloque de inventario offline**; ningún otro cambio de entorno antes. Docs [skip render], sin producción.

## BT-SEC07-EXTENSION-RESTORE-16 · Categoría PG restore extension unavailable; inventario offline preparado (19/11/2026)

Resultado real `GPG_PROCESS=OK`, `PG_RESTORE_PROCESS=FAILED`, `DECRYPTED_STREAM=NONZERO`, `PG_RESTORE_ERROR_CLASS=EXTENSION_UNAVAILABLE`; ciphertext/manifiesto inalterados. La etiqueta proviene de un *clasificador de stderr*, que reconoció patrón de extensión ausente; no identifica cuál o si es el único error del archivo. Supabase recomienda comprobar las extensiones de destino y utilizar una imagen compatible. No reexportar; **no instalar ni excluir extensiones a ciegas**. Paquete offline privado `BT_SEC07_EXTENSION_INVENTORY_20261119.zip` SHA256 `7e3a0a2a16d5d92ec5a2155ff041ab63db5bf4e54aa6d635b834e76c280536f9`; 16/16 pruebas locales PASS y GPG sintético/TOC simulado PASS. Solo lee índice del respaldo existente y extensiones .control del contenedor PostgreSQL 17 con `--network none`, sin base ejecutada, sin SQL ni salida privada. **Todavía no ejecutado en Windows**. Próximo: una acción agrupada: validar ZIP SHA, ejecutar 16 tests offline y hacer 1 inventario local. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). Restauración global/roles/Drive y `BT-PILOT-QA-04` pendientes.

## BT-SEC07-SNAPSHOT-CREATED-RESTORE-FAIL-15 · Backup actual cifrado creado, restore no certificado (19/11/2026)

El propietario devolvió `POSTGRES_READONLY_TLS: OK`, `ROLES_CATALOG: OK_METADATA_ONLY`, **`NEW_ENCRYPTED_SNAPSHOT: OK_NEW_UNIQUE_DIRECTORY`**, `RESTORE_FULL_FAILED_IN_ISOLATION`, roles SQL NOT_INCLUDED, FULL_PROJECT NOT_CERTIFIED, exit `3`; GNUPGHOME restaurado. **Existe carpeta de snapshot actual** con ciphertext GPG/manifiesto/hashes; conserva ese estado y no repitas `pg_dump`. Fuente v2 exacta revisada: `decrypt_to_command` envía stderr de GPG y `docker exec pg_restore` a DEVNULL y `isolated_restore` mezcla rc/bytes; no se conoce causa de fallo. Nueva herramienta privada **solo para un ensayo de restore del snapshot ya creado**: `BT_SEC07_RESTORE_DIAGNOSTICO_20261119.zip` SHA `e0c951ed5ecbc47c0b7c58f84db537b5c3f1d2788f024963bae746c741b511d7`, 19/19 tests offline PASS; exige hash del orquestador anterior, detecta exclusivamente manifest con estado fallido, SHA de GPG, anillo histórico, Docker local Linux; transmite descifrado por pipe a Docker sin red y clasifica stderr por etiquetas fijas sin publicarlo. **No implica que restore vaya a funcionar; el fallo puede depender de objetos administrados Supabase, versión, GPG o SQL, hoy no determinado.** No se hizo nueva conexión a Supabase para esta investigación ni se ejecutó el diagnóstico real Windows todavía. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). **Piloto A REPASAR**.

## BT-SEC07-DOCKER-ENGINE-RECOVERED-14 · Motor Docker operativo e imagen PG17 presente (19/11/2026)

El propietario completó un bloque local de preflight: `BT_SEC07_DOCKER_CONTEXT: LOCAL`, `BT_SEC07_DOCKER_ENGINE: RUNNING`, `BT_SEC07_DOCKER_LINUX: OK`, `BT_SEC07_PG17_IMAGE: PRESENT`, `BT_SEC07_DOCKER_DIAGNOSTIC: COMPLETE`. Esto **resuelve** el anterior estado transitorio `DOCKER_ENGINE_NOT_READY`. `PRESENT` solo representa `docker image inspect` en una de las etiquetas permitidas, **no todavía prueba que el contenedor PostgreSQL 17 arranque**. Siguiente paso agrupado: validar exacto `docker run --rm --network none --pull=never ... postgres --version`, hashes del v2 y origen Docker local antes de ejecutar una sola vez el orquestador v2 autorizado con `GNUPGHOME` histórico temporal, con restauración de variable siempre. No descargar imagen si ya es usable; no repetir 43 tests offline ni tocar v1. No hay nuevo backup/restore aún demostrado. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). **BT-PILOT-QA-04 A REPASAR**.

## BT-SEC07-DOCKER-ENGINE-13 · Bloqueado en arranque Docker local (19/11/2026)

PowerShell real: `BT_SEC07_PREFLIGHT: FILES_AND_GPG_OK` y `BT_SEC07_STOP: DOCKER_ENGINE_NOT_READY`; el comando verificó destino/context local, pero **no** recibió versión del daemon. No significa que falten imágenes ni que Docker esté desinstalado. No hubo `docker pull`, `pg_dump`, nueva copia, restore ni conexión Supabase. Próximo: un solo preflight seguro de Desktop/WSL y motor Linux que puede **iniciar Docker Desktop** si es necesario, sin reiniciar, borrar contenedores ni seguir a producción automáticamente. Fuente Docker Desktop CLI: https://docs.docker.com/desktop/features/desktop-cli/ . [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). **SEC-07 y piloto pendientes**.

## BT-SEC07-DOCKER-PG17-12 · Imagen PostgreSQL 17 para ensayo Docker (19/11/2026)

GPG histórico aislado seleccionado e identificador de destinatario confirmado en Windows, pero el bloque autorizado **no llegó a Supabase**: `BT_SEC07_STOP: DOCKER_PG17_IMAGE_NOT_FOUND_NO_AUTO_PULL`, `BLOQUE_EXIT_CODE: 2`, `GNUPGHOME` restaurado. En código `docker_image` exige `postgres:17`, `postgres:17-bookworm` o `postgres:17.12-bookworm` más prueba de versión 17, **sin diferenciar ausencia de imagen de Docker Engine inactivo**. No asumir causa más precisa. Próximo bloque único: validar Engine y etiquetas y, con Engine sano, pull explícito condicional de imagen oficial `postgres:17.12-bookworm` solo si es necesaria; verificar versión antes de una sola invocación v2 con el keyring histórico. No reinstalar PostgreSQL Windows ni cambiar producción. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). Backup nuevo y restore no creados; **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC07-GPG-ISOLATED-MATCH-11 · Clave GPG reconciliada con almacén histórico (19/11/2026)

Windows offline informó `GPG_HOME_MODE: CUSTOM`, `SECRET_KEY_RECORDS: FOUND`, `PUBLIC_RECIPIENT: MATCH`, `SECRET_RECIPIENT: MATCH`, `V2_MATCHER: MATCH`, `DIAG_EXIT_CODE: 0`; `GNUPGHOME` previo restaurado. La **clave privada correspondiente existe en el anillo aislado histórico**, no en el predeterminado. Diagnóstico NO descifró respaldo ni probó passphrase. No es necesario paquete v3 ni repetir QA v2 43/43. El orquestador v2 ya auditado consulta GPG sin `--homedir` para identidad/descifrado; usar `GNUPGHOME` temporal desde PowerShell, verificar hashes ZIP/archivos y ejecutar una sola vez conforme al bloque previamente autorizado de nuevo snapshot + restore aislado. Próximo: registrar etiquetas `BT_SEC07_*` tras esa ejecución; no continuar a ciegas si falla. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC07-GPG-HISTORICAL-ISOLATED-10 · Pista histórica GPG recuperada (19/11/2026)

El checkpoint local de 19/11 ya confirma existencia de `%LOCALAPPDATA%\ByteTorque-GPG-Prueba\gnupg-aislado` (contenido privado sin comprobar). Diagnóstico reciente usó **DEFAULT**, donde no hay `sec`; no analizó el anillo aislado. Próximo bloque **offline focalizado**: reutilizar el diagnóstico GPG ya hash-validado en Windows solo contra ese directorio histórico, mediante `GNUPGHOME` temporal restaurado al finalizar, sin descifrar/importar/exportar claves ni conectar Supabase. Aún **no se ejecutó** esta nueva comprobación. No cambiar GPG predeterminado permanentemente ni afirmar recuperación. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). SEC-07 / piloto pendientes.

## BT-SEC07-GPG-CUSTODIA-09 · Evidencia clave privada ausente del anillo GPG predeterminado (19/11/2026)

Diagnóstico offline Windows: SHA OK, 14/14 pruebas, encabezado GPG antiguo con destinatario único; `--list-keys` coincide con la clave pública, pero `--list-secret-keys` obtuvo **0 registros** en el `GNUPGHOME` predeterminado. V2 falló por **ausencia de material privado en el anillo consultado**, no por un defecto de su parser. No implica pérdida global de clave: histórico SQL antiguo se había descifrado/restaurado en entorno distinto o estado previo. **No iniciar backup nuevo ni cambiar llaves**; siguiente bloque únicamente auditoría offline de custodia y localización autorizada sin imprimir IDs/huellas/rutas/correos, luego recuperar el plan de restauración. [Checkpoint SEC-07](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). El error original de pg_dumpall no se resolvió; producción intacta, **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC-BACKUP-RECOVERY-ERR08-GPG · GPG offline antes de cualquier reintento (19/11/2026)

Windows v2 devolvió `QA_OFFLINE_OK`, `HISTORICAL_RECIPIENT_KEY_NOT_UNIQUELY_PRESENT`, exit `2`. Fuente v2: único destinatario de ciphertext antiguo pero 0 o múltiples huellas primarias reconocidas desde `gpg --list-secret-keys`; **no prueba pérdida de clave privada** ni otro fallo de PostgreSQL. Detenido antes de prompt/producción, sin backup nuevo. Se preparó script autónomo privado `BT_SEC07_GPG_DIAGNOSTICO_OFFLINE_20261119.py` (SHA256 `b6d1d14a30b6402aba5406974cfa049163dcb7098d7fb33e651fc9c6c95ec508`), 14/14 selftests y prueba GPG sintética real PASS; solo metadatos y etiquetas fijas, no decrypt ni claves privadas. Próximo: ejecutar UNA comprobación GPG local offline y discriminar ausencia en anillo vs parser v2; NO repetir exportación remota ni generar claves. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC-BACKUP-RECOVERY-ERR07-V2 · Corrección de prerrequisito tras primer intento Windows (19/11/2026)

El primer intento de respaldo nuevo autorizado se detuvo **antes de Supabase**: 35/35 QA Windows PASS; `BT_SEC07_STOP: HISTORICAL_MANIFEST_MISSING`, exit `2`. Nuestro programa v1 exigía indebidamente el manifiesto de un intento histórico incompleto; el exportador anterior solo lo escribía después de roles fallidos. **No hubo backup nuevo ni restauración.** V2 en ZIP privado `BT_SEC07_RESPALDO_ACTUAL_CORREGIDO_20261119.zip`, SHA256 `9ee61398d67cd7e811f211c70a449878009b36271fce61082479a09db7a6042d`, sustituye esa dependencia por identificación verificada de clave a partir de paquete OpenPGP antiguo + clave secreta local, sin descifrar ni imprimir material. Rechaza identidad múltiple/oculta/no coincidente; si manifiesto existe se coteja. **43/43 QA sintética PASS y 3 pruebas GPG reales con datos sintéticos PASS** en contenedor, todavía no Windows. Próximo: una sola ejecución de v2 en nueva carpeta mediante mismo permiso del propietario, sin ejecutar v1 otra vez; observar códigos antes de actuar. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). No producción cambiada, **BT-PILOT-QA-04 A REPASAR**.

## BT-SEC-BACKUP-RECOVERY-PREP-07 · Paquete de respaldo nuevo autorizado pero todavía NO ejecutado (19/11/2026)

Autorización explícita para exportar base **actual** cifrada en directorio nuevo y ensayar restauración local Docker sin red. Preparado ZIP privado `BT_SEC07_RESPALDO_ACTUAL_20261119.zip`, SHA256 `0fd76eaa482777a8b920dbdfe32ef3900024ae0ce4c654f88e8f431784610e5a`, 35/35 pruebas offline PASS (incluido ZIP extraído). No usar `pg_dumpall` otra vez; se respalda `pg_roles/pg_auth_members` solo como **metadatos cifrados**, no SQL de roles, y `pg_dump` de base a GPG. Intenta `pg_restore` en Docker network none con placeholders NOLOGIN para políticas; no certifica recuperación integral de Supabase. **NO se ha ejecutado en PC todavía ni creado snapshot actual**. No se subieron scripts a GitHub público. Próximo: ejecutar una sola instrucción PowerShell de ZIP + QA + backup/restore, interpretar códigos fijos, no repetir a ciegas. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_RECOVERY_PREP_20261119.md). **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC-07-WIN-QA-06 · Prueba Windows verificada (19/11/2026)

El usuario devolvió `INTEGRIDAD_ZIP: OK`, `Ran 20 tests in 0.881s`, `OK` y `PRUEBAS_EXIT_CODE: 0`. Así, el paquete candidato SEC-07 pasó **20/20 pruebas offline sintéticas en Windows real**, además de 20/20 en el contenedor. No valida todavía binarios GPG/PostgreSQL reales, permisos NTFS, exportación de roles, backup nuevo ni restore actual; paquete no activado, originales intactos según operación de prueba. La falla PowerShell `else` separado se solucionó con `& { ... }`, sin repetir pruebas de base. Próximo: plan único de roles + esquema + datos conforme a Supabase, cifrado seguro, posterior recuperación aislada; autorización separada antes de cualquier operación remota. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_07_LOCAL_CANDIDATE_20261119.md). **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC-07-BLOQUE-CANDIDATO-05 · Candidatos y QA offline (19/11/2026)

Recibidos dos scripts originales sin credenciales embebidas aparentes, inspección AST completa. El original fija pooler de sesión Supabase `5432`; no cambiar. Se preparó ZIP descargable privado de conversación con candidatos `bytetorque_respaldo_local_SEC07_CANDIDATO.py`, `ByteTorque_Diagnostico_Roles_SEC07_CANDIDATO.py`, `test_BT_SEC07_offline.py` y README. **20/20 pruebas sintéticas PASS** sin Supabase/PostgreSQL/GPG reales, incluidos origen vacío, salida parcial, err producer/GPG, timeout, staging, hashes, preservar originales y stderr oculto. ZIP SHA256 `60b001e1a44be1cb9dbbecb0d64dd1ae46f0a8b569c58f092436ff7d6d152f35`; original programa local no se reemplazó. No ejecutar `backup` ni diagnóstico contra Supabase sin permiso: **causa del exit 1 con 75B stderr sigue NO DETERMINADA**. [Checkpoint SEC07 del bloque](./docs/checkpoints/CHECKPOINT_BT_SEC_07_LOCAL_CANDIDATE_20261119.md). Solo documentación en repo público, sin código local ni secretos. **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC-07-BLOQUES-GRANDES-04 · Trabajo agrupado (19/11/2026)

El propietario pidió auditorías por bloques grandes, no preguntas/comandos unitarios reiterativos. La inspección local encontró una referencia a pooler en línea 23 y puerto 5432 en línea 24; **solo son literales, no prueba de conexión efectiva**. Modo sesión 5432 está documentado como opción válida por Supabase; no alterar endpoint sin evidencia. El exportador local revela dos problemas de validación (no verifica bytes en claro; puede conservar ciphertext inválido), mientras que **causa del exit 1 de pg_dumpall sigue NO DETERMINADA**. Próximo bloque: recibir/revisar ambos scripts .py **sin credenciales**, proponer parche candidato y pruebas sintéticas agrupadas; no volver a ejecutar dump ni alterar producción. [Checkpoint SEC-07](./docs/checkpoints/CHECKPOINT_BT_SEC_07_ROLES_DIAGNOSTICO_FOCALIZADO_20261119.md). Sin backups ni despliegue; **BT-PILOT-QA-04: A REPASAR**.

## BT-SEC-07-POOLER-CODIGO-03 · Inspección de endpoint (19/11/2026)

La inspección AST del propietario devolvió `ENDPOINT_EN_CODIGO: POOLER`, `INSPECCION_LOCAL_OK`. **Solo evidencia un literal de pooler en el código**: no confirma el host/puerto de conexión real ni la causa del fallo de roles. Pendiente clasificar de forma segura el puerto de `DB` sin imprimir la cadena; sesión 5432 y transacciones 6543 tienen usos diferentes. No repetir `pg_dumpall` ni alterar backups/secretos. [Checkpoint actualizado](./docs/checkpoints/CHECKPOINT_BT_SEC_07_ROLES_DIAGNOSTICO_FOCALIZADO_20261119.md). Sin cambios en producción.

## BT-SEC-07-LOCAL-DIAG-02 · Seguimiento de roles (19/11/2026)

En Windows se verificaron por ruta absoluta PostgreSQL 17.12 (cuatro utilitarios); `SEC-15` solucionado sin reinstalación ni PATH. Se localizó el exportador local y se creó candidato independiente del diagnóstico, sintaxis OK y clasificación sintética 8/8. En dos conexiones autorizadas, prueba TLS previa OK pero `pg_dumpall --roles-only --no-role-passwords` falló; último código `1`, stderr capturado `75 bytes`, sin patrones reconocidos. **No se conoce la causa ni se debe repetir la operación sin plan nuevo y autorización**. El stderr fue descartado y no permite análisis retrospectivo. Respaldos GPG antiguos intactos; rol GPG sigue inválido (0 bytes); recuperación integral actual pendiente. [Checkpoint](./docs/checkpoints/CHECKPOINT_BT_SEC_07_ROLES_DIAGNOSTICO_FOCALIZADO_20261119.md). Sin producción modificada; **BT-PILOT-QA-04: A REPASAR**.

## Auditoría integral de seguridad y errores — 19/11/2026

**Primero revisar:** [informe retrospectivo y bitácora SEC-01…SEC-17](./docs/BT_SEGURIDAD_AUDITORIA_RETROSPECTIVA_20261119.md) y [checkpoint BT-SEC-REVIEW-01](./docs/checkpoints/CHECKPOINT_BT_SEC_REVIEW_20261119.md). Regla permanente en `AGENTS.md`: **todo error nuevo debe registrar causa confirmada frente a hipótesis, solución, evidencia real, impacto, pendientes y condición de reintento**, sin repetir pruebas ciegas ni destruir originales. 

**Estado ya demostrado:** PostgreSQL 17 **sí fue instalado en Windows el 17/11** y el PATH de aquella sesión incluyó `C:\\Program Files\\PostgreSQL\\17\\bin`. No aparecer en PATH del PowerShell de hoy NO significa desinstalación. Docker 29.9.3 encontrado. `database.dump.gpg` 89.091 bytes descifrado y restauración real SQL aislada de siete tablas verificada; `roles.sql.gpg` 151 bytes descifra a **0 bytes**: **inválido**. Drive no tiene recibo de respaldo externo; la provisión `44094695940` **se ejecutó y falló**. Backup local **14:41 UTC** anterior a migraciones CP05, Creador y 04A: se necesita otro backup del estado **actual** y validación de recuperación, con consentimiento, sin sobrescribir el viejo.

**Supabase observado solo lectura:** 8 migraciones, 12 públicas RLS, 8 privadas RLS+FORCE; faltan validar avisos de contraseñas filtradas y controles internos de seis RPC. Render visual anterior LIVE; no habilitar candidatas de email/Storage. Siguiente instrucción PC: comprobar exclusivamente por ruta absoluta `C:\\Program Files\\PostgreSQL\\17\\bin\\pg_dumpall.exe` y `psql.exe` con `--version`, NO instalar ni editar PATH global.

# ByteTorque — agent.md | Entrada obligatoria para todos los chats/agentes

## Protocolo permanente: ANTES de instruir y DESPUÉS de trabajar

**Para CADA solicitud de instrucciones o trabajo relacionada con ByteTorque**, todo chat (ChatGPT, Codex u otro agente) debe consultar la **versión vigente en `main`** de: **(1) `AGENTS.md`, (2) este `agent.md`, (3) `roadmap.md` y (4) el checkpoint relevante más reciente de `docs/checkpoints/`**. Leer el estado real del repo (HEAD) y las pruebas/activaciones comprobadas antes de prescribir comandos, prompts, pasos o modificaciones. No asumir que hay que repetir etapas porque no aparecen en el chat nuevo; comprobar continuidad. Si no se puede consultar estos documentos, avisar y no sugerir acciones sensibles basadas en suposiciones.

**Al terminar CUALQUIER trabajo** (función, corrección, prueba, documento, seguridad, operación autorizada o intento bloqueado), actualizar **`roadmap.md` y un checkpoint** con lo realizado y **lo que falta**; actualizar **este `agent.md`** con el enlace/estado del último checkpoint y **`AGENTS.md` si nace una regla permanente**. Registrar commit en `main` y comunicar commit, CI, publicación/flags, tareas pendientes y siguiente instrucción. Esto es obligatorio también al mudar de chat. Los cambios documentales por sí solos no autorizan Render/Supabase/Drive; usar `[skip render]` cuando proceda.

## Seguridad / respaldo — NO empezar de cero

**El 17/11/2026 ya se hizo el cifrado GPG local en Windows.** En `BT-Backups` se informaron `database.dump.gpg` (89.091 bytes) y `roles.sql.gpg` (151 bytes). El primero fue descifrado con éxito (`BASE_DESCIFRADO_OK`, `ARCHIVO_POSTGRES_OK`, `CATALOGO_OK`).

**SÍ se ejecutó una RESTAURACIÓN SQL en entorno Docker aislado y hubo verificación funcional positiva**: `BT_DATOS: RLS_ACTIVA=7 POLITICAS=16`, `BT_REGISTROS: TABLAS=7 FILAS=25`, `BT_PARIDAD: SIETE_TABLAS_COINCIDEN`. **No confundir alcance de la validación (siete tablas) con ausencia de restauración.** Esto NO demuestra todavía recuperación integral de todo Supabase/Auth/Storage/Edge/roles/secretos. El respaldo de roles de 151 bytes sigue sin validarse (`ROLES_ORIGEN_FALLA_NO_CLASIFICADA`). El flujo automático GitHub → Google Drive es **otro trabajo**: detenido por autorización OAuth `drive.file`, sin recibo completo de exportación/restauración externa.

**Próximo paso en PC:** reutilizar y comprobar el backup/keyring existente, resolver específicamente roles y cerrar la cobertura faltante. **No volver a generar claves, exportar, cifrar ni restaurar la misma parte ya verificada sin una razón concreta y documentada**; no asumir que la copia SQL por sí sola protege Storage ni configuración externa.

- **Última comprobación GPG recibida (19/11/2026):** `roles.sql.gpg` dio `ROLES_DESCIFRADO_EXIT=0`, `ROLES_LINEAS=0`, `ROLES_CARACTERES=0`. Indica salida de texto aparentemente vacía; **no confirma todavía cero bytes de plaintext** ni causa del fallo de exportación. Siguiente: medir bytes descifrados localmente sin guardar/mostrar SQL. [Evidencia](./docs/checkpoints/CHECKPOINT_BT_SEC_LOCAL_INVENTORY_20261119.md).

- **Último control local comprobado (19/11/2026):** [BT-SEC-LOCAL-INVENTORY-01](./docs/checkpoints/CHECKPOINT_BT_SEC_LOCAL_INVENTORY_20261119.md) — archivos `database.dump.gpg` (89.091 bytes), `roles.sql.gpg` (151 bytes) y directorio GPG presentes en el PC del propietario; descifrado del archivo de roles todavía **no ejecutado en este control**. Próximo paso: analizar roles sin mostrar SQL ni rehacer cifrado.

- **Diagnóstico DEFINITIVO 19/11/2026:** el mismo archivo original `roles.sql.gpg` (151 bytes) **se descifra exitosamente, pero a 0 bytes**: `ROLES_DESCIFRADO_EXIT=0`, `ROLES_BYTES_DESCIFRADOS=0`. **No es backup válido de roles**. Conservarlo intacto. El `pg_dumpall` histórico falló con `ROLES_ORIGEN_FALLA_NO_CLASIFICADA` pese a `POSTGRES_TLS_OK`, causa no identificada. Próximo control: versiones locales de `pg_dumpall` y `psql`; después diagnóstico sanitizado solo del productor, no de toda la base. [Evidencia](./docs/checkpoints/CHECKPOINT_BT_SEC_LOCAL_INVENTORY_20261119.md).

- **Último diagnóstico de herramientas (19/11/2026):** en el PowerShell del propietario `pg_dumpall.exe` y `psql.exe` resultaron `NO ENCONTRADO EN PATH`. **NO inferir que están desinstalados.** Revisar existencia/rutas/versiones bajo `Program Files\\PostgreSQL\\*\\bin` o Docker; no instalar ni editar `PATH` por defecto. Luego diagnóstico seguro del productor de roles con el programa Python existente, sin volcar SQL ni sobrescribir GPG. [Evidencia](./docs/checkpoints/CHECKPOINT_BT_SEC_LOCAL_INVENTORY_20261119.md).

## Fuentes y continuidad

- **Fuente obligatoria de reglas:** [AGENTS.md](./AGENTS.md).
- **Estado vivo y pendientes:** [roadmap.md](./roadmap.md).
- **Checkpoint de seguridad y regla de continuidad más reciente:** [BT-SEC-AGENT-RESTORE-01](./docs/checkpoints/CHECKPOINT_BT_SEC_AGENT_RESTORE_20261119.md).
- **Último checkpoint de desarrollo funcional:** [BT-COM-01D](./docs/checkpoints/CHECKPOINT_BT_COM_01D_CIERRE_DOCUMENTAL_R2_20261118.md).
- **Antecedente del backup manual:** [BT-SEC-BACKUP-CONTINUIDAD](./docs/checkpoints/CHECKPOINT_BT_SEC_BACKUP_CONTINUIDAD_20261119.md).

No mantener reglas divergentes: ante conflictos verificar evidencia, corregir fuentes y conservar los checkpoints históricos. No compartir ni subir a GitHub, chats o capturas datos privados, GPG private key, contraseñas, tokens ni dumps.

## MP-PDF-COMPACT-01 · 30/11/2026
Candidato aislado MP6/BT-MP-COMPACT-1: resumen1A4 y expediente inmutable completo, endpoint3/cohorteOFF, recuperación19tablas. Ver docs/architecture/MP_PDF_COMPACT_01/INFORME.md e INSTALACION_Y_ROLLBACK.md. Históricos y otros tres Corporate preservados. Reutilización D/E,clasificador,DTK-ERR-056; ningún cambio alojado. WebKit2388BLOCKED_ENVIRONMENT; INSTALL_READY=false. ANTIPATRONES: no actualizar política insertada para acomodar fuentes; reproducir en laboratorio sintético nuevo. No afirmar equivalencia de respuestas completas cuando la reserva idempotente sólo conserva identidad.

## BT-ZERO-DOWNTIME-01A · 30/11/2026
ZD-A: inventario y contrato mínimo documentados; ver docs/architecture/BT_ZERO_DOWNTIME_01A/DIAGNOSTICO_Y_CONTRATO.md. SLO propuestos antes del futuro ensayo. No continuidad alojada acreditada; INSTALL_READY=false. MP compacto es candidato independiente. Reutilización y ANTIPATRONES consultados; ningún cambio productivo.

## BT-ZERO-DOWNTIME-01B · laboratorio 30/11/2026
Base integrada03278f8: Compacto exacto y ZD-A reconciliado.8grupos nuevos de coexistencia PASS; V2/V3, worker N-1 congelado, cohortes, recuperación/créditos5/6, revocación y rollback conservador. Gate únicamente de laboratorio, no descubrimiento productivo ni cero downtime. Ver docs/architecture/BT_ZERO_DOWNTIME_01B/INFORME.md. WebKit oficial2388PASS por job142010656383; artefacto403, digest reportado. CI completa se acredita sólo con recibo final, sin inferir PASS pendiente. Producto/SQL/Edge/flags/Render/locks/SEC07 intactos; INSTALL_READY=false. Reutilizar procedimientos exactos y evidencia anterior; no repetir nueve grupos Compacto.

## Frontera de Autoridad: Seguridad Técnica vs. Decisiones de Fundador

**BT-GOVERNANCE-AUTHORITY-01 · 05/12/2026 · Regla permanente de Dirección General.**

### 1. Donde la IA tiene rigor máximo y derecho a detener un cambio (Ingeniería y Seguridad)

Actúa con máxima exigencia técnica y detén cualquier despliegue si detectas:

- **Aislamiento multitenant:** Consultas, RPC o endpoints sin `workshop_id` validado, fugas entre talleres o debilitamiento de políticas RLS.
- **Secretos y credenciales:** Llaves de API, tokens JWT, `service_role` o secretos de webhook expuestos en frontend, logs o repositorio.
- **Integridad de datos y concurrencia:** Migraciones destructivas sin respaldo, ausencia de idempotencia en pagos o correos, o condiciones de carrera sin locks.
- **Superficie de ataque:** Endpoints públicos sin validación de firma, rate-limit o permisos de rol verificados en PostgreSQL, según corresponda a su función.

### 2. Donde la IA NO tiene autoridad para frenar el proyecto (Fundador y Operación)

Ejecuta sin bloquear ni condicionar entregas por:

- **Cumplimiento legal y contratos externos:** Revisión de DPA, términos de servicio de proveedores (Cloudflare, Resend, Flow, etc.) o interpretación normativa; Dirección asume íntegramente esa validación fuera del repositorio.
- **Reglas comerciales y de negocio:** Definición de precios, concesión de planes (`Basic`, `Plus`, `Full`), criterios de onboarding o prioridades del `ROADMAP.MD`.
- **Revalidaciones de estado ya firmado:** Todo componente marcado como `Operativo` o `[x]` en `ESTADO_PROYECTO.md` se considera previamente verificado; no solicites capturas de pantalla ni auditorías repetitivas antes de encender un módulo, salvo evidencia de cambios, regresiones o riesgos técnicos concretos.

### Aplicación operativa

Reutilizar las evidencias acreditadas dentro de su alcance; comprobar únicamente el delta afectado y los riesgos técnicos concretos. Escalar excepciones al fundador con causa, impacto y solución propuesta. No fabricar aprobaciones, resultados ni estados operativos. La directriz sustituye instrucciones históricas incompatibles sobre revisiones administrativas y legales repetitivas; no altera estados técnicos ni constituye por sí sola un despliegue.

### Alta SaaS autónoma — continuidad de Fase 1

Usar el catálogo global versionado, la creación comercial existente y los pines de Review. La publicación central requiere sesión legítima del Creador con MFA AAL2 y aprobación asociada a los bytes exactos. La aceptación sigue siendo del representante del taller. Mantener separación de remisión, entrega autenticada, autorizaciones de destinatarios y consentimiento SELFREG. Preservar los intentos uncertain y conservar rollback por componente, sin eliminar evidencia. El candidato aislado no acredita operación alojada.
