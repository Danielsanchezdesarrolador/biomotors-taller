# ESTADO_PROYECTO.md — BYTETORQUE SpA

**Fecha de actualización:** 02/01/2027<br>
**Proyecto:** ByteTorque — SaaS de gestión integral de talleres automotrices  
**Dominio oficial:** https://bytetorque.cl  
**Fase vigente:** Fase 2 — Evolución y continuidad operativa (Fase 1: desarrollo de primera entrega cerrado)  
**Responsable:** Dirección General de ByteTorque SpA  
**Bloque vigente:** Web y PWA aprobadas. Ajuste de cotización y preparación de marcha blanca.
**Gobierno vigente:** BT-GOVERNANCE-AUTHORITY-01



## 02/01/2027 — Flujo de taller en producción

**Decisión de Dirección General · 02/01/2027.** La PWA será la vía móvil de lanzamiento para Android e iOS. Las mejoras y la distribución oficial de Android nativo se retoman después del lanzamiento. La APK existente se conserva. El catálogo visual sigue aplazado.

**PWA Android e iOS aprobada por Dirección General.** El 02/01/2027 se informó una experiencia satisfactoria de inicio a cierre. En una prueba simultánea con dos cuentas de talleres distintos, ambas órdenes finalizaron y cada cuenta pudo visualizar y descargar sus cotizaciones y multipuntos sin cruces observados. Evidencia funcional limitada a esos recorridos. La prueba no evaluó accesos directos a datos de otro taller ni todos los perfiles de permisos.

**Ajuste pendiente de publicación.** En web y PWA la emisión avanzaba antes de revisar el PDF. [BT-PDF-REVIEW-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/455d84a10f5849f252daf594813077ab4b33801b/BT-PDF-REVIEW-01) separa emisión y avance. Prueba local con operaciones simuladas satisfactoria. Mantener como referencia productiva REVISIT hasta recibir confirmación del despliegue.

Dirección General confirmó el recorrido web de ocho etapas, la multiatención y el reingreso del mismo vehículo. La segunda visita terminó con expediente confirmado y cuatro PDF disponibles. Versión web vigente al cierre `a3be0d03610768b5b0c9dc32b9c31b62001cfbe4`, Render `dep-dcsi6ih42hec73dgj1gg`. El piloto externo sigue pendiente. [Evidencia, incidencias y continuidad](docs/checkpoints/BT-CONTINUIDAD-20270102.md). Esta entrada actualiza las prioridades del 29/12. Las anteriores se conservan como historial.

### Próximos pasos

1. **Revisión de cotización.** Publicar con autorización y comprobar únicamente el cambio. Al emitir, mantener el paso 4 con vista previa y descarga. Al continuar, abrir aprobación sin generar otra revisión. Queda por comprobar por separado el acceso a los originales de las dos visitas históricas del mismo vehículo.
2. **Marcha blanca con Ignacio.** Al registrarse, avisar a Dirección General para que el administrador active Full manualmente. Acompañar una jornada con varias órdenes y documentar bloqueos, tiempos y aceptación del taller. Sin activación automática.
3. **Pendientes técnicos independientes.** Continuidad de sesión y actualización del service worker, medición de Zero Downtime D, manifiesto histórico de Storage 38/31 y revisión del lanzador semanal. Mantener Flow y la apertura comercial como decisiones separadas. Programa de madurez 10/10 reservado para después del lanzamiento.
4. **Catálogo visual aplazado por Dirección General.** Retomar cuando se priorice la cobertura por marca, modelo y generación en Chile. El Corolla mostró una ilustración genérica. Los 500 modelos fueron una propuesta, sin compromiso de alcance ni fecha.

## 29/12/2026 — BT-PRODUCTION-UPDATE-CLOSURE-20261229

**PRODUCTIVE_UPDATE_CLOSED / WEB_SECURITY_LIVE_HTTP_VERIFIED / DG_ACCEPTED.** Actualización productiva cerrada por aceptación funcional de Dirección General. [Acta física, incidencias, soluciones y prevención en Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/c8c756a564dc30991863ed72a8441640369b7387/05-errores-y-soluciones/BT-PRODUCTION-UPDATE-CLOSURE-20261229.md). Esta entrada prevalece sobre estados históricos de instalación pendiente.

- SEC07: restauración local de contenido aprobada, no repetir; 138 tablas, siete secuencias, seis extensiones; sin certificar paridad integral de seguridad ni set completo. COR02 y conciliación oficial reutilizados (19/19 huellas SQL, 10/10 referencias, 12 Edge existentes, tres retenidas ausentes).
- Migración productiva: 19 SQL en orden de dependencias (Multipunto), ledger y 12 Edge; cuatro SQL comerciales, tres Edge nuevas y branding conservadas fuera del Apply. No repetir la migración.
- Web/PWA residual: diseño A1, Centro de Seguridad, administración de Storage, privacidad y Agenda 02; build y escaneo de 361 archivos PASS. LIVE `9e0c9a5421cfa986c8eb605acf92864857abf052`, deploy `dep-dcq2cc0u01pc73d1c9e0`, retorno `2acfcdfb13719f8892ac595838c190dbf9c71cf1`. Nueve comprobaciones HTTP, máximo 565,611 ms. DG confirmó funcionamiento correcto. No equivale a certificación integral de sesión ni a Zero Downtime D.
- Pendientes técnicos explícitos: identidad de los objetos del delta neto Storage 38/31 sin manifiesto histórico verificable; continuidad auth/refresh/service worker con Playwright y medición Zero Downtime D; ajuste del lanzador semanal en su ciclo propio (causa exacta del fallo GPG/PG no certificada). No repetir pruebas aprobadas para perseguir flags de alcance.

**Estado vigente:** actualización productiva aprobada; preparación de marcha blanca operativa controlada. No lanzamiento comercial ni clientes reales incorporados por este cierre. Siguiente: verificar autorregistro/onboarding y funcionalidades retenidas, acompañar a Ignacio, completar Android oficial en ventana separada y definir catálogo/Flow/lanzamiento posteriormente. Mejoras 10/10 en programa post-lanzamiento independiente.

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

## BT-LAB-MP-COLORS-01 · VisualDelta

El intento de `-VisualDelta` sobre `62f1097b` terminó sin `deliveryEvidenceSHA256`. El flujo exigía un directorio nuevo para compilar, capturaba los fallos del sellado y de la lectura privada y los agrupaba bajo `VISUAL_DELTA_CURRENT_PROVIDER_OR_BUILD_EVIDENCE_REQUIRED`. El código permite explicar la pérdida del diagnóstico y el bloqueo de la reutilización. El error interno original no quedó acreditado.

El [ejecutor corregido](https://github.com/Danielsanchezdesarrolador/bytetorque-review/commit/0ad8e7193d907729bc0767951b873a1050d5f3ba) usa el `dist` existente, verifica sus archivos y entradas de compilación, obtiene la evidencia vigente del proveedor y vincula los hashes al ciclo antes de promover solo el frontend de Multipunto. Mantener `CLOSED_ADMIN` y el `INTENT` histórico con su acuse. La excepción de Render Free sigue limitada a los dos inventarios privados de `.vite`. Las discrepancias de CSS o ejecutables detienen el cierre.

[Validación aislada](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/0ad8e7193d907729bc0767951b873a1050d5f3ba/BT-DEPLOY-DELTA-01/EVIDENCE-VISUAL-DELTA.json) con Chromium, PostgreSQL 17.12 y PowerShell 7.5.4. Pendientes en el PC custodio la ejecución nativa PS5.1, el contraste de la compilación física, el despliegue LAB, la aceptación visual y la suspensión verificada. Reutilizar el mismo comando para reentrar. Sin migraciones ni actualizaciones Edge. Auto-Deploy OFF. `INSTALL_READY=false` y `PRODUCTION_READY=false`.

## 15/12/2026 — BT-DEPLOY-DELTA-01: continuidad desbloqueada y aceptación funcional LAB

**Estado vigente: MOTOR OPERATIVO Y DESBLOQUEADO PARA NUEVOS CICLOS INCREMENTALES EN LAB.** Dirección General autorizó el correctivo focalizado y comunicó su ejecución física satisfactoria en Windows PowerShell 5.1. El motor está disponible para su reutilización en deltas autorizados, con sus guardas y evidencias por release; no requiere reinstalar la base ni reabrir el ciclo histórico.

- Correctivo inmutable: [Review 0fef257d5dc55dfbcb2644d34d831eddbe7d8a56](https://github.com/Danielsanchezdesarrolador/bytetorque-review/commit/0fef257d5dc55dfbcb2644d34d831eddbe7d8a56). Ejecutor SHA-256: `bb0dafa892f496df8e4a20830184c5d5d99934d95272765e5191b85edf451c8b`.
- Resultados físicos comunicados: `CORRECTED_ENGINE_NATIVE_PS51_PARSER_PASS`; `CYCLE_ADMIN_CLOSED`; `RELEASE_CYCLE_GUARD_CLEAR`; `HISTORICAL_INTENT_GUARD_CLEAR`; `RENDER_FREE_VITE_EXCEPTION_INSTALLED`. Recibo SHA-256: `ced223bb8a4bcd39d53281587ee67c9adabbed08cd2a21351227a96a7a26a084`.
- El ciclo anterior pasó de OPEN a CLOSED_ADMIN. Se conservan los 13 registros históricos del ledger: 12 CONFIRMED y 1 INTENT con acuse durable, sin replays, sin convertir ese INTENT en CONFIRMED ni borrar evidencias. El bloqueo `RELEASE_CYCLE_UNAVAILABLE` histórico quedó despejado.
- Excepción DG permanente y limitada a Render Free: la comparación remota de `dist/.vite/public-modules.json` y `dist/.vite/visual-boundary.json` se registra como advertencia no bloqueante cuando corresponda; se conserva el sellado local y el resto de verificaciones. No se acredita equivalencia remota no observada.
- El cierre es administrativo y operativo (`TECHNICAL_CERTIFICATION=FALSE`), no una certificación universal, ni autorización productiva. Las puertas de Apply/Rollback y de aprobación específica de cada release siguen vigentes. Producción, piloto y Zero Downtime conservan sus propios alcances.

**Avance de aceptación funcional:** confirmación temprana de correo: consulta controlada reportada OK, buzón no probado (`VERIFIED_MAILBOX=NOT_TESTED)); no repetir ni atribuir entrega real. Multipunto: checklist sintético operado y ventana temporal cerrada; la emisión PDF no quedó acreditada. Se detectó un defecto visual de colores por especificidad CSS y se publicó el [delta frontend 62f1097bd48f049e7cda40a1e481d0de141f2fbf](https://github.com/Danielsanchezdesarrolador/bytetorque-review/commit/62f1097bd48f049e7cda40a1e481d0de141f2fbf), con árbol de producto `8859ec1e687b612204ff9162a98462572d66e725`. La compilación local fue reportada PASS; el despliegue no se ejecutó por `VISUAL_DELTA_CURRENT_PROVIDER_OR_BUILD_EVIDENCE_REQUIRED` (deliveryEvidenceSHA256 ausente). El correctivo de continuidad de esa evidencia está publicado en Review; reutilizar la compilación acreditada y no repetir aceptaciones históricas. No confundir este fallo focalizado de VisualDelta con el bloqueo histórico del motor, ya resuelto.

**Prioridad de continuidad:** finalizar el delta visual exclusivamente Render (0 SQL / 0 Edge), aceptación visual y cierre del ciclo, hibernar Render LAB cuando termine la ventana autorizada; consolidar funciones existentes antes de la integración PWA Premium Android/iOS. No duplicar los encargos paralelos de correo, documentos o Zero Downtime. Costo incremental objetivo USD 0. Reutilizar Development Toolkit y los procedimientos acreditados, con un único ejecutor PS5.1 y sin reproducir instalaciones o pruebas previas.

Este corte prevalece sobre los estados anteriores que indicaban ciclo OPEN o bloqueo del motor. Los cortes anteriores se conservan como evidencia histórica.

## 14/12/2026 — BT-DEPLOY-DELTA-01: cierre operativo DG con excepción técnica (histórico, superado por cierre administrativo 15/12)

**Estado oficial vigente:** despliegue incremental LAB y motor en su estado actual aceptados operativamente por Dirección General. Bloque cerrado; sin nuevas tareas, ticket Render, compilación Docker ni consumo adicional de cuota. [Acta DG y evidencias preservadas](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/d1686bdbc689e6eabce8a3d89d10b7da92d32573/06-evidencias/BT-DEPLOY-DELTA-01/CIERRE-OPERATIVO-DG-20261214.md).

SQL 4/4 y Edge 8/8 CONFIRMED; Render LIVE en deploy dep-dcg7dpo473hc7398gec0, commit c2ca25f79fb0197f0fa7a5610a8b0a3502c42640. 36/36 rutas y 34/36 hashes declarados de manifiesto coinciden. Excepción puntual: dos inventarios no ejecutables .vite/public-modules.json y .vite/visual-boundary.json, originales Windows disponibles, bytes Render inaccesibles por diseño del origen y plan Free sin Shell/SSH. Equivalencia semántica no demostrada.

Estado técnico conservado: APPLY 12/13, Render INTENT con acuse durable, ciclo c0b72687390048ad8793bec2cf5d4379 OPEN; rollback físico no ejecutado, sin LAB_CYCLE_RECEIPTS_SEALED físico. INSTALL_READY=false; PRODUCTION_READY=false. Correctivo a6f760062022a8af03794d8119f0655d2c27bb3f publicado, simulación focalizada PASS, no ejecutado físicamente. No convertir aceptación operativa en certificación técnica universal. Mantener seguridad, recibos, checkpoint y custodia, sin repetir Apply ni Rollback. No reabrir este bloque; cualquier futuro delta requiere decisión independiente y conciliación del estado real. Producción, piloto y Zero Downtime conservan sus puertas propias. Este corte prevalece sobre instrucciones históricas de continuidad del mismo bloque.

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

## 10/12/2026 — BT-DEPLOY-DELTA-01: motor creado y cierre incremental en LAB

**CIERRE VIGENTE 10/12/2026 — prevalece sobre cortes históricos inferiores:** [cierre diario, evidencias, errores y soluciones](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/e5a9621cb563b3b1466be9908776f6f1093f5f5c/06-evidencias/BT-DEPLOY-DELTA-01/CIERRE-DIARIO-20261210.md); DTK-ERR-118–123 registrados individualmente. Candidato motor Review 6b6aa95118aee63c21bdbf72ea43ec1cb06d3ff9, árbol 86d5bd4622770793e9cd0e5166cd1b9cfe1907fc, ejecutor SHA256 90427037ba9e428f4c17e9d382b5ab23c362b83cc7f703d023a0295404f83374, manifiesto 11d5cc91e71bcb1bce3b5156b5e1e6f777cde7d99b5b59bfc69d15d2a4a56608. Runtime físico acreditado, no repetir. Único encargo siguiente [BT-DELTA-MULTIPUNTO-HOSTED-BASELINE-01](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/63191b8664b33373f6da5e5ef4d87438128da115/06-evidencias/BT-DEPLOY-DELTA-01/HOSTED-BASELINE-IMPLEMENTATION-20261210.md) publicado; implementación pendiente, no ejecutada. LAB sin original alojado, gates MP/Branding cerrados, propietarios sin fila individual de entitlement (cotejar derechos efectivos antes de tocar licencia). Reutilizar DPAPI y contratos históricos, emitir original MP6 con custodia y lectura previa, rebase dos Edge y lectura posterior, restaurar gates; conservar equivalencia exacta con evidencia física. No escribir proveedor sin candidato y autorización específica; no SQL04 ni Apply integral anticipados. Render histórico privado pendiente; servicio suspendido. INSTALL_READY=false; PRODUCTION_READY=false para el delta. LAB base 100% cerrado desde 08/12. Producción BIOMOTORS y Zero Downtime independientes. Cero escrituras alojadas en este cierre documental.

**Corte posterior 10/12 — MP_REBASE_ISOLATED_RUNTIME_PASS:** [recibo funcional y precondición alojada](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/73e040b7da81b95ef038710d8d368e8eb4bba568/06-evidencias/BT-DEPLOY-DELTA-01/MULTIPUNTO-RUNTIME-PASS-20261210.md). PS5.1 físico: 4/4 binarios, 4/4 lecturas originales, 2/2 rechazos históricos MP7, 4/4 emisiones MP6, 2/2 MP7, 6/6 identidad visual; recibo 8e5e1f312daeb502538e5534841ad3f319bebde17dc31509cb565d6f9d9b5e35, Review 6b6aa95118aee63c21bdbf72ea43ec1cb06d3ff9. No repetir Validate ni regenerar binarios. Lectura remota confirma 19 Edge v1 intactas y Render suspendido. Nueva puerta MP_HOSTED_SYNTHETIC_ORIGINAL_REQUIRED: LAB carece de documento/objeto del fixture, de clientes/vehículos/OT y de originales Multipunto; gates MP cerrados. Preparar original sintético compatible MP6 con contratos históricos, custodia y smoke antes/después de rebase; preservar vínculo exacto con recibo físico anterior y restaurar gates. No importar MP7 ni anticipar SQL04/Apply. Cero escrituras alojadas; INSTALL_READY=false.

**Continuidad posterior del 10/12 — INTEGRATION_PENDING_LOCAL_RUNTIME:** [registro de integración y lectura efectiva](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/9d05d535c329f47b829fe2df56acda30469f77d4/06-evidencias/BT-DEPLOY-DELTA-01/CONTINUIDAD-INTEGRACION-MULTIPUNTO-20261210.md). Se contrastó el motor vigente y se confirmaron 19 Edge ACTIVE v1, ambas Multipunto JWT true y sus digests alojados originales, Render Free suspendido, Auto-Deploy OFF y deploy histórico sin cambio. Se localizaron las rutas de empaquetado, observación y despliegue textual que requieren integración de los binarios ya sellados; prueba funcional nativa y modificación de código pendientes. Cero escrituras alojadas, no se repitieron pruebas ni se reabrió LAB. INSTALL_READY=false.

**Corte vigente de continuidad:** el motor permanente de actualización incremental ya existe en Review, con perfil inicial de 4 SQL + 8 Edge + 1 frontend. Se encuentra en validación; la primera release UX no se ha instalado. LAB base sigue oficialmente cerrado al 100 % desde el 08/12/2026, y producción BIOMOTORS se conserva independiente. [Checkpoint técnico consolidado](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/e51c8c03a8eea7bb129d19776a0fc6458e7dac6f/06-evidencias/BT-DEPLOY-DELTA-01/CHECKPOINT-20261210.md) · [Motor y expediente inmutables](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/45ed5994b344e74c563965cd30fb6cbe00ba3b92/BT-DEPLOY-DELTA-01).

| Control | Resultado acreditado |
|---|---|
| SQL PostgreSQL 17.12 | 4/4 transacciones aisladas PASS, no migradas por este delta |
| Edge | 4 correo + 2 términos completas por SHA-256; 11 no afectadas intactas |
| Multipunto | 2 index.js históricos exactos; API no recuperó 8 activos ni EZBR original; no declarar rollback binario del v1 |
| Correo LAB | Guardas CLI PASS |
| Frontend | Build local Node v24.22.1 y sello 36/36; entradas Render efectivas coincidentes |
| Rebase Multipunto | 4 paquetes anteriores/objetivo con 16/16 activos, Docker 29.9.3 y Edge Runtime v1.77.8; prueba funcional y rebase alojado pendientes |
| Render histórico | Suspendido; Auto-Deploy OFF confirmado por conector; bytes privados históricos no capturados |
| Instalación integral y universalidad | Pendientes; INSTALL_READY=false; PRODUCTION_READY=false |

Pines: ejecutor Review 45ed5994b344e74c563965cd30fb6cbe00ba3b92, SHA256 9597c5ed409610fc8e3f62244efb2c34821700d5c92b14a56e143ea00ecf0636; árbol objetivo producto 7b63c49a2f10eef73e5e5407944d3fac296d9800. Sello frontend 388afed40017d8995cc8ec9c44e1b7b604474a944cbcdb8427666a9e04489d04; recibo proveedores f8a123b1fe9d119b6374558298bbc1c98fea191a813b130c0c6032e7e1e1eb78; último recibo físico 17cbfab31d9ca9060a9945fe104cff50241a35e13ebcda92ca93f2aaf83ee551, MP_REBASE_FOUR_LOCAL_BUNDLES_SEALED, hostedWrites=0. Recibos reportados por Dirección General, no recálculo remoto de archivos locales. Conservar binarios, checkout de entrega y dist exactos; no repetir pruebas acreditadas.

**Siguiente encargo:** cerrar funcionalmente ambas Edge Multipunto mediante los binarios ya sellados, integrar transporte EZBR exacto y conciliación durable en el mismo motor, establecer nueva línea base recuperable exclusivamente LAB, resolver captura/reversión Render histórica sin reanudación inadvertida, y consolidar plan/evidencia final. No reabrir LAB-C, no instalar todo nuevamente, no alterar producción ni declarar universalidad antes de las pruebas correspondientes. Mantener perímetro, productores cerrados, Auto-Deploy OFF y presupuesto USD 0. El registro documental no concede autorización de escritura alojada.

## 08/12/2026 — LAB: COMPLETAMENTE CERRADO Y OPERATIVO (100 %)

**Estado oficial vigente de Dirección General.** La instalación y puesta en marcha de [LAB](https://lab.bytetorque.cl) se encuentra completada al 100 % desde el 8 de diciembre de 2026. LAB cumple su propósito operativo de desarrollo y validación con datos sintéticos, sin tocar producción. Este corte sustituye cualquier estado o instrucción histórica incompatible.

| Componente | Configuración vigente |
|---|---|
| Supabase LAB independiente | Operativo: SQL, RLS/ACL, 4 buckets privados, 19 Edge Functions ACTIVE y 2 talleres/identidades sintéticas. |
| Render LAB | Operativo bajo demanda; Auto-Deploy OFF. Hibernación manual obligatoria tras pruebas (Suspend Service; Resume Service para continuar), para conservar las 750 h/mes gratuitas compartidas del workspace. |
| Cloudflare | Access privado para QA autorizada, DNS y TLS Strict específicos de LAB, gateway TRUE. |
| Correo real | OFF |
| SELFREG público | OFF |
| Costo incremental | USD 0 (presupuesto vigente; controlar cuotas y logs de Supabase). |
| Producción BIOMOTORS | Sin intervención; código y configuración productivos preservados. |

Evidencia operativa: despliegue Render LIVE fijado, portal privado con banner sintético, HTTP 200 autenticado, marcador Worker y readback Render. [Acta definitiva y registro de errores y reglas del ciclo](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/d905fb31766a524c31bf62032ce5f0b8bae13ed9/06-evidencias/BT-STAGING-LAB-01-LAB-C-COMPLETION-01/CHECKPOINT.md). La hibernación no desinstala LAB ni modifica Supabase/Cloudflare.

No se reabre instalación ni se exigen verificadores o recibos redundantes para este cierre. BT-LAB-SECURITY-01 es únicamente una mejora opcional futura de backlog, independiente del hito completado. Conservar los resultados históricos reales sin alterar los recibos. La promoción a producción conserva sus autorizaciones propias.

## Historial — 08/12/2026: LAB-C backend instalado, continuidad de aquel corte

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


## 07/12/2026 — CIERRE DE JORNADA DE DESARROLLO · CONFIGURACIÓN, CUENTAS, PERFIL, AGENDA Y CONSOLIDACIÓN

**Resolución de Dirección Técnica:** aceptados los candidatos en el alcance local acreditado; desarrollo y consolidación cerrados para esta jornada. Dirección General dispone maximizar código útil antes de la ventana física y no inventar desarrollo: reutilizar lo que funciona, conectar lo que falta, corregir defectos demostrados y completar solo brechas reales. No abrir más encargos Codex hoy (cuota agotada comunicada por DG). No equivale a autorización de instalación, integración oficial, activación o despliegue. Los cortes específicos de Piloto, Zero Downtime y LAB-C que siguen conservan sus evidencias y restricciones.

### BT-SETTINGS-01 — Configuración R2 Premium

- Rama `feat/bt-settings-01`; padre `39fe33ecaf0d29806206eccb3844f88966376b5c`; candidato `00c64e603e170db8a91e4b591b635690733fa437`, árbol `fd6a01271ed45eb23a57b6fc3f68bd184d4065c1`. Se conserva el pin completo de 40 caracteres (sufijo 1 omitido en una orden posterior, recuperado y cotejado por Codex). [Expediente privado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/7f71df5acf17ae29fecb7e35c2873c9688b0c1a5/BT-SETTINGS-01).
- Nueve categorías: Mi cuenta, Mi taller, Identidad visual, Equipo y permisos, Plan y suscripción, Comunicaciones, Registro de clientes, Seguridad y privacidad y Administración de cuenta. Reutiliza Auth, datos comerciales/privacidad, branding, cupos/invitaciones, SELFREG y QR. Cambio de contraseña real; opciones sin contrato no simulan acciones. Diseño R2 Premium, 16 maquetas/capturas (12 escritorio, 4 móvil); Mi taller y Creador mantienen entradas independientes. Sin SQL ni Edge propios de este delta.
- Evidencia: 85 Vitest en siete archivos, cinco escenarios Chromium sintéticos por rol/viewport, PostgreSQL 17 aislado con permisos A/B, QR focalizado y builds público/privado PASS local. WebKit 2388 ausente en Cloud y CDN 403: se reutiliza DTK-ERR-102; [cierre WebKit PS5.1](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/d74e8c7e688b4312299b1dbcef25ad1e27029766/BT-SETTINGS-01/CIERRE-WEBKIT-PS51), ejecutor SHA-256 `4394bf18f06e5493b0427137419ffb3eb773035857b056787201e4ac286d09f6`, resultado esperado `BT_SETTINGS_WEBKIT_WIN_PS51_PASS`, aún pendiente físico. El modal de cierre deshabilitado y las carencias de perfil del candidato original se completan en sus hijos, no se reaplican por separado.

### BT-ACCOUNT-CLOSURE-01 — Cierre transaccional e integrado

- Rama `feat/bt-account-closure-01`. Hijo base `b741edc0dc723ef7ff0da18e92d3eb7ee80fab2e`, árbol `509e4737ba1f1fb9ac61e7a3740b8899df979fc8`, padre Configuración. Hijo integrado `061aec806bff2cb8fda70fbdc864b6ff003a735e`, árbol `33d7bc9c1bd7fa58c9df4a1ff5c81376beee490a`, delta SHA-256 `f65bfd572da61905f607bc844251faa3c1f245e7ac4bdc53e84307b325dba773`. [Expediente](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/91e35385505aa34ea8160b73a473550bbc23d121/BT-ACCOUNT-CLOSURE-01) · [Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/3076a3fadbbbc95eb8d71b4bd481c2a5522b8521/06-evidencias/BT-ACCOUNT-CLOSURE-01/FICHA.md).
- Distingue cierre personal, desvinculación y cierre del taller; titularidad y facultades comprobadas, reautenticación independiente y MFA cuando corresponde, recibo idempotente recuperable por código, drenaje de escritores, sesiones revocadas y rechazo de nuevas sesiones de cuenta cerrada. Conserva identidad referencial, licencias/historial, originales y otros talleres según alcance; no reactiva accesos durante rollback.
- GoTrue/PostgREST reales PASS local para contraseña, MFA AAL2, revocación de sesiones/refresh, JWT previo en rutas probadas y aislamiento. Storage real PASS local: tres originales PDF sintéticos por tamaño/SHA-256, denegación A/B y expiración, conservación de bytes. Reversión de fallo parcial y reintento exacto PASS. Límite persistente de recibos 120 consultas válidamente formadas/minuto, 429 probado en SQL y adaptador HTTP simulado.
- Ventana de exportación 30 días por defecto, fijada al cierre (cambio del parámetro no altera recibos previos). Matriz de nueve clases en dry-run exclusivamente; no purgas, anonimización irreversible ni eliminación de auth.users, originales o respaldos. Los 30 días no son plazo de purga. Disposición efectiva futura requiere regla y autorización expresas. Edge Runtime completo `BLOCKED_ENVIRONMENT` por imagen fijada ausente; recorrido desde Edge, lectura de originales y límite integrado pendientes. `PREPARED_PS51`, `PENDING_PHYSICAL` WebKit; no transferir PASS de SQL o adaptadores a la cadena completa.

### BT-PERSONAL-PROFILE-01 — Perfil personal integral

- Rama `feat/bt-personal-profile-01`; padre cierre integrado `061aec806bff2cb8fda70fbdc864b6ff003a735e`; candidato `ae6e3f4f34bb9156b69214ee873dd3048dd47f59`, árbol `61a3f952708d556bbe90b4a95bfdcf4eba2fb444`, delta SHA-256 `6fe4ca64d82cb1b4e39c2e63494b3fa53605abac3aa07ec31ee3fcadae466966`. [Expediente](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/432d8b684de3c0f6f2dc583656c48338422f0984/BT-PERSONAL-PROFILE-01) · [Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/0315eac19f478cd8726c35c3f398bc1bad6b495b/06-evidencias/BT-PERSONAL-PROFILE-01/FICHA.md).
- Reutiliza public.profiles/display_name y validación de registro, no otra fuente de autoridad. SQL aditivo: campos propios, teléfono personal opcional sin verificación SMS, preferencia reduced_motion persistente, avatar privado por identidad. JPEG/PNG con recorte, zoom, compresión cuadrada 256 px hasta 180 KiB; Edge recodifica y reemplaza un único objeto privado, sin reutilizar buckets documentales. Nombre válido del propietario y mensaje de confirmación tras registro corregidos en el candidato; no cambia SELFREG ni originales históricos.
- Cambio de correo preparado con contraseña actual, MFA si corresponde e intención de 20 s; GoTrue conserva fuente de verdad hasta confirmar. PASS local: PostgreSQL con modelos de Auth/Storage, 20 Vitest, dos pruebas JPEG reales, TypeScript/Deno/build y Chromium móvil simulado. Integración GoTrue/Storage/Edge `BLOCKED_ENVIRONMENT`: capturó enlaces sintéticos sin completar su confirmación; siguientes intentos agotaron espacio Docker y faltó imagen Edge exacta. **Mantener VITE_BT_PERSONAL_PROFILE_ENABLED, BT_PERSONAL_PROFILE_ENABLED y email_guard_enabled OFF** según procedimiento mientras no se acredite la cadena; no habilitar cambio de correo hasta verificar doble confirmación y si el rechazo SQL de una solicitud directa impide avisos previos de GoTrue. Reutilizar LAB-B y ejecutor `VERIFICAR_PERFIL_PS51.ps1` (Scope all/auth/storage según dependencia); `ProfileSql` del wrapper consolidado no sustituye esta prueba. Sin correo real.

### BT-AGENDA-02 — Agenda operativa integral

- Rama `feat/bt-agenda-02`, padre oficial `abf37a3f565a98616cbf55c8c6f9ca48ec84cf23`; candidato `b0016a481bdde99f23b44c9b2d3bddba8bd04186`, árbol `2888d692798ebc5a23fba57de6639cb8992c2c75`, delta SHA-256 `ad292ec14c41b118d1b4079a720efe44a72c10f1e60af977f7081ba915c74d71`. [Expediente](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/bc96ccd7fee8e4a133e4d380430172a5456ecf89/BT-AGENDA-02) · [Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/b01140204d823e962c95c1ac34b1e4d46d8b28b9/06-evidencias/BT-AGENDA-02/FICHA.md).
- Preserva Agenda 01 y su SQL byte por byte; migración aditiva `BT_AGENDA_02_DELTA.sql`. Vista mensual, día/semana, próximas citas, filtros estado/cliente/vehículo/patente, ventana máxima 42 días y cursor 50; móvil diario. Reserva preliminar sin OT ni cotización, recepción expresa reutiliza OT compatible o crea por contrato; no elude aprobación vigente. Horarios, duración, mecánico activo/sin asignación, advertencias de coincidencia y cupos PLAN04; citas simultáneas permitidas. Rechaza tiempos locales ambiguos/inexistentes. Historial, versiones y acceso a OT/cotización/expediente autorizado.
- Mecánico solo lectura de sus citas asignadas, proyección servidor sin identidad/contactos del cliente, notas administrativas, cotizaciones, historial ni órdenes. Propietario/admin/recepción conservan contratos. Intenciones idempotentes de confirmación/reagenda/cancelación/recordatorio/aviso interno, sin despachador, Cron ni consumo de correo. PostgreSQL 17 cinco grupos PASS, reaplicación aditiva sintética, Vitest/TypeScript/build privado/guardas y Chromium sintético PASS local. `VERIFICAR_AGENDA02_PS51.ps1` preparado; WebKit físico pendiente.
- Agenda 02 OFF hasta acreditar cobertura del recuperador operativo de citas, comandos, eventos, intenciones y recibos, además de catálogo y permisos efectivos. La restauración sintética no equivale a recuperación de custodia alojada. Reversión cierra gates y conserva historial, conciliando reservas preliminares que Agenda 01 no muestra.

### BT-RELEASE-CONSOLIDATION-01 — candidato maestro congelado

- Rama `feat/bt-release-consolidation-01`; base oficial `abf37a3f565a98616cbf55c8c6f9ca48ec84cf23`, árbol base `6906f8e72613ccbb73a55da9c754fa71f32852cb`. Candidato `a9ae5aecd99c13e5be8e0bc3e48b907522ae6c32`, árbol `9d4c0aac497f89496d20e80d7bbdc9a1df31c66d`, padre `b253f0480e577d4c552404b6627f644dcc5bdd0a`. [Expediente maestro](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/4266aa925bdc0adc64f12fb022d3aaacf5fdb9e6/BT-RELEASE-CONSOLIDATION-01) · [Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/efe02efb9bdef41e16b77cd7d93be195da46d549/06-evidencias/BT-RELEASE-CONSOLIDATION-01/FICHA.md).
- Ocho commits trazables: Piloto `9bb2dc1146a04c8631e27956b7abf333ec4fb795`; ZD `cfdee2c84d053715fdefca1e4a5a184fe810ed9e`; Configuración `6cf4137bafc9c19dfbbac19bb4767aa4f7ef3039`; Cierre `0ff670cc4d827f05fd361c45fafb22d61f0ee5b1`; Cierre integrado `d699c67517c82ba25ad56fb7a5872fce89936658`; Perfil `f2140f1dba93ff3578d9ae70b57b55665bd183aa`; Agenda `b253f0480e577d4c552404b6627f644dcc5bdd0a`; cruce Agenda/Cierre `a9ae5aecd99c13e5be8e0bc3e48b907522ae6c32`. Se recuperó trabajo previo de Codex 02 tras agotamiento de cuota; linaje Configuración/Cierre/Perfil aplicado una sola vez. No reaplicar PERFIL.md sobre candidato final.
- Conflicto textual Agenda/RealAccess resuelto conservando imports lazy, permisos y gates; Vite combina guardas Perfil/Agenda. Conciliación SQL nueva `BT_RELEASE_CONSOLIDATION_01/01_AGENDA_CLOSURE_GUARD.sql`: cierre espera reservas activas sin OT, bloqueo de escritor concurrente sin solicitud parcial, guardas de escritura tardía en cinco relaciones Agenda, historial e intenciones conservados. Restore sintético exacto: rollout 2, appointments 2, commands 6, events 6, communication_intents 5, recibo 1; sin despacho ni débito de correo. Caso correo/cierre previo: envío pendiente/incierto impide cierre, conciliación permite cerrar y un solo consumo. No alterar documentos originales.
- Tres perfiles build (público, privado OFF, combinado ON sintético), TypeScript, guardas bundle y negativas PASS. Chromium N/N-1 en perfil acreditado CP03/CP04: unión de 14 assets (9 previos), promoción/rollback, sesión y borrador intactos, cero recargas automáticas, cero solicitudes externas (proxy detuvo cinco intentos). Perfil ON completo compila, pero el fixture no modela bt_plan04_my_status; no acredita matriz completa de navegador. Agenda cinco grupos SQL, Perfil/Auth 14 pruebas y JPEG dos, contrato Edge Node focalizado PASS local. Edge completo sigue bloqueado; WebKit pendiente.
- Custodia: Codex reporta reconstrucción exacta de originales y ocho objetos, parche agregado/inverso, 60/60 archivos remotos. Dirección Técnica comprobó inventario remoto no truncado de 60 archivos (59 entradas del manifiesto + manifiesto), pines, plan, evidencia SQL/restore y ficha, sin recalcular todos los hashes ni repetir pruebas. Manifiesto SHA-256 `eccbc0e17aef39f27d2d714ede1156ce17090403bfb94d963ba13e8ebdcb08e4`, blob Git `35ebdab362889dfdd5c98ae7a04f7bd51f5b39e3`; `RELEASE_CONSOLIDATION_PS51.ps1` SHA-256 `a0d718c0e63928733aac959f1f7e3d43223e5c5f97df1f3900f5ab1cbbfbfd75`. Parseo y custodia PASS PowerShell Core, no ejecución nativa Windows. [Plan exacto](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/4266aa925bdc0adc64f12fb022d3aaacf5fdb9e6/BT-RELEASE-CONSOLIDATION-01/PLAN.md).
- `INSTALL_READY=false`; `PRODUCTION_READY=false`; `WEBKIT_PHYSICAL=PENDING_PHYSICAL`; `EDGE_RUNTIME_INTEGRADO=BLOCKED_ENVIRONMENT`; `PS51=PREPARED_PS51`. Catálogo alojado, recuperación operativa Agenda y comportamiento real GoTrue pendientes. No confundir desarrollo cerrado con aceptación contractual, despliegue o activación. Coste incremental reportado USD 0. Producción, LAB-C, secretos, cuentas reales, correos reales y Render fuera de intervención; Auto-Deploy OFF se conserva. Main observado intacto en base oficial antes de esta anotación documental; reconciliar nuevo HEAD y árbol mediante BT-GOV-01 sin mutar candidato.

### Continuidad PC custodio — sin nuevos encargos de código

1. Reanudar LAB-C exclusivamente por su procedimiento propio: RemainingDB ACL FIX, después Edge/Storage y verificación aislamiento/hibernación. Fundación 4/4 ya acreditada; no repetir. No intervenir Lab desde el wrapper de consolidación.
2. Recuperar candidato maestro en checkout separado, comprobar manifiesto contra pin, reconstruir los ocho commits DTK-ERR-056 y ejecutar modo Verify del wrapper. WebKit y EdgeLocal solo en entorno local acreditado; reutilizar WebKit 2388, Node 24, LAB-B exacto y Docker por digests. Usar pruebas específicas de Perfil para GoTrue/Storage y confirmaciones. No repetir SQL/Chromium históricos sin delta afectado. `CatalogReadOnly` requiere recibo de autorización específico, TLS verify-full y destino acreditado.
3. Contrastar catálogo, custodia, cortes de recuperación y dependencias de los destinos. Plan SQL: fundaciones vigentes sin reaplicar; Piloto 01/02; Agenda 02; Cierre 01/02/03; enlace Agenda/Cierre; Perfil aditivo. Edge y frontend con gates nuevos OFF; versiones y orden conforme PLAN.md. Mantener capacidad de ventanas independientes, priorizar correcciones del piloto y no forzar activación conjunta.
4. ZD conserva ventana contractual independiente después de LAB-C, SLO y FAIL histórico sin modificar; recibos de drenaje vinculados al padre del candidato autorizado, no trasladarlos automáticamente entre candidato aislado y maestro. Comprobar assets N/N-1 reales y ensayo alojado antes de promoción. Configuración, Cierre, Perfil y Agenda solo tras puertas propias; activación de correo y disposición irreversible siguen cerradas cuando corresponda.
5. Backlog posterior: Security Center/antiabuso, automatización avanzada de privacidad, DevOps/eficiencia, comunicaciones automáticas, Android Premium, Flow y R3. No crear trabajos artificiales. Aplicar BT-GOV-01/02/03, DTK-PROCEDURE-REUSE-01, DTK-EXECUTOR-REUSE-01 y BT-RESOURCE-EFFICIENCY-01. Conservar prioridades y autorizaciones separadas.

## 07/12/2026 — BT-ZERO-DOWNTIME-RESUME-01 · DELTA FINAL — CIERRE DE DESARROLLO AISLADO

**Resolución de Dirección Técnica:** candidato conforme para su alcance local; desarrollo aislado cerrado y candidato congelado. Este corte actualiza exclusivamente Zero Downtime y prevalece sobre sus estados históricos incompatibles. No es aceptación contractual ni autorización de integración, instalación o despliegue.

- Reanudación de ZD-D: conservados PASS históricos A–C en sus respectivos alcances y `FAIL_STOPPED_BASELINE` de D: brecha 1169.890244 ms frente a 1000 ms, sin swap. Reutilizados los cuatro ejecutores del preflight Edge histórico; no repetir diagnósticos ni rebajar SLO.
- Entrega inicial: candidato `ac120cd5317e3d80536d3d522bc21d38170cb553`, árbol `9b08c73a2003a5d26795febdfbf27d487229dc64`, padre `8b480ebb8534d696ce688436c926da19ae2c501a`. Integridad remota 23/23 y reconstrucción exacta reportadas por Codex. Contratos 65/65, build/postbuild y retención de assets/rechazo de colisión 2/2 PASS. Chromium local conservó sesión y borrador sintéticos. Dos entradas Multipunto devolvieron 503/no-store con gate cerrado en Edge Runtime aislado sin red; solo acredita cierre, no emisión alojada.
- DELTA FINAL: rama técnica `feat/bt-zero-downtime-resume-01`; candidato congelado `bd7df3bc8ccc83ad65d1242a20ed6d5e1b487391`, árbol `c51162e95c201c886caa98378161135a8c50ce39`, padre directo `39fe33ecaf0d29806206eccb3844f88966376b5c`, árbol del padre `0ce7607329378ea2a0c3dec7e0f464d5313aeef8`. Manifiesto SHA-256 `98ebbc8ffb01df442f76b6cbf5bce719d35372d26eaadb7e0cbda3814414d841`. Reconstrucción desde ambos árboles e integridad 26/26 reportadas por Codex; expediente inicial intacto. BT-GOV-01: reconciliación original incorporó solo ESTADO_PROYECTO.md. Main avanzó posteriormente a `29d3d2068ef12418ffadc446bcd4f58a65390080` por la anotación del piloto (único archivo modificado: ESTADO_PROYECTO.md); esta anotación ZD también es documental. Antes de la ventana fijar nuevo HEAD y árbol, conservar candidato inmutable y reconciliar únicamente el delta, sin repetir pruebas por diferencias puramente documentales.
- release-zd.ps1: base autorizada parametrizada y vinculada al recibo, commit, árbol, padre y checkout limpio. Drain 18/18 PASS focalizado en PowerShell Core: dos observaciones frescas de la misma generación de cierre, separación mínima según vigencia acreditada, cero leases activos y operaciones sin conciliar. El verificador no cierra gates ni ejecuta cambios alojados. Deploy/Rollback verifican recibos, no ejecutan promoción.
- PWA: Service Worker sin activación inmediata ni toma forzada de control; unión de assets N/N-1 para promoción y reversión. Dos builds reales y postbuild PASS; nueve assets de aplicación idénticos por SHA-256, cambio servido concentrado en SW. Chromium 156 / Playwright 1.65.1 PASS en loopback con fixture HTTP sintético: actualización y rollback con navegación explícita en la misma pestaña, una autenticación, sesión y borrador CP04 conservados, cero recargas automáticas y escrituras de negocio. No acredita sesión real alojada ni retención por Render. Reutilizadas las 65 pruebas anteriores sin repetirlas.
- Incidencias documentadas en Toolkit: selección prematura de salida pública durante compilación privada, corregida esperando ambos postbuilds y usando directorios nuevos; Edge Runtime requirió staging de index.ts; Chromium alternativo local. WebKit 2388 ausente en Cloud (`BLOCKED_ENVIRONMENT`); DTK-ERR-102 reutilizado en ejecutor WebKit Windows PS5.1, análisis sintáctico PASS y ejecución física pendiente. Comprobar aislamiento efectivo del fixture y ausencia de tráfico productivo antes de ejecutarlo. No sustituir WebKit por Chromium ni declarar PASS Windows sin ejecución.
- Dirección Técnica contrastó por lectura GitHub pines, árbol remoto no truncado, 23 y 26 archivos publicados, código focalizado y registros; no recalculó independientemente todos los SHA-256 ni reejecutó pruebas. SQL, API, Edge y APK conservan contratos del padre; compatibilidad alojada cruzada, correo/SELFREG sintéticos, originales y conciliación pendientes según alcance de Lab.
- SLO contractual intacto: baseline y swap 900000 ms cada uno, mínimo 500 elegibles por fase, concurrencia 5, disponibilidad 99.9 %, brecha máxima 1000 ms, p95 lectura 750 ms, guardado 1500 ms y emisión 12000 ms, relación máxima 1.5 respecto a baseline, exceso sostenido 60000 ms. Baseline PASS antes de swap. Preflight breve separado: hasta 43 sondas, 20 llamadas de emisión, 2 negativos, 5 lecturas opcionales; máximo 65 obligatorias / 70 totales, USD 0 incremental sujeto a cupo acreditado. Ante acuse incierto, conciliar sin repetir escrituras.
- **Siguiente paso exacto:** finalizar LAB-C en PC custodio bajo sus propias autorizaciones; después autorizar ventana ZD, fijar HEAD/árbol y candidato, inventario alojado de solo lectura, pines y cupos; ejecutar WebKit Windows PS5.1 y acreditar que Render Lab sirve el artefacto exacto con ambos conjuntos de assets en promoción/reversión; preflight breve y conciliación; solo con PASS y autorización posterior, ensayo contractual ZD-D. Preparar promoción productiva separada tras aceptación. Mantener Lab privado, datos sintéticos, correo real y SELFREG público de Lab cerrados, Auto-Deploy OFF, BT-GOV-01/02/03, DTK-PROCEDURE-REUSE-01, DTK-EXECUTOR-REUSE-01 y BT-RESOURCE-EFFICIENCY-01.
- Codex 01: sin nuevos encargos ZD mientras no exista riesgo concreto o ventana disponible. Codex 02 / BT-PILOT-OPERATIONAL-FIX-01-FINAL y LAB-C conservan sus estados, prioridades y candidatos independientes. No ampliar alcance ni reabrir auditorías generales. `INSTALL_READY=false`; `PRODUCTION_READY=false`. Sin cambios a producción ni infraestructura por este cierre documental.

[Entrega inicial privada](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/b45c9cf02322cfccb4901ed4254e48b5a4169c8b/BT-ZERO-DOWNTIME-RESUME-01) · [DELTA FINAL privado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/1fcacd8ff6ecf840aa74edfd5363e5343a46ef6c/BT-ZERO-DOWNTIME-RESUME-01/DELTA-FINAL) · [Checkpoint de Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/435c2d451afb20cf08e0a94ccca191547bc34e28/06-evidencias/BT-ZERO-DOWNTIME-RESUME-01/CHECKPOINT.md).

## 07/12/2026 — BT-PILOT-OPERATIONAL-FIX-01-FINAL / BT-PILOT-OPERATIONAL-PREFLIGHT-02 — cierre offline y preflight productivo focalizado

**Corte de Dirección Técnica exclusiva del piloto BIOMOTORS.** Prevalece únicamente sobre los estados anteriores del encargo operativo del piloto. Fase 2 vigente; candidato congelado, no integrado ni instalado. LAB-C y Zero Downtime conservan sus expedientes, prioridades y responsables independientes. Dirección General mantiene la autorización de promoción. No se declara aceptación integral de Ignacio ni prueba física iPhone.

### Alcance funcional conciliado con Dirección General

- A: confirmación temprana del buzón desde SELFREG y alta manual. La revisión y aceptación administrativa no acreditan titularidad; solo el cliente confirma mediante token. Conservar verificación válida para dirección intacta, invalidarla ante edición real. Reutilizar correo, autorización, caducidad e idempotencia existentes.
- B: Dirección General rectifica expresamente la interpretación de «selector»: conservar **las tres acciones individuales existentes** de envío de cotización, informe de ejecución y constancia de entrega. No se solicita selector múltiple, envío conjunto ni ampliación del catálogo documental en este encargo. Eliminar la verificación tardía redundante para el buzón ya acreditado.
- C: nuevas emisiones de Multipunto borrador y definitivo de exactamente 1 A4, con 34 componentes, diseño principal, branding, marca de agua del borrador, detalle técnico en expediente y originales históricos intactos. Reutilizada política MP-V2-6-COMPACT del expediente histórico aprobado; no instalar aquel candidato antiguo directamente.

### Entrega privada y evidencia

- Base oficial contrastada: `39fe33ecaf0d29806206eccb3844f88966376b5c`, árbol `0ce7607329378ea2a0c3dec7e0f464d5313aeef8`. Primera entrega `bc0b7dfea7a3ba135a5f37d84f1ea47f8b704fff`, árbol `390c90ea82331303e6934fd1e018af4a292ea1c0`. [Expediente inicial](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/e87cc8db01b30922f1cc1c7b2d7c221c41c1ce20/BT-PILOT-OPERATIONAL-FIX-01).
- Candidato FINAL `dc56dbdcae1ca2507a5253d7f2ce50ffea2215da`, árbol `c81446f635e548a3bc3019dc8f97c1c231f59a55`; 18 archivos de delta integral, 44 archivos de expediente (43 entradas del manifiesto más manifiesto). Codex 02 reporta integridad remota y reconstrucción/inversos PASS; DT leyó fuentes, recibos y pines, sin recalcular todos los SHA ni reejecutar pruebas. [Expediente FINAL inmutable](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/17fbb957cdd4f08a69ab09ef79e65903eab3598f/BT-PILOT-OPERATIONAL-FIX-01-FINAL).
- Correo: si la edición se confirma antes de la barrera, el intento anterior se bloquea sin consumo y el trabajo sin barrera puede continuar después de verificar la nueva dirección, invalidando el lease previo y conservando identidad idempotente y huellas. Si gana la barrera, sobre/destino/débito quedan fijados. Acuse incierto permanece en conciliación sin reenvío automático. Concurrencia en PG17 y transporte simulado PASS según recibos.
- Evidencia reutilizada: 7 casos PostgreSQL de correo, 16 Node, 10 Multipunto, 2 Chromium iniciales, build y paquete Edge PASS reportados. Restauración sintética de 4 tablas nuevas de correo (ACL/FORCE RLS y evidencia alterada negativas); recuperación Multipunto de 19 tablas, compatibilidad formatos 12/17/18, Storage sintético y hashes históricos, ZIP3/ZIP4; Chromium archivo restaurado 5/5. No equivale a recuperación física de producción. Los dos PDF conservan blobs de la primera entrega; 1 A4 acreditada por pruebas, sin nueva aceptación visual explícita de estas muestras.
- WebKit nativo 2388 / Playwright 1.65.1: archivo 5/5, correo 2/2; [run 47816465147, job 146619787904](https://github.com/Danielsanchezdesarrolador/bytetorque-review/actions/runs/47816465147/job/146619787904). DT verificó pasos de reconstrucción, instalación nativa y prueba funcional SUCCESS; job global FAILURE por subida de artefactos (cuota), recibos recuperados con SHA por Codex; capturas no recuperadas. Delta posterior exclusivamente guarda SQL de recuperación para catálogo anterior, validada en PG según expediente. No repetir pruebas de navegador válidas por cuota de artefactos.

### Preflight productivo autorizado y ejecutado (solo lectura)

- Destino producción verificado ACTIVE_HEALTHY, PostgreSQL 17.11. Render LIVE `fe37a734ed5001faafbb07ba3ad215209dbd0bf6` / `dep-dcat2g8u01pc73ec04h0`, reversión anterior `dep-dcaorfojo6nc73c5c7jg`; Auto-Deploy OFF. HEAD documental no equivale a pin LIVE. Consultas SQL de catálogo y agregados con transacción READ ONLY acreditada; no datos personales ni secretos leídos como resultados.
- Dependencias Email/SELFREG/CP03/Multipunto presentes. Correo 8/8 tablas privadas RLS+FORCE; Multipunto 11/11; SELFREG 14/14 RLS (FORCE histórico parcial); sin privilegios directos SELECT/INSERT/UPDATE/DELETE de anon/authenticated/service_role en dichas tablas; 4/4 buckets privados. 13 cuerpos SQL de correo cotejados exactamente contra fuentes oficiales (04_PORTS, 05_APPROVED_EVIDENCE, 06_AUTOMATED_EVIDENCE y 03_PROOF_AND_EVENTS); funciones de captura Multipunto 2/2 MD5 coincidentes con guardas del instalador compacto: `923667650a798e0de00e031d71efe0d0`, `e10df49c7b152009dd8ab03fa21f559b`. Corporate5 SHA-256 `3767de67cdd81936e7212865b84b7665933399a5975902ce3921cadbf211ceb5` coincide. Las cuatro tablas nuevas de contacto, política6, compact_rollout y bt_mp_record aún no instalados. Controles Corporate/Branding y Multipunto existentes habilitados; preservar sus guardas.
- Edge: 13 funciones ACTIVE. Referencias relevantes: confirm v23 JWT OFF, dispatch v23 JWT ON, worker v26 JWT ON, SELFREG submit v28 JWT OFF, Multipunto v43 JWT ON, Final Archive v60 JWT ON, CP05 v62 JWT ON, Branding v33 JWT ON. Cotejo focalizado: entradas confirm/dispatch y módulos automated/archive (sdk-ports en dispatch) exactos con base; worker entrada/runtime exactos. runtime.mjs en confirm/dispatch anterior (diferencia de diagnóstico Resend, no sustituir silenciosamente autenticación ni diagnóstico vigentes). Paquetes efectivos completos y artefactos de reversión aún por conciliar. No se han leído valores de secretos ni acreditado todos los flags Edge.
- Observaciones 12:17:12Z y 12:18:45Z (09:17 y 09:18 Chile): cero envíos pendientes/inciertos, desafíos abiertos, leases Multipunto activos y reservas comerciales abiertas; SELFREG outbox sin pendientes. Se observaron 1 correo sent, 1 desafío authorized expirado, 1 intake accepted, 5 DRAFT_CONFIRMED y 4 ISSUED Multipunto, sin leases. Cron correo y contratos activos; son observaciones, no barrera ni drenaje efectivo. Una consulta inicial usó state en inbox en lugar de status, error 42703; corregida usando catálogo sin efectos de escritura. Cotejo masivo Edge excedió límite de llamadas y se sustituyó por contraste focalizado; no afirmar cotejo completo.
- Dictamen: `OFFLINE_TECHNICAL_CLOSE=PASS`, `REMOTE_CATALOG_PREFLIGHT=PASS_SCOPED`, `MULTIPUNTO_BASE_MATCH=PASS`, `EMAIL_SQL_SOURCE_MATCH=PASS`, `QUEUE_OBSERVATIONS=PASS`, `PHYSICAL_CUSTODY=PENDING`, `COEXISTENCE_AND_DRAIN=PENDING`, `INSTALL_READY=false`. No declarar aceptación alojada ni activar nuevas cohortes.

### Reanudación desde PC custodio

Conservar candidato y evidencia inmutables; reconciliar solo delta frente a HEAD vigente según BT-GOV-01 (incluida esta anotación documental). Comprobar custodia del último respaldo cifrado acreditado, pines y huellas del ejecutor físico, compatibilidad de los incrementos de recuperación de correo/Multipunto y artefactos exactos de reversión Edge. Reutilizar DTK-PROCEDURE-REUSE-01 y MP-PDF-COMPACT-01; no nuevos respaldos por rutina ni repetición de restauraciones sintéticas. Completar conciliación de paquetes, coexistencia y drenaje efectivo con autorización separada antes de SQL/Edge/frontend y activación por cohorte. Mantener lectores y recuperación compatibles con originales compactos después de cualquier emisión; no rollback destructivo. No abrir nuevo encargo funcional ni ampliar el candidato con UX-011, UX-012 u otros pendientes.

**Esta anotación es exclusivamente documental.** Ninguna autorización de instalación, integración del candidato, migración, despliegue, suspensión, envío real, cambio de secretos, activación o intervención LAB-C/Zero Downtime. Producción se mantuvo operativa durante el preflight. Costo incremental objetivo USD 0; BT-GOV-01/02/03 y BT-RESOURCE-EFFICIENCY-01 vigentes.

## 07/12/2026 — CONTINUIDAD VIGENTE: LAB-C, ZERO DOWNTIME Y PILOTO

**Este corte prevalece sobre los pendientes históricos incompatibles de LAB-C y prioridad postpiloto.** Actualización exclusivamente documental, sin despliegue ni cambios técnicos.

- LAB-A y LAB-B: PASS offline en su alcance; WebKit Windows físico PASS. Catálogo inicial alojado de solo lectura PASS. Fundación SQL 01–04 instalada y confirmada mediante recibo `FOUNDATION_ONLY_POSTCATALOG_PASS`. Evidencias originales y SHA-256 contrastados: 15 tablas propias, RLS 15/15, FORCE RLS 12/15, 21 políticas y 29 funciones catalogadas (27 propias y 2 Auth). Acreditación estructural, no aceptación funcional A/B.
- RemainingDB original detenido por guarda ACL documental. Rollback confirmado por lectura directa: fundación preservada, cero usuarios Auth, buckets, objetos y funciones documentales nuevas en ese corte. Corrección ACL validada en PostgreSQL 17 aislado, 297 funciones cotejadas según evidencia Codex; instalación alojada pendiente. Incidencias y soluciones en Toolkit privado; no repetir fundación, LAB-A/B ni verificaciones válidas.
- Reanudación: `RemainingDB` desde el expediente ACL FIX fijado, solo en PC custodio y con disponibilidad, costo incremental USD 0 y guardas de destino confirmados. En caso de acuse incierto, conciliar catálogo antes de repetir escrituras. Después EdgeAndStorage, configuración Render/Cloudflare, VerifyHosted, aceptación ISO-01–08 y cierre/hibernación BT-GOV-02. No abrir acceso público ni correo real. `LAB_OFFLINE_READY=true`; `LAB_INSTALL_READY=false`, `LAB_INSTALLED=false`, `LAB_HOSTED_VALIDATED=false`, `LAB_ACTIVATION_READY=false`.
- Dirección General informa indisponibilidad temporal del PC custodio. Instalación Lab pausada; desarrollo aislado continúa. Estado activo/hibernado del proveedor no reconsultado. Candidato Lab congelado; no incorporar cambios de otros agentes antes de conciliación BT-GOV-01.
- Codex 01: reanudar preparación de Zero Downtime desde piloto D (A–C PASS histórico, D FAIL_STOPPED_BASELINE). Sin repetir A–C ni instalar cambios alojados. Codex 02: BT-PILOT-OPERATIONAL-FIX-01-FINAL, cierre offline favorable y preflight productivo focalizado PASS_SCOPED; conservar acciones de envío individuales (cotización, informe y constancia), verificación temprana del correo y Multipunto de una página para nuevas emisiones; custodia física, coexistencia y drenaje pendientes. Ver corte específico anterior. Candidatos independientes; no integrar ni desplegar por esta actualización.
- Backlog conservado: mensaje de alta y confirmación de correo, nombre real del propietario, menú de configuración funcional, cierre definitivo de cuenta, navegación R3, Android Premium y Agenda. No ampliar automáticamente el candidato activo. Observaciones del piloto aportadas por DG no equivalen a aceptación integral de Ignacio.
- Chat central: Dirección Técnica General, LAB-C y coordinación de pendientes; chats especializados para Zero Downtime y piloto. Producción estable y Auto-Deploy OFF conforme al último corte acreditado, sin nueva verificación ni despliegue. DTK-PROCEDURE-REUSE-01, BT-GOV-01/02/03 y BT-RESOURCE-EFFICIENCY-01 vigentes. LOG-AUDIT-01 pendiente post-LAB-C; sin auditorías generales redundantes.

[Checkpoint de continuidad privado](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/20790792155c02994ebdcbf8a9d7b5fbbefc5ab8/06-evidencias/BT-STAGING-LAB-01-LAB-C-COMPLETION-01/CHECKPOINT.md) · [Índice de evidencias privado](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/20790792155c02994ebdcbf8a9d7b5fbbefc5ab8/EVIDENCE-INDEX.md).

## 07/12/2026 — BT-STAGING-LAB-01-LAB-C-FINAL-01

Se incorpora la línea base acreditada de Supabase Lab activo y vacío y la capacidad reportada de Render y Cloudflare. Candidato congelado `b927275fd3659e382e1c9b92c72b94f9a71f9089`, árbol `ec8e95d9a355348339a0b98c8a96e8a7b5c44834`. Cuatro lotes de fundación validados localmente. Pendientes de lectura y conciliación del catálogo alojado, instalación y validación alojada. `LAB_OFFLINE_READY=true`, `LAB_INSTALL_READY=false`, `LAB_INSTALLED=false`, `LAB_HOSTED_VALIDATED=false` y `LAB_ACTIVATION_READY=false`.

BT-GOV-01, BT-GOV-02 y BT-GOV-03 quedaron formalizados en las reglas permanentes. El preflight en el PC custodio continúa bajo la autorización de LAB-C. La apertura privada exige autorización separada. [Expediente privado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/ba999ed0c0fcccbcde2153e3930c029e16af3115/BT-STAGING-LAB-01-LAB-C-FINAL-01)

## 07/12/2026 — BT-RESOURCE-EFFICIENCY-01 · Política permanente en BT-DEVOPS-01

Bloque planificado. Registro documental completado y protocolo BT-DEVOPS-01-LOG-AUDIT-01 preparado. Ejecutar la auditoría de solo lectura inmediatamente después del cierre acreditado de LAB-C, sin afectar LAB-C y respetando la prioridad de Zero Downtime. La ejecución técnica de cualquier optimización requiere candidato separado, validación en Lab y autorización expresa de Dirección General.

**Lectura base del panel Supabase Free, 06/12/2026, previa a la reactivación de Lab.** Valores aportados por Dirección General. El exceso de Log Ingestion requiere diagnóstico causal respaldado por evidencia. Periodo exacto, retención y contribución por origen quedan por contrastar.

| Métrica | Uso / cuota reportados |
| --- | --- |
| Log Ingestion | 1.60 / 1 GB |
| Log Query | 16.6 / 100 GB |
| Egress | 0.26 / 5 GB |
| Database | 41 / 500 MB |
| MAU | 12 / 50,000 |
| Storage | 0.00 / 1 GB |

[Expediente privado de preparación](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/1b0050e0aa9791aa045ddbec2a8030e460cfa769/BT-DEVOPS-01-LOG-AUDIT-01)

## 06/12/2026 — BT-STAGING-LAB-01-LAB-B-OFFICIAL-CLOSE-01

Dirección Técnica acredita `LAB_OFFLINE_READY=true` y `LAB_WEBKIT_WIN_PS51_PASS`. Candidato congelado `b927275fd3659e382e1c9b92c72b94f9a71f9089`. `LAB_INSTALL_READY=false` y `LAB_ACTIVATION_READY=false`. LAB-C cuenta con preflight preparado para ByteTorque Lab y requiere autorización específica de Dirección General. [Checkpoint y pines](docs/checkpoints/CHECKPOINT_BT_STAGING_LAB_01_LAB_B_OFFICIAL_CLOSE_20261206.md)

## 06/12/2026 — BT-PILOT-PHASE2-TRANSITION-01 — RESOLUCIÓN VIGENTE DE DIRECCIÓN GENERAL

**FASE 1: DESARROLLO DE LA PRIMERA ENTREGA DEL PILOTO FINALIZADO. FASE 2: EVOLUCIÓN Y CONTINUIDAD OPERATIVA INICIADA.** El fundador da por terminado el desarrollo del piloto y asume personalmente la incorporación de Ignacio/BIOMOTORS. La entrega, aceptación real del cliente y prueba física iPhone siguen como seguimiento operativo; no se declaran realizadas sin evidencia. No bloquear por ellas la preparación del laboratorio. El piloto continúa disponible en producción.

- Versión estable LIVE: `fdd5d7a2fa9b18085b60b10427b7cc327162f736` / Render `dep-dcaorfojo6nc73c5c7jg`; reversión `dep-dcankjivcj2c73aj2g20`. Auto-Deploy OFF. No confundir HEAD documental con pin LIVE. Evidencias y límites: [BT-PILOT-FINAL-CLOSE-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/b7cdc17615cc65a743b9f159e9cacdd74635843f/BT-PILOT-FINAL-CLOSE-01/CHECKPOINT.md).
- Prioridad inmediata: **BT-STAGING-LAB-01 + BT-LAB-SECURITY-01, LAB-A01**. Dirección General confirma envío del encargo a Codex 01: inventario de lectura, arquitectura aislada, costos mínimos, dependencias y plan ejecutable. Preparación autorizada; instalaciones, compras, DNS, recursos, cambios alojados y despliegues no autorizados por este mandato.
- Regla de Fase 2: producción estable para Ignacio mientras se trabaja en candidatos separados; datos sintéticos, cuentas y secretos independientes, impedir acceso/escrituras cruzadas, no usar talleres productivos como laboratorio. No desplegar candidatos directamente a producción. Aceptación en laboratorio y promoción exacta controlada con autorización y preflight/postflight según riesgo. Mantener seguridad, recuperación, RLS, ACL, WAF, idempotencia y originales históricos. Incidencias reales de producción se atienden con procedimiento focalizado sin reabrir Fase 1.
- Orden de roadmap: laboratorio y seguridad → reanudar Zero Downtime → coordinar DevOps, antiabuso y Security Center, automatización de privacidad → Flow y preparación/aceptación comercial → apertura general. APK Android Premium, R3, Agenda y backlog UX conservan alcance diferido; secuencia concreta de mejoras según evidencia y decisiones del fundador. No activar ni contratar automáticamente.
- Mantener Supabase Free, Auto-Deploy OFF, main como rama vigente y Review privado para candidatos; reutilizar DTK y pruebas acreditadas. No repetir auditorías históricas ni reducir controles. La preparación LAB-A01 puede avanzar mientras el fundador realiza la entrega, en sustitución exclusiva del requisito de esperar aceptación del cliente para iniciar ese diagnóstico. Las instalaciones posteriores requieren autorización específica. Esta resolución prevalece sobre los estados históricos incompatibles de prioridad, no altera contratos, estatutos societarios ni situación tributaria.

[Resolución y criterios de transición](docs/checkpoints/CHECKPOINT_BT_PILOT_PHASE2_TRANSITION_20261206.md).

## 06/12/2026 — BT-PILOT-FINAL-CLOSE-01 — corte histórico de aceptación interna

**Estado:** recorrido interno web del propietario y PWA Android aprobado dentro del alcance acreditado; entrega y aceptación real BIOMOTORS pendientes. La prueba física iPhone se difiere, sin impedir la preparación de entrega.

- Producción LIVE: `fdd5d7a2fa9b18085b60b10427b7cc327162f736`, Render `dep-dcaorfojo6nc73c5c7jg`, reversión `dep-dcankjivcj2c73aj2g20`. Auto-Deploy OFF verificado antes del despliegue. Los commits documentales posteriores no son el pin LIVE.
- Registro autónomo, correo confirmado, licencia inicial Básico, asignación Full, creación de taller, datos empresariales, aceptación electrónica y remisión contractual, privacidad, SELFREG móvil por enlace y aceptación de cliente/vehículo, recorrido de atención y cotización acreditados. QR físico no separado. Correo de cotización recibido y evento delivered persistido; envío de informe/constancia diferido por titular.
- PWA Android: 11/11 comprobaciones físicas reportadas, incluyendo invitación y alta autónomas, membresía Full del taller sin cambiar licencia personal gratuita, consulta de OT, inspección cerrada protegida, edición/autoguardado/recuperación de inspección nueva. No equivale a revisión exhaustiva de permisos.
- UX-007 instalado y validado: expediente conserva tres originales sin MP definitivo; con definitivo muestra cuarta pieza de la misma OT. Revisión 2 y digest registrado confirmados por lectura productiva. Titular confirma ZIP con cuatro PDF. No se inspeccionó el ZIP ni se recalculó SHA-256 físico independientemente; laboratorio sí validó integridad. UX-009 LIVE y aceptación visual reportada por titular; prueba física específica UX-009 en PWA no separada. CI final 7/7 workflows, 12/12 jobs; WebKit y Chromium móvil 3/3 según expediente. WebKit no sustituye iPhone físico.
- DTK-ERR-089–092 documentados; reutilizar procedimientos. UX-001/002/003/006/008 y densidad móvil post-piloto salvo impedimento concreto. UX-004/005 integrados y desplegados, sin aceptación visual específica reportada. UX-007/009 cierre funcional en el alcance descrito. APK nativa premium, automatización de privacidad, antiabuso avanzado, ZD y laboratorio mantienen decisiones post-piloto previas.

**Siguiente paso exacto:** preparar guía de incorporación y entregar a Ignacio; cuenta confirmada, Full permanente, datos BIOMOTORS ingresados por su representante, aceptación electrónica, aviso de privacidad, invitaciones y primera atención real. No repetir recorridos internos acreditados. Mantener Supabase Free, Auto-Deploy OFF, restricciones de infraestructura y decisiones del fundador. No declarar aceptación del cliente hasta su comprobación.

[Expediente privado consolidado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/b7cdc17615cc65a743b9f159e9cacdd74635843f/BT-PILOT-FINAL-CLOSE-01/CHECKPOINT.md) · [Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/6a2eeaae497f1ed776944ad9c600961d5d9d3246/06-evidencias/BT-PILOT-FINAL-CLOSE-01/CHECKPOINT.md). Cierre exclusivamente documental; no modifica gates, SQL, Edge, Storage ni Render.

## 05/12/2026 — CIERRE HISTÓRICO BT-PILOT-FINAL-ACCEPTANCE-01

**Decisión de Dirección General:** entregar BIOMOTORS mediante web para Ignacio y PWA instalable para mecánicos Android e iPhone. La APK nativa ya compilada y verificada se conserva como base; su mejora integral queda post-piloto. Esta decisión y este corte prevalecen sobre los estados históricos inferiores incompatibles. No constituye aceptación final del piloto.

- SaaS autónomo integrado en 89649850d1334b7277ddd84cf99c763795242e61; Render LIVE dep-dca8vtbm8hqs73algjhg, Auto-Deploy OFF. Recuperador incremental 50/50 pines, SQL 04–06 y cuatro Edge instaladas. No repetir.
- Contratación general BT-LEGAL-SAAS-1.0.2-20261205 activa con document_email=true, según contraste de la ventana. Correo, webhook y ambos Cron activos; ejecuciones SQL exitosas acreditadas. Entrega de correo real y evento firmado persistido pendientes de recorrido autónomo nuevo.
- SELFREG habilitado, OPTIONS 204 reportado; QA OFF, WAF preservado. QR y registro real pendientes; receipts_enabled=false.
- APK Android producción: código 771295d2fcaaa7603d01e664136509300d856080, EAS cc625039-7c8b-4b74-b539-339913b749be FINISHED, inventario 42/42, firma/identidad/seguridad PASS, SHA-256 D148C18630D727BFA5527A3A92DC0CF2FC34DCBAB415A8B9312240599FBCBDE7. Titular reporta «Todo funciona» y UI básica; no hay recibos individuales de cada prueba funcional. No recompilar para el piloto. Fotografías y asignación individual pendientes.
- **BT-ANDROID-PREMIUM-02 — diferido post-piloto:** mejora visual R2 Premium, UX mecánica, paridad web, fotografía, asignación, offline, rendimiento y notificaciones como alcance propuesto. Conservar firma, código y seguridad existentes. No publicar Play ni OTA sin autorización.
- Incidencias DTK-ERR-080–088 documentadas: Git PS51, raíz EAS, JAVA_HOME, booleanos AAPT2, dependencias Expo, WAF SELFREG, publicación contractual, aislamiento APK QA y error de pegado. Correcciones físicas acreditadas; portar deltas al ejecutor en mantenimiento posterior. Regla permanente DTK-PROCEDURE-REUSE-01.

**Siguiente paso exacto:** abrir bytetorque.cl en incógnito y registrar cuenta nueva bajo control del titular (no Ignacio); confirmar email, crear taller, datos empresa, aceptar contrato, verificar recepción real y evento firmado, enviar documento, probar QR SELFREG, instalar PWA Android/iPhone y entregar a Ignacio. Conceder Full permanente cuando corresponda. No repetir etapas acreditadas ni introducir nuevos bloqueos administrativos. Supabase Free, Auto-Deploy OFF y ZD/laboratorio diferidos.

[Checkpoint e incidencias en Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/1fedfef434aad50f5798cf7f69b98ecacba6ace3/06-evidencias/BT-PILOT-CHECKPOINT-20261205/CHECKPOINT.md). Cierre documental; no se modifican código funcional, infraestructura, gates ni el pin LIVE.

## 1. Propósito y convenciones

Registro centralizado del estado funcional, técnico y operativo de ByteTorque. Mantener continuidad entre agentes, Codex y Dirección General, reutilizando trabajos y evidencias acreditados.

- `[x]` OPERATIVO / ACREDITADO: componente construido, instalado o validado exclusivamente en el alcance descrito.
- `[ ]` PENDIENTE DE INTEGRACIÓN / ACTIVACIÓN: componente del bloque vigente que todavía no tiene evidencia productiva.
- `[ ]` ACEPTACIÓN FINAL: comprobación física o recorrido del cliente necesario para la entrega del piloto.
- DIFERIDO: componente posterior que no condiciona la entrega actual.

Una acreditación en QA no equivale a activación productiva general. No repetir auditorías ni comprobaciones históricas, salvo cambios materiales, regresiones o riesgos técnicos concretos.

# FASE 1 — ENTREGA DEL PILOTO BIOMOTORS

## 2. Infraestructura tecnológica — OPERATIVA / ACREDITADA

- [x] Dominio corporativo bytetorque.cl.
- [x] Administración DNS mediante Cloudflare.
- [x] Certificados HTTPS y comunicaciones cifradas.
- [x] Frontend productivo alojado en Render.
- [x] Base de datos PostgreSQL mediante Supabase.
- [x] Supabase Auth.
- [x] Supabase Edge Functions.
- [x] Supabase Storage privado.
- [x] Infraestructura Cloudflare Workers.
- [x] Protecciones perimetrales y WAF existentes.
- [x] Infraestructura de correo transaccional Resend.
- [x] Dominio de envío de correo verificado.
- [x] Repositorio oficial de código fuente.
- [x] Repositorio privado de revisión y candidatos.
- [x] Development Toolkit para procedimientos, incidencias y soluciones.
- [x] Procedimientos de integración y despliegue controlado.
- [x] Render Auto-Deploy OFF como configuración de gobierno vigente.
- [x] Procedimientos de respaldo cifrado y recuperación acreditados en su alcance.
- [x] Procedimientos de reversión y mantenimiento controlado.
- [x] Entorno local Windows PowerShell 5.1.

Repositorios:

- [Producto](https://github.com/Danielsanchezdesarrolador/biomotors-taller)
- [Revisión privada](https://github.com/Danielsanchezdesarrolador/bytetorque-review)
- [Development Toolkit](https://github.com/Danielsanchezdesarrolador/development-toolkit)

## 3. Identidad, autenticación y seguridad multitenant — OPERATIVAS / ACREDITADAS

- [x] Registro de cuentas personales.
- [x] Autenticación mediante Supabase Auth.
- [x] Verificación de correo electrónico.
- [x] Transporte SMTP Auth mediante Resend.
- [x] Gestión y recuperación de sesiones.
- [x] Autenticación JWT.
- [x] Autenticación reforzada para operaciones privilegiadas.
- [x] Separación de cuentas personales y talleres.
- [x] Arquitectura multitenant.
- [x] Políticas Row Level Security (RLS).
- [x] Validación de pertenencia al taller.
- [x] Separación de permisos y funciones por rol.
- [x] Restricción de acceso a datos de otros talleres.
- [x] Protección de RPC internos.
- [x] Protección de credenciales de infraestructura.
- [x] Eliminación de la fecha de nacimiento como requisito de registro.
- [x] Controles esenciales de seguridad comercial.
- [x] Restricciones para evitar reutilización indebida de licencias.

Roles implementados: Creador, propietario/administrador del taller, mecánico y recepción. La seguridad técnica es transversal a todos los planes.

## 4. Gestión de clientes y vehículos — OPERATIVA / ACREDITADA

- [x] Creación de fichas de clientes.
- [x] Registro de vehículos.
- [x] Asociación entre clientes y vehículos.
- [x] Búsqueda y consulta de registros.
- [x] Edición de información.
- [x] Historial de vehículos.
- [x] Consulta de expedientes asociados.
- [x] Validaciones de pertenencia al taller.
- [x] Aplicación de restricciones según licencia.
- [x] Infraestructura de autorregistro SELFREG instalada en modo cerrado.
- [x] Generación de enlaces y códigos QR SELFREG implementada.
- [x] Recepción y revisión de solicitudes SELFREG implementada.

Alcance: registro directo operativo; SELFREG construido e instalado, con apertura productiva integral pendiente en el bloque vigente.

## 5. Órdenes de trabajo y flujo del taller — OPERATIVOS / ACREDITADOS

- [x] Creación de órdenes de trabajo.
- [x] Identificación del cliente y vehículo.
- [x] Recepción del vehículo.
- [x] Registro de antecedentes del servicio.
- [x] Gestión del estado de la orden.
- [x] Registro de observaciones.
- [x] Seguimiento de las etapas operativas.
- [x] Asociación con inspecciones.
- [x] Asociación con cotizaciones.
- [x] Registro de aprobaciones.
- [x] Registro de ejecución.
- [x] Gestión de entrega.
- [x] Cierre de órdenes.
- [x] Vinculación con expediente digital.

Flujo operativo: cliente y vehículo → recepción → inspección → cotización → aprobación → ejecución → entrega → expediente.

## 6. Inspección multipunto — OPERATIVA / ACREDITADA

Referencia: CP04 / Multipunto V2.

- [x] Inspección de 34 componentes.
- [x] Clasificación del estado de los componentes.
- [x] Registro de observaciones individuales.
- [x] Registro de evidencia fotográfica.
- [x] Autoguardado de información.
- [x] Persistencia y recuperación de borradores.
- [x] Continuidad de inspecciones.
- [x] Generación de informe multipunto.
- [x] Generación de PDF A4.
- [x] Custodia del documento emitido.
- [x] Control de concurrencia.
- [x] Protección de operaciones de cierre.
- [x] Recuperación incremental acreditada de Multipunto V2.
- [x] Controles de aislamiento multitenant.

BT-MP-PDF-COMPACT-01 queda diferido y no condiciona la entrega.

## 7. Cotizaciones y aprobaciones — OPERATIVAS / ACREDITADAS

Referencia: CP05 / BT-FLOW-UX-01.

- [x] Creación de cotizaciones.
- [x] Registro de partidas, repuestos y servicios.
- [x] Cálculo de valores.
- [x] Aplicación de IVA según la cotización.
- [x] Registro de condiciones comerciales.
- [x] Generación de cotizaciones PDF.
- [x] Emisión mediante funciones Edge.
- [x] Registro de versiones.
- [x] Historial de documentos emitidos.
- [x] Conservación de originales.
- [x] Registro de aprobación de cotizaciones.
- [x] Vinculación con órdenes de trabajo.
- [x] Control de emisión según plan.
- [x] Protección contra duplicación de operaciones.
- [x] Integridad documental mediante SHA-256.

Los documentos de gestión no se declaran documentos tributarios electrónicos.

## 8. Informes de ejecución y entrega — OPERATIVOS / ACREDITADOS

Referencia: BT-PDF-UX-01.

- [x] Registro de ejecución de trabajos.
- [x] Registro de actividades realizadas.
- [x] Registro de observaciones finales.
- [x] Generación de informes de ejecución.
- [x] Generación de constancias de entrega.
- [x] Generación de documentos A4.
- [x] Consolidación documental.
- [x] Vinculación de informes con la orden correspondiente.
- [x] Conservación de documentos originales.
- [x] Integración con expediente digital.

## 9. Expediente digital — OPERATIVO / ACREDITADO

Referencia: BT-EXP-01 / Final Archive.

- [x] Expediente asociado a la atención del vehículo.
- [x] Consulta de antecedentes de la orden.
- [x] Consulta de inspecciones.
- [x] Consulta de cotizaciones.
- [x] Consulta de informes de ejecución.
- [x] Consulta de constancias de entrega.
- [x] Archivo de originales emitidos.
- [x] Descarga de documentos originales.
- [x] Verificación de integridad SHA-256.
- [x] Conservación del historial documental.
- [x] Protección contra sustitución de originales.
- [x] Acceso privado según taller y permisos.
- [x] Procedimientos de recuperación documental acreditados.

## 10. Identidad visual R2 Premium — OPERATIVA / ACREDITADA

Referencia: BT-VISUAL-ARCHITECTURE-01.

- [x] Identidad visual R2 Premium.
- [x] Barra lateral azul marino.
- [x] Superficies y tarjetas blancas.
- [x] Fondo gris claro.
- [x] Acentos y botones azules.
- [x] Navegación principal.
- [x] Panel de inicio.
- [x] Módulo Mi taller.
- [x] Pantallas de clientes y vehículos.
- [x] Pantallas de órdenes de trabajo.
- [x] Pantallas de inspección multipunto.
- [x] Pantallas de configuración.
- [x] Presentación de planes comerciales.
- [x] Separación entre arquitectura visual y lógica operativa.
- [x] Aceptación de navegación habitual en producción.

R2 Premium permanece vigente hasta R3 Premium.

## 11. Personalización y PDF Corporate Premium — OPERATIVOS / ACREDITADOS

Referencia: BT-WORKSHOP-BRANDING / Corporate Premium.

- [x] Identidad empresarial individual por taller.
- [x] Configuración de datos comerciales.
- [x] Carga de logotipo.
- [x] Almacenamiento privado del logotipo.
- [x] Personalización de documentos.
- [x] Cabeceras y pies corporativos.
- [x] Identificación del taller emisor.
- [x] Formato profesional A4.
- [x] Personalización de cotizaciones.
- [x] Personalización de informes multipunto.
- [x] Personalización de informes de ejecución.
- [x] Personalización de constancias de entrega.
- [x] Conservación de documentos históricos.
- [x] Integridad de originales emitidos.
- [x] Restricciones y marcas de agua conforme al plan vigente.

## 12. Planes, licencias y gestión comercial — OPERATIVOS / ACREDITADOS

- [x] Plan Básico / Basic.
- [x] Plan Plus.
- [x] Plan Full.
- [x] Gestión de licencias personales.
- [x] Gestión de licencias asociadas a talleres.
- [x] Control de elegibilidad para creación de talleres.
- [x] Asignación de capacidades según plan.
- [x] Límites comerciales por módulo.
- [x] Control de cupos de clientes.
- [x] Control de cupos de mecánicos.
- [x] Control de emisión documental.
- [x] Control de cuotas comerciales.
- [x] Restricciones de reutilización de licencias.
- [x] Asignación de licencias desde el creador.
- [x] Concesión de acceso permanente desde el creador.
- [x] Gestión de vigencia y expiración de licencias.

Las capacidades efectivas proceden del catálogo y controles comerciales instalados. La creación de talleres conserva la elegibilidad vigente (Plus o Full personal activo en la última definición contrastada). La prueba Full de 72 horas es política comercial aprobada, sujeta a configuración efectiva. Full permanente no se asigna automáticamente: Dirección General podrá concedérselo a Ignacio cuando corresponda. Flow permanece postpiloto.

## 13. Panel del creador — OPERATIVO / ACREDITADO

- [x] Acceso privado del creador.
- [x] Autenticación reforzada.
- [x] Consulta de cuentas personales.
- [x] Consulta de talleres.
- [x] Administración de licencias.
- [x] Asignación de planes.
- [x] Concesión de licencias permanentes.
- [x] Gestión comercial centralizada.
- [x] Gestión de privacidad.
- [x] Registro de plantillas de privacidad.
- [x] Gestión de ofertas contractuales individuales.
- [x] Consulta de comprobantes contractuales.
- [x] Supervisión de autorizaciones de talleres.

Publicación contractual global y aprovisionamiento automático pertenecen al bloque vigente. ByteTorque Security Center permanece postpiloto.

## 14. Constitución empresarial — COMPLETADA / ACREDITADA

- [x] Constitución de ByteTorque SpA (02/12/2026).
- [x] Registro societario.
- [x] Identificación de razón social.
- [x] Designación del administrador y representante legal.
- [x] Definición de capital social y estructura accionaria.
- [x] Definición de domicilio social.
- [x] Identidad comercial ByteTorque.
- [x] Dominio corporativo propio.

Gestión tributaria, contractual externa y administrativa corresponde a Dirección General. No se declara finalizado todo trámite tributario o comercial posterior.

## 15. Documentación contractual y privacidad — CONSTRUIDAS / ACREDITADAS

Referencias: BT-CORPORATE-LEGAL-INTEGRAL-01, BT-WORKSHOP-PRIVACY-01 y BT-PILOT-LEGAL-FINAL-01.

- [x] Documentación contractual SaaS.
- [x] Contrato y mandato de tratamiento.
- [x] Anexo de proveedores.
- [x] Términos y condiciones.
- [x] Avisos públicos de privacidad.
- [x] Aviso de privacidad de cuenta.
- [x] Documentación de privacidad por taller.
- [x] Modelo de ficha contractual individual.
- [x] Registro de datos empresariales.
- [x] Plantillas versionadas de privacidad.
- [x] Política antiabuso documentada.
- [x] Política de conservación y eliminación documentada.
- [x] Procedimientos de incidentes documentados.
- [x] Documentación sobre proveedores y transferencias.
- [x] Mecanismo de aceptación electrónica.
- [x] Declaración expresa de facultades del representante.
- [x] Generación de comprobante contractual.
- [x] Conservación de versiones y evidencia de aceptación.
- [x] Descarga del comprobante.
- [x] Integridad contractual mediante SHA-256.

Contratación individual existente acreditada. Publicación global y asignación automática pertenecen al bloque vigente. Aprobación legal y contractual externa corresponde a Dirección General conforme a BT-GOVERNANCE-AUTHORITY-01.

## 16. Transporte de correo contractual — OPERATIVO EN QA / ACREDITADO

- [x] Integración con Resend.
- [x] Dominio de correo verificado.
- [x] Credencial contractual de envío.
- [x] Credencial documental de envío.
- [x] Separación de credenciales por finalidad.
- [x] Corrección de autenticación JWT del worker.
- [x] Autenticación interna mediante clave independiente.
- [x] Corrección de desalineación de credenciales Resend.
- [x] Verificación de formato y coincidencia de credenciales corregidas.
- [x] Generación de comprobante contractual.
- [x] Envío del comprobante mediante Resend.
- [x] Persistencia del identificador del proveedor.
- [x] Recepción efectiva del correo de prueba.
- [x] Protección de originales adjuntos.
- [x] Reserva transaccional del intento.
- [x] Idempotencia contractual.
- [x] Conservación de estados de incertidumbre.
- [x] Diagnóstico seguro del transporte.

Evidencia: BT-QA-20261205-03, solicitud 16, 05/12/2026 20:48 UTC, HTTP 200, estado accepted, provider_id persistido y recepción confirmada por Dirección General. No consta todavía evento de entrega durable. Conservar las dos tentativas históricas uncertain sin reenvío.

Aceptación por Resend no equivale a confirmación automática de entrega.

# 17. BLOQUE VIGENTE — BT-SAAS-AUTONOMOUS-ONBOARDING-01

**Actualización de continuidad (05/12/2026):** Dirección General informa finalización del trabajo de Codex. Se localizó el [expediente privado](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/b09cb7faf3998f51cefc16aba2412a153434f721/BT-SAAS-AUTONOMOUS-ONBOARDING-01).

- [x] Candidato de desarrollo publicado: `38d50b975e16148b2c69bb651cc92830ad24076a`.
- [x] Base exacta del candidato: `06aa453f7988a0f2c67a0964b92f3c42b2bd2712`.
- [x] Validaciones PostgreSQL 17 aisladas, siete pruebas focalizadas Deno, cuatro entrypoints con deno check, builds ON/OFF y comprobación de grafo reportadas por Codex.
- [x] Ejecutor de reconstrucción, manifiesto, delta y procedimiento publicados.
- [ ] Integración y activación productiva de los cuatro frentes.

Estado del expediente: CANDIDATE_ISOLATED; INSTALL_READY=false; ACTIVATION_READY=false; productionActivated=false. El ejecutor publicado reconstruye el candidato exacto y reporta estos estados, no realiza por sí solo toda la instalación productiva. Los tres textos generales se entregaron como borradores con huellas pendientes de publicación por Creador. No se declaran nuevas activaciones.

La actualización documental posterior a la base fijada debe conciliarse al integrar el candidato: conservar sus objetos originales y los cambios técnicos exactos; reconciliar ESTADO_PROYECTO.md sin sustituir evidencia ni hacer force push.

## 17.1. Contratación autónoma multitenant

Estado: candidato construido y validado en laboratorio; integración/activación pendiente.

- [ ] Catálogo contractual global activo.
- [ ] Publicación centralizada de condiciones generales.
- [ ] Incorporación automática de nuevos talleres.
- [ ] Generación automática de ficha contractual individual.
- [ ] Asociación con representante propietario.
- [ ] Aprovisionamiento automático de canales contractuales.
- [ ] Worker contractual multitenant.
- [ ] Eliminación de dependencia productiva de BT_TERMS_WORKSHOP_ID.
- [ ] Actualización automática del estado contractual en frontend.
- [ ] Conservación de contratos y aceptaciones históricas en la transición.

El cliente debe contratar sin que el creador publique manualmente una oferta por taller.

## 17.2. Correo documental automático

Estado: candidato preparado; activación productiva pendiente.

- [ ] Activación productiva del envío documental.
- [ ] Aprovisionamiento automático de controles documentales.
- [ ] Envío autorizado de cotizaciones.
- [ ] Envío autorizado de informes.
- [ ] Envío autorizado de constancias de entrega.
- [ ] Envío de recibos SELFREG cuando corresponda y esté habilitado.
- [ ] Aplicación efectiva de permisos, cuotas y verificación del destinatario.

Reutilizar las funciones, credenciales y mecanismos existentes. El recibo SELFREG conserva su gate independiente.

## 17.3. Webhook y automatización Cron

Estado: candidato preparado; apertura y confirmación productiva pendientes.

- [ ] Apertura del Worker bt-resend-ingress-production.
- [ ] Habilitación del webhook Resend email.delivered.
- [ ] Confirmación automática de entrega contractual.
- [ ] Confirmación automática de entrega documental.
- [ ] Resolución multitenant de eventos en producción.
- [ ] Activación del Cron bt-resend-email-v1.
- [ ] Activación del Cron bt-resend-terms-v1.
- [ ] Operación automática sin intervención rutinaria del creador.

Infraestructura existente: endpoint https://correo-eventos.bytetorque.cl/hooks/resend; evento email.delivered; Cron cada cinco minutos y escalonados; receptor Edge instalado; credenciales bajo custodia; gates de eventos Edge con habilitación reportada. Último contraste: ambos Cron OFF, Worker cerrado y webhook deshabilitado.

No duplicar Workers, webhooks, tareas programadas ni credenciales.

## 17.4. Activación QR SELFREG

Estado: construido e instalado en modo cerrado; candidato autónomo preparado, apertura productiva pendiente.

- [ ] Apertura productiva del autorregistro.
- [ ] Automatización de condiciones de habilitación por taller.
- [ ] Vinculación con perfil empresarial y contrato aceptado.
- [ ] Generación del aviso personalizado vigente.
- [ ] Disponibilidad efectiva del enlace y QR.
- [ ] Acceso desde dispositivos externos.
- [ ] Registro autónomo de clientes y vehículos.
- [ ] Recepción de solicitudes en el taller.
- [ ] Emisión automática de recibos cuando corresponda.

Mantener WAF, límites técnicos, aislamiento, trazabilidad y aceptación expresa del aviso por el cliente final. No repetir la instalación cerrada acreditada. QA pública permanece OFF fuera del alcance de prueba autorizado.

# 18. APLICACIONES MÓVILES — DESARROLLO ACREDITADO Y ACEPTACIÓN FÍSICA FINAL

## 18.1. Android nativo

Referencias: BT-MOBILE-02A / BT-MOBILE-02B.

Desarrollo acreditado en su alcance:

- [x] Arquitectura móvil Android.
- [x] Proyecto Expo configurado.
- [x] Autenticación y recuperación de sesión.
- [x] Navegación según rol.
- [x] Consulta de órdenes y pendientes.
- [x] Consulta de historial de vehículos.
- [x] Inspección de 34 componentes.
- [x] Persistencia de borradores.
- [x] Conservación de observaciones.
- [x] Almacenamiento seguro de sesión mediante SecureStore.
- [x] Reenvío idempotente.
- [x] Acceso a originales PDF.
- [x] Verificación de integridad documental.
- [x] Corrección de dependencia expo-font.
- [x] APK de desarrollo 0.1.0 generado y verificado según evidencia disponible.

Aceptación física final:

- [ ] Instalación en teléfono Android real.
- [ ] Inicio de sesión con cuenta correspondiente.
- [ ] Comprobación del recorrido operativo del mecánico.
- [ ] Aceptación física de la aplicación.

No exigir emuladores ni repetir compilaciones acreditadas si el artefacto continúa siendo compatible.

## 18.2. iPhone — PWA

Desarrollo acreditado:

- [x] Arquitectura web adaptable.
- [x] Base PWA implementada.
- [x] Navegación móvil.
- [x] Acceso web mediante autenticación.
- [x] Comprobaciones WebKit acreditadas dentro de su alcance.

Aceptación física final:

- [ ] Acceso desde Safari en iPhone real.
- [ ] Instalación mediante Añadir a pantalla de inicio.
- [ ] Inicio de sesión.
- [ ] Comprobación del recorrido operativo del mecánico.
- [ ] Aceptación física de la PWA.

No se requiere aplicación nativa iOS para la entrega inicial.

# 19. ACEPTACIÓN INTEGRAL DEL PILOTO BIOMOTORS

Estado: pendiente del recorrido real del cliente. Ignacio todavía debe registrar su propia cuenta y taller; no crearlos en su nombre ni utilizar excepciones específicas para BIOMOTORS.

- [ ] Ignacio ingresa a bytetorque.cl.
- [ ] Crea su cuenta personal.
- [ ] Verifica su correo electrónico.
- [ ] Crea su taller conforme a su elegibilidad comercial.
- [ ] Completa los datos empresariales de BIOMOTORS.
- [ ] Visualiza las condiciones contractuales vigentes.
- [ ] Acepta electrónicamente el contrato.
- [ ] Recibe automáticamente su comprobante.
- [ ] Accede a la plataforma.
- [ ] Recibe Full permanente cuando Dirección General lo determine.
- [ ] Configura su taller y logotipo.
- [ ] Invita a sus mecánicos.
- [ ] Utiliza Android o iPhone PWA según corresponda.
- [ ] Genera su enlace y QR SELFREG.
- [ ] Registra clientes y vehículos.
- [ ] Crea una orden de trabajo.
- [ ] Realiza una inspección multipunto.
- [ ] Genera una cotización.
- [ ] Registra la aprobación.
- [ ] Registra la ejecución.
- [ ] Genera los informes correspondientes.
- [ ] Realiza la entrega del vehículo.
- [ ] Consulta el expediente digital.
- [ ] Envía documentos por correo.
- [ ] Obtiene confirmación automática de entrega.
- [ ] Confirma la aceptación funcional del piloto.

Este recorrido es aceptación final del cliente, no una nueva auditoría independiente de cada módulo acreditado.

# 20. CRITERIOS DE CIERRE DE FASE 1

- [ ] BT-SAAS-AUTONOMOUS-ONBOARDING-01 integrado y activado.
- [ ] Contratación autónoma multitenant operativa.
- [ ] Correo documental automático operativo.
- [ ] Webhook y ambos Cron operativos.
- [ ] QR SELFREG operativo.
- [ ] Android aceptado en dispositivo real.
- [ ] iPhone PWA aceptada en dispositivo real.
- [ ] Recorrido integral BIOMOTORS completado.
- [ ] Aceptación del piloto por Ignacio.

Resultado final esperado: **BYTETORQUE_SAAS_PHASE_1_OPERATIONAL_PASS**. Emitir solo cuando los criterios se cumplan. No condicionar el cierre a proyectos posteriores.

# 21. ROADMAP POSTERIOR AL PILOTO

| Bloque | Proyecto | Estado |
|---|---|---|
| BT-STAGING-LAB-01 | Laboratorio permanente independiente | Fundación 4/4; RemainingDB ACL FIX pendiente de ejecución |
| BT-LAB-SECURITY-01 | Seguridad y aislamiento del laboratorio | LAB-A/B offline PASS; aceptación alojada pendiente |
| BT-ZERO-DOWNTIME-01 | Despliegues con continuidad operativa | DELTA FINAL consolidado; aceptación contractual alojada pendiente; A–C PASS histórico |
| BT-ANTIABUSE-01 | Sistema antiabuso avanzado | Planificado |
| BT-SECURITY-CENTER-01 | ByteTorque Security Center | Planificado |
| BT-DEVOPS-01 | Automatización avanzada | Planificado |
| BT-PAYMENTS-FLOW-01 | Pasarela de pagos Flow | Planificado |
| R3 Premium | Evolución visual | Planificado |
| BT-MP-PDF-COMPACT-01 | Optimización del PDF multipunto | Reutilizado en BT-PILOT-OPERATIONAL-FIX-01-FINAL; PASS offline, preflight focalizado favorable, instalación pendiente |
| BT-SETTINGS-01 | Configuración integral R2 Premium | Candidato consolidado; WebKit físico pendiente |
| BT-ACCOUNT-CLOSURE-01 | Cierre de cuenta, membresía y taller | PASS local integrado por componentes; Edge completo pendiente; sin purgas |
| BT-PERSONAL-PROFILE-01 | Perfil personal integral | Candidato consolidado; GoTrue/Storage/Edge integrado pendiente; correo OFF |
| BT-AGENDA-02 | Agenda operativa integral | PASS local; recuperación operativa y validación física pendientes; despacho OFF |
| BT-RELEASE-CONSOLIDATION-01 | Consolidación de seis capacidades | Ocho commits; desarrollo cerrado; INSTALL_READY=false; PRODUCTION_READY=false |
| Lanzamiento comercial | Apertura comercial general | Planificado |

La automatización ordinaria de alta contractual y SELFREG, originalmente postpiloto en BT-PRIVACY-AUTOMATION-01, se adelanta en el alcance definido por BT-SAAS-AUTONOMOUS-ONBOARDING-01. Las mejoras avanzadas restantes conservan su lugar posterior.

Primer bloque posterior a la entrega: BT-STAGING-LAB-01 y BT-LAB-SECURITY-01. Establecer lab.bytetorque.cl como entorno independiente de desarrollo, pruebas y aceptación funcional/visual/documental sin afectar la versión estable de BIOMOTORS. No convertir el laboratorio en requisito previo del piloto.

# 22. GOBIERNO PERMANENTE

Referencia: BT-GOVERNANCE-AUTHORITY-01, commit `06aa453f7988a0f2c67a0964b92f3c42b2bd2712`.

## 22.1. Frontera de autoridad

La IA mantiene máximo rigor en aislamiento multitenant, RLS, autenticación y autorización, secretos y credenciales, integridad de datos, concurrencia, idempotencia, seguridad de endpoints, firmas de webhooks, límites técnicos y prevención de pérdida de información. Ante riesgo concreto, identificar causa, impacto y solución.

Dirección General decide cumplimiento legal y contractual externo, DPA y condiciones de proveedores, precios, planes, concesión de licencias, beneficios, prioridades, roadmap y estrategia empresarial. No convertir estas decisiones en revisiones administrativas repetitivas.

## 22.2. Reutilización de evidencias

Todo componente marcado `[x]` se considera acreditado en el alcance descrito. No solicitar nuevamente capturas de configuraciones acreditadas, auditorías completas, reconstrucciones innecesarias, pruebas históricas, verificaciones de credenciales corregidas ni procedimientos alternativos cuando existe uno exitoso y compatible.

Comprobar únicamente deltas, regresiones observadas y riesgos técnicos concretos.

## 22.3. Regla de ejecución

Reutilizar cada procedimiento exitoso mientras sea compatible. Resolver directamente incidencias técnicas; no generar etapas artificiales ni ampliar alcance sin necesidad demostrada. No fabricar evidencias, resultados, aceptaciones ni estados operativos. Registrar errores nuevos y soluciones efectivas en Development Toolkit.

# 23. REFERENCIAS DE CONTINUIDAD

- Gobierno: [agent.md](agent.md), [roadmap.md](roadmap.md), ESTADO_PROYECTO.md.
- Base productiva web acreditada: `e214bcf8534a0af8186d4562e6c5945b89b6e88a`.
- [BT-TERMS-WORKER-403-ROOT-CAUSE-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/d7d47e060a1cb76ab32f691c9ba58e19b862f72f/BT-TERMS-WORKER-403-ROOT-CAUSE-01).
- [BT-TERMS-RESEND-TRANSPORT-FIX-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/89b72bdebd1efba59fa3dacf1d16806a97bd5e8c/BT-TERMS-RESEND-TRANSPORT-FIX-01).
- [BT-EMAIL-PRODUCTION-READY-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/b1f014dc81f7eb4ff2decee8f157123493075cfe/BT-EMAIL-PRODUCTION-READY-01).
- [BT-SAAS-AUTONOMOUS-ONBOARDING-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/b09cb7faf3998f51cefc16aba2412a153434f721/BT-SAAS-AUTONOMOUS-ONBOARDING-01): candidato aislado publicado, activación pendiente.
- BT-GOVERNANCE-AUTHORITY-01: `06aa453f7988a0f2c67a0964b92f3c42b2bd2712`.

# 24. ESTADO CONSOLIDADO

El cuadro de Fase 1 conserva su alcance histórico. Para los nuevos candidatos y sus puertas de instalación, prevalece el corte del 07/12/2026 al inicio de este documento.

| Área | Estado |
|---|---|
| Infraestructura y dominio | OPERATIVO / ACREDITADO |
| Autenticación multitenant | OPERATIVO / ACREDITADO |
| Clientes y vehículos (registro directo) | OPERATIVO / ACREDITADO |
| Órdenes de trabajo | OPERATIVO / ACREDITADO |
| Inspección multipunto | OPERATIVO / ACREDITADO |
| Cotizaciones y aprobaciones | OPERATIVO / ACREDITADO |
| Informes y entrega | OPERATIVO / ACREDITADO |
| Expediente digital | OPERATIVO / ACREDITADO |
| Identidad visual R2 | OPERATIVO / ACREDITADO |
| PDF Corporate Premium | OPERATIVO / ACREDITADO |
| Planes y licencias | OPERATIVO / ACREDITADO |
| Panel del creador | OPERATIVO / ACREDITADO |
| Constitución empresarial | COMPLETADA / ACREDITADA |
| Documentación contractual y privacidad | CONSTRUIDA / ACREDITADA |
| Transporte contractual | OPERATIVO EN QA / ACREDITADO |
| Contratación autónoma multitenant | CANDIDATO AISLADO / ACTIVACIÓN PENDIENTE |
| Correo documental automático | CANDIDATO AISLADO / ACTIVACIÓN PENDIENTE |
| Webhook y automatización Cron | CANDIDATO AISLADO / ACTIVACIÓN PENDIENTE |
| Activación QR SELFREG | INSTALADO CERRADO / ACTIVACIÓN PENDIENTE |
| Android | ACEPTACIÓN FÍSICA FINAL |
| iPhone PWA | ACEPTACIÓN FÍSICA FINAL |
| Recorrido integral de Ignacio | ACEPTACIÓN FINAL |

# 25. PRIORIDAD OPERATIVA VIGENTE

Prevalece el corte de cierre de jornada del 07/12/2026: finalizar LAB-C, recuperar y validar el candidato maestro BT-RELEASE-CONSOLIDATION-01, priorizar la instalación autorizada de las correcciones del piloto y continuar las ventanas independientes según evidencia. Mantener aceptación real de Ignacio e iPhone físico pendientes de su alcance propio. No iniciar más desarrollo Codex durante esta jornada. La prioridad histórica de alta autónoma permanece como objetivo funcional, no como orden de reinstalar un candidato anterior.

La plataforma debe recibir clientes autónomamente, sin configuraciones individuales rutinarias del fundador. No iniciar nuevos bloques que desvíen recursos, repetir módulos acreditados ni introducir dependencias administrativas innecesarias. Preservar máximo rigor en seguridad técnica.

**Objetivo inmediato: entregar ByteTorque como SaaS funcional, automatizado y utilizable mediante el recorrido normal del cliente.**

---

**FIN DEL DOCUMENTO — ESTADO_PROYECTO.md**

**ByteTorque SpA · Dirección General**

## BT-ANDROID-PRODUCTION-01

Perfil Android nativo production-apk preparado para ByteTorque con paquete cl.bytetorque.app, HTTPS fijado y SecureStore separado de QA. Se conservan las capacidades CP04 y originales Multipunto autorizados por servidor. Fotografías y asignación específica de órdenes quedan pendientes de sus contratos de backend. Firma, disponibilidad del identificador en custodia y aceptación física de esta APK siguen pendientes. [Compilación y aceptación](apps/android/README.md#bt-android-production-01--bytetorque)
