# Estado del proyecto — ByteTorque / piloto BIOMOTORS

Corte: 2026-12-05. Apertura completa solicitada por Dirección; la aprobación normativa se informa asumida externamente por el solicitante. Registro técnico, no certificación jurídica.

| Capacidad | Estado observado |
|---|---|
| Envío contractual | OPERATIVO en prueba QA: HTTP 200, accepted, provider_id persistido; recepción confirmada por el titular. |
| Envío automático programado | PENDIENTE DE ACTIVACIÓN: ambos Cron existentes OFF al último contraste. |
| Correo documental | Instalado y clave corregida; envío extremo a extremo pendiente. |
| Receptor de entrega | Edge instalado; actualización de flags reportada exitosa. Worker Cloudflare cerrado y webhook pendiente de habilitación y reentrega firmada. |
| BIOMOTORS real | Pendiente de vincular inequívocamente taller y propietario; no se encontró membresía activa para el correo comunicado de Ignacio. |

Prueba contractual: BT-QA-20261205-03, solicitud 16, 20:48 UTC, estado accepted. Las dos tentativas históricas uncertain se conservan sin reenvío. No se registra aún evento de entrega durable para la tercera.

Siguiente configuración: abrir receptor existente en modo de validación, habilitar webhook email.delivered, reentregar el evento del envío existente y confirmar su proyección. Activar canal documental y Cron sobre el taller identificado; transición a destinatarios reales solo para el piloto autorizado, con controles de taller y vinculación contractual correctos. SELFREG y Auto-Deploy permanecen fuera de esta apertura.

No se declara operativo un flujo automático hasta comprobar su activación y resultado. No se incluyen secretos ni datos personales en este registro.
