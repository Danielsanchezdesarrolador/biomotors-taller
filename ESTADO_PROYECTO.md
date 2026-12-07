# ESTADO_PROYECTO.md — BYTETORQUE SpA

**Fecha de actualización:** 07/12/2026<br>
**Proyecto:** ByteTorque — SaaS de gestión integral de talleres automotrices  
**Dominio oficial:** https://bytetorque.cl  
**Fase vigente:** Fase 2 — Evolución y continuidad operativa (Fase 1: desarrollo de primera entrega cerrado)  
**Responsable:** Dirección General de ByteTorque SpA  
**Bloque vigente:** LAB-C fundación 4/4 instalada; ACL FIX local acreditado, RemainingDB pausado por PC custodio. Zero Downtime RESUME-01 DELTA FINAL cerrado en desarrollo aislado, aceptación alojada pendiente; piloto OPERATIONAL-FIX-01-FINAL con cierre offline y preflight de lectura favorable, custodia e instalación pendientes.
**Gobierno vigente:** BT-GOVERNANCE-AUTHORITY-01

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
| BT-ZERO-DOWNTIME-01 | Despliegues con continuidad operativa | Preparación reanudada desde D; A–C PASS histórico |
| BT-ANTIABUSE-01 | Sistema antiabuso avanzado | Planificado |
| BT-SECURITY-CENTER-01 | ByteTorque Security Center | Planificado |
| BT-DEVOPS-01 | Automatización avanzada | Planificado |
| BT-PAYMENTS-FLOW-01 | Pasarela de pagos Flow | Planificado |
| R3 Premium | Evolución visual | Planificado |
| BT-MP-PDF-COMPACT-01 | Optimización del PDF multipunto | Reutilizado en BT-PILOT-OPERATIONAL-FIX-01-FINAL; PASS offline, preflight focalizado favorable, instalación pendiente |
| Agenda avanzada | Evolución de agenda | Diferido |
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

Integrar el candidato BT-SAAS-AUTONOMOUS-ONBOARDING-01, ejecutar la apertura correspondiente y finalizar la aceptación física Android, iPhone PWA y el recorrido integral de BIOMOTORS.

La plataforma debe recibir clientes autónomamente, sin configuraciones individuales rutinarias del fundador. No iniciar nuevos bloques que desvíen recursos, repetir módulos acreditados ni introducir dependencias administrativas innecesarias. Preservar máximo rigor en seguridad técnica.

**Objetivo inmediato: entregar ByteTorque como SaaS funcional, automatizado y utilizable mediante el recorrido normal del cliente.**

---

**FIN DEL DOCUMENTO — ESTADO_PROYECTO.md**

**ByteTorque SpA · Dirección General**

## BT-ANDROID-PRODUCTION-01

Perfil Android nativo production-apk preparado para ByteTorque con paquete cl.bytetorque.app, HTTPS fijado y SecureStore separado de QA. Se conservan las capacidades CP04 y originales Multipunto autorizados por servidor. Fotografías y asignación específica de órdenes quedan pendientes de sus contratos de backend. Firma, disponibilidad del identificador en custodia y aceptación física de esta APK siguen pendientes. [Compilación y aceptación](apps/android/README.md#bt-android-production-01--bytetorque)
