# BT-ANTIABUSE-01 y BT-SECURITY-CENTER-01 — seguridad focalizada post-piloto

Fecha: 30/11/2026. Estado: PLANIFICADO / POST-PILOTO. Titular aprobó incorporación al roadmap y creación futura de Security Center. No aprobó valores numéricos individuales, textos legales, instalación ni nuevas contrataciones. INVESTIGATION_ONLY=true para la investigación de origen; INSTALL_READY=false.

## Frontera de piloto

Entrega de Ignacio controlada. No bloquear por el sistema antifraude avanzado ni abrir registro comercial masivo. Integrar únicamente controles esenciales en los módulos existentes: autorización real de servidor, sesión/membresía, RLS, ACL, cuotas y conservación de originales; ingreso público de clientes con token, expiración/revocación, límites por enlace/taller y protección perimetral efectiva también para solicitudes directas al proveedor; correo con destinatario vinculado, plantillas, originales, cuota común, reconciliación y corte granular. Privacidad mínima y consumo básico; mantener capacidades no verificadas OFF. Los valores de límites y avisos de SELFREG permanecen sujetos a aprobación concreta. No repetir SEC07 ni interrumpir los candidatos activos.

## AA-01 — contrato comercial e identidad

Conciliar contratos históricos con autoridad instalada; 0/2/4 es el contrato posterior, 4/8 histórico. Básico no concede taller nuevo por sí mismo; preservar históricos. Revisar si roles administrativos permiten eludir cupos sin impedir funciones legítimas ni cobrar por administrador sin autorización. Identidad progresiva: correo confirmado, derecho comercial, verificación proporcional de negocio/representación cuando corresponda. Una prueba Full por entidad elegible, ledger independiente de cuenta, reloj servidor, no reactivar por restauración o nueva cuenta. No bloquear por una sola IP/RUT/dispositivo; permitir sucursales legítimas. Sin cédula completa, biometría, huellas invasivas ni tarjetas de mecánicos por defecto.

## AA-02 — protección económica y de recursos

Autoridad única de admisión en servidor: identidad, ámbito, permiso, plan, cuota, presupuesto técnico, idempotencia y contención. Cuotas comerciales distintas de límites técnicos; Full y licencia permanente de Ignacio incluidos en protección técnica sin alterar su precio. Presupuestos por operación, taller y global: PDF, ZIP, almacenamiento/bytes/egreso, Edge, consultas, correo y reintentos; contabilizar rechazos y evitar que una sola cuenta agote recursos comunes. Generar documentos una vez, reutilizar bytes originales; no duplicar ledger. Propuestas de investigación (no aprobadas): 2 renderizados simultáneos por taller, 1 ZIP pesado, alertas 50/80/95%; medir capacidad y uso real antes de fijar valores. Circuit breakers granulares, reversibles, preservar acceso legítimo e históricos. No incorporar proxy permanente, SIEM, Redis ni IA antifraude por defecto.

## AA-03 — perímetro y correo

Cloudflare no cubre automáticamente dominio del proveedor; CORS, Origin y clave pública no autentican. Evaluar CAPTCHA/Turnstile server-side, admisión temprana y rutas alternativas; no permitir bloqueo global por un enlace agotado. Evaluar enlaces individuales (1 uso) y recepción (hasta 20), configuración dentro de máximos servidor; intentos, admisiones e incorporaciones separados. Correo: proteger reputación compartida, límites por taller/destino/global, Auth separado de presupuesto comercial, sin marketing masivo, supresión de rebotes/quejas, reconciliar resultado incierto. Techo de 500/h de preparación Full no es política final ni suficiente por sí solo.

## AA-04 — eventos, respuesta y privacidad

Eventos sanitizados por actor/taller/capacidad/decisión/motivo/unidades/versión/estado de revisión; no tokens, contenido de formulario ni PDFs. Diferenciar error interno de abuso. MFA/AAL2 y mínimo privilegio para Creador/soporte, cambios auditados con motivo; revocación y reautorización sensible. Observación → advertencia → verificación → restricción puntual → revisión humana → suspensión temporal → terminación justificada con apelación; contención inmediata de incidentes activos, no sanción irreversible por señal probabilística. Retención proporcional, derechos, contratos, encargados/subencargados, transferencias, incidentes; ratificación jurídica antes de apertura. Reconciliar trial, pagos, permisos revocados y correo incierto al recuperar. No prometer revocación de copias descargadas.

## BT-SECURITY-CENTER-01 — módulo privado del Creador

Identidad R2 Premium; panel exclusivo del Creador, MFA/AAL2 para operaciones sensibles, RLS/ACL y autorización en servidor, ningún acceso transversal informal a contenidos de clientes. Fases:
- SC-A: inventario de métricas reales, definición de unidades y frescura, consumo global y por taller (Storage, egreso, Edge, correo, PDF/ZIP), capacidad y costes estimados distinguidos de factura. Indicadores de alerta y proyección; sin datos inventados en producción.
- SC-B: bandeja de eventos sanitizados, incidentes, actividad de riesgo, altas/promociones repetidas, licencias/cupos, correo y anomalías; filtros y paginación. Señales no son culpabilidad. Separar incidentes de errores y rechazos ordinarios.
- SC-C: acciones reversibles por capacidad/taller, advertencia/revisión, suspensión de prestaciones y revocación cuando autorizada; confirmación humana, motivo, actor, alcance, fecha, caducidad/revisión y recibo auditable. Nunca destruir datos históricos por defecto. Lectura legítima preservada salvo necesidad de seguridad.
- SC-D: pruebas sintéticas en laboratorio después de su aceptación; roles y acceso cruzado, métricas y reconciliación, límites y circuit breakers, falsa alarma, apelación, revocación, reactivación, recuperación y auditoría. Aceptación visual/funcional del titular antes de promoción con procedimiento vigente.

No inventar consumo ni exigir acceso a secretos de proveedores desde frontend; si no existe dato real, mostrar no disponible. Alertas y umbrales configurables solo tras evaluación. No autorizar escrituras alojadas con esta planificación.

## Coordinación comercial

BT-PAYMENTS-FLOW-01: validar callback con consulta autenticada a Flow, comercio/orden/taller/importe/moneda, idempotencia, cancelación, cobro tras trial y eventos tardíos; contracargo no borra historial. Puerta de comercialización: contratos y privacidad aprobados, autoridad de licencias y protección económica, controles efectivos, QA y aceptación. Coordinar DevOps/Zero Downtime sin modificar contratos de pruebas ni repetir diagnósticos. R3/Agenda conservan planificación.

Fuentes internas: BT-ANTIABUSE-RESEARCH-01, aportado por el titular el 30/11/2026; síntesis privada en Development Toolkit. Contrato oficial [BT-COMMERCIAL-PLANS-01](../../BT_COMMERCIAL_PLANS_01.md) y [prioridad piloto](../../checkpoints/CHECKPOINT_BT_PILOT_PRIORITY_20261130.md). No se verificaron en este trabajo precios, normas, facturación ni configuración alojada. No hay evidencia de abuso actual. Todos los umbrales y textos legales son candidatos salvo aprobación específica.
