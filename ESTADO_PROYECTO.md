# Estado del proyecto — ByteTorque / piloto BIOMOTORS

Corte: 2026-12-05. Apertura completa solicitada por Dirección; la aprobación normativa se informa asumida externamente por el solicitante. Registro técnico, no certificación jurídica.

| Capacidad | Estado observado |
|---|---|
| Envío contractual | OPERATIVO en prueba QA: HTTP 200, accepted, provider_id persistido; recepción confirmada por el titular. |
| Envío automático programado | PENDIENTE DE ACTIVACIÓN: ambos Cron existentes OFF al último contraste. |
| Correo documental | Instalado y clave corregida; envío extremo a extremo pendiente. |
| Receptor de entrega | Edge instalado; actualización de flags reportada exitosa. Worker Cloudflare cerrado y webhook pendiente de habilitación y reentrega firmada. |
| BIOMOTORS real | Alta autónoma pendiente por el propio cliente; no crear cuenta ni taller en su nombre. |

Prueba contractual: BT-QA-20261205-03, solicitud 16, 20:48 UTC, estado accepted. Las dos tentativas históricas uncertain se conservan sin reenvío. No se registra aún evento de entrega durable para la tercera.

Siguiente configuración: abrir receptor existente en modo de validación, habilitar webhook email.delivered, reentregar el evento del envío existente y confirmar su proyección. Activar canal documental y Cron con aprovisionamiento normal por taller y guardas de autorización; no fijar el UUID de BIOMOTORS ni depender de su existencia previa. SELFREG y Auto-Deploy permanecen fuera de esta apertura.

No se declara operativo un flujo automático hasta comprobar su activación y resultado. No se incluyen secretos ni datos personales en este registro.

## Directriz de producto — alta autónoma SaaS (2026-12-05)

El titular exige que Ignacio llegue como cliente nuevo: registro y verificación de correo, creación propia del taller, datos empresariales, aceptación electrónica de condiciones, comprobante automático, acceso según plan vigente y eventual concesión Full por el Creador, invitaciones a mecánicos, QR/enlace SELFREG y operación documental. Sin altas manuales ni intervención del Creador por cada cliente, salvo decisiones comerciales voluntarias. QR y envío deben estar disponibles conforme a las guardas de titular, plan y privacidad existentes. No activar recibos SELFREG hasta habilitar y verificar su flujo.

Bloqueos técnicos observados: CreatorTerms exige publicar por taller la versión y representante; WorkshopTerms sin oferta no muestra condiciones aceptables; el worker contractual alojado fija BT_TERMS_WORKSHOP_ID y BT_TERMS_DISPATCH_CHANNEL de QA. Se requiere aprovisionamiento automático y despacho multitenant autorizado, sin eliminar aislamiento, versiones ni evidencia. No se acredita hoy que cambiar flags o Cron permita el recorrido autónomo completo. Priorizar delta focalizado y prueba de alta normal en QA, conservando las tentativas históricas. 

## Gobierno vigente — BT-GOVERNANCE-AUTHORITY-01 (05/12/2026)

Dirección General establece como regla permanente la [Frontera de Autoridad](agent.md#frontera-de-autoridad-seguridad-técnica-vs-decisiones-de-fundador), incorporada también al [roadmap](roadmap.md#05122026--bt-governance-authority-01--regla-permanente-vigente). La IA preserva máxima exigencia en seguridad técnica; el fundador decide asuntos legales, contratos externos, reglas comerciales y prioridades. Reutilizar las verificaciones existentes dentro de su alcance, sin auditorías repetitivas; comprobar únicamente deltas, regresiones o riesgos técnicos concretos. Esta anotación no modifica los estados observados ni acredita nuevas activaciones.

## BT-SAAS-AUTONOMOUS-ONBOARDING-01 — candidato aislado

El candidato concilia los deltas privados de egreso e ingreso Resend sobre el HEAD oficial c00dd282909385f084c3053e557ad4196572ae1f. Incorpora publicación central de condiciones por Creador con MFA AAL2, alta automática vinculada a la creación normal del taller, oferta por perfil y plan, despacho contractual multitenant, conciliación de eventos del canal histórico y aviso SELFREG generado desde una plantilla autorizada tras confirmación del propietario y entrega contractual. El correo documental se provisiona para talleres elegibles solo con autorización central expresa, conservando sus pruebas de destinatario. El candidato conserva los intentos históricos.

La aprobación exacta de los textos generales, el contraste con las fuentes alojadas, la validación de recuperación física incremental y las comprobaciones de extremo a extremo productivas quedan pendientes. No se aplicaron cambios de producción ni se abrió el receptor, los Cron, correo real o QR público en este trabajo. No se declara Fase 1 operativa. Laboratorio independiente postpiloto y mejoras aprobadas conservan su orden.
