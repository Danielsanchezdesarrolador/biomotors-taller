# BT-PILOT-UX-BACKLOG-01 — Registro centralizado de mejoras del piloto

Inicio: 06/12/2026. Estado: abierto. Fuente: recorrido productivo supervisado por Dirección General. No incluye datos personales, credenciales ni capturas sin sanitizar.

Regla: registrar hallazgos al detectarlos con identificador, evidencia, comportamiento esperado, prioridad y criterio de aceptación. Diferir mejoras no bloqueantes hasta después de la entrega BIOMOTORS; resolver antes de entregar únicamente riesgos técnicos concretos o bloqueos funcionales. No confundir una propuesta UX con implementación o PASS.

| ID | Hallazgo | Prioridad | Estado |
| --- | --- | --- | --- |
| UX-001 | Confirmación de alta de cuenta poco explícita | Post-piloto | Candidato privado · aceptación visual pendiente |
| UX-002 | Cabecera del propietario y mecánico muestra alias de correo en vez de nombre completo | Post-piloto | Candidato privado · aceptación visual pendiente |
| UX-003 | Formulario de publicación contractual confuso | Post-piloto | Candidato privado · aceptación visual pendiente |
| UX-004 | Validación visual de datos empresariales | Antes de entrega (decisión titular 06/12) | Integrado y desplegado; aceptación visual específica pendiente |
| UX-005 | Confirmación explícita de guardado comercial | Antes de entrega (decisión titular 06/12) | Integrado y desplegado; aceptación visual específica pendiente |
| UX-006 | Explicar dependencia contractual antes de confirmar aviso de privacidad | Post-piloto | Candidato privado · aceptación visual pendiente |
| UX-007 | Acceso a inspección multipunto definitiva desde expediente final | Antes de entrega | LIVE · expediente y ZIP4 confirmados por titular |
| UX-008 | Estados claros de autorización y envío documental | Post-piloto: claridad | Candidato privado · aceptación visual pendiente |
| UX-009 | Acción de emisión definitiva difícil de encontrar | Antes de entrega | LIVE · aceptación visual reportada |
| UX-010 | Mejorar densidad y navegación táctil de la PWA del mecánico | Post-piloto | Candidato privado · aceptación visual pendiente |
| UX-011 | Acción de autoservicio para cierre definitivo de cuenta personal | Fase 2 · antes de apertura comercial general (propuesto) | Planificado; no iniciado |
| UX-012 | Recuperar y ampliar Configuración con secciones funcionales | Fase 2 · después de laboratorio (propuesto) | Planificado; no iniciado |

## UX-001 — Confirmación de registro

Observación del titular durante alta real del 06/12: desea un mensaje claro después del envío del formulario. El registro y el acceso posterior funcionaron según el titular; no se ha determinado aún la causa técnica del texto o estado mostrado tras el envío.

Texto aprobado como dirección de mejora: «Cuenta creada correctamente. Revisa tu correo electrónico y confirma tu dirección para continuar.» Mostrar estado de éxito únicamente cuando corresponda a la respuesta real; mantener tratamiento seguro de cuentas existentes sin enumeración ni afirmaciones falsas de envío. Sugerencia secundaria: revisar spam/promociones; ofrecer volver al inicio de sesión y, si procede, reenvío con límites existentes. No cambiar Auth ni privacidad para mejorar microcopy.

Aceptación: flujo de alta, confirmación requerida, estados error/éxito accesibles, sin filtración de existencia de cuentas; móvil y escritorio.

## UX-002 — Nombre del propietario

Observación del titular del 06/12: cuenta personal muestra nombre completo, pero cabecera superior derecha del centro de operaciones muestra alias derivado del correo junto al rol Propietario. Taller nuevo creado con licencia Full permanente; rol propietario y barrera contractual visibles.

Esperado: mostrar el nombre completo registrado como identidad principal, mantener rol y licencia separados. Investigar fuente de perfil autorizada; fallback discreto si falta el nombre, sin exponer correos de terceros ni alterar autorización. Revisar cabecera y otras vistas equivalentes de identidad, incluyendo PWA.

Aceptación: nombre registrado visible en contexto correcto para propietario y demás roles; fallback sin regresiones; roles, licencias, RLS y aislamiento intactos.

## UX-003 — Publicación contractual

Hallazgo del 05/12 ya documentado en [DTK-ERR-086](https://github.com/Danielsanchezdesarrolador/development-toolkit/blob/1fedfef434aad50f5798cf7f69b98ecacba6ace3/05-errores-y-soluciones/DTK-ERR-086.md): disposición del formulario indujo a seleccionar archivos equivocados y omitir remisión documental. Se corrigió mediante nueva versión vigente; conservar históricos.

Esperado: etiquetas y correspondencia explícita entre los tres archivos, confirmación de remisión, resumen previo a publicar y mensajes de validación claros. No modificar versiones históricas ni alterar controles de publicación AAL2.

## UX-004 / UX-005 — Datos empresariales

Titular solicita aplicar ahora validación visual roja/verde y confirmación de guardado explícita. Se prepara cambio localizado: estado válido, inválido y pendiente según validadores existentes; campos vacíos inicialmente neutros y señalados al intentar guardar; feedback textual y ARIA; mensaje verde «Datos comerciales guardados correctamente.» únicamente tras confirmación del RPC de guardado. Sin cambios en validadores, SQL, Auth, RLS, permisos, contratos ni gates. Se añade regresión al recorrido de navegador existente. Integrados en 637be79c9238ccd4e8a35916403c507a4b9fbfc6 y presentes en el frontend LIVE posterior; aceptación visual específica no reportada.

## UX-006 — Dependencia contractual del aviso

Durante aceptación física del 06/12, confirmar aviso antes de aceptación y remisión contractual produjo TERMS_AUTOMATIC_NOTICE_UNAVAILABLE y mensaje genérico. Tras confirmar remisión, el aviso se aprobó automáticamente. Mostrar requisito y acción para consultar contrato; no eliminar guardas.

## UX-007 — Inspección multipunto en expediente final

Titular recorrió el flujo operativo el 06/12; pudo avanzar tras inspección, pero el PDF obtenido conserva marca BORRADOR y debe buscarse manualmente. Expediente final muestra cotización, informe de ejecución y constancia; no muestra inspección. Investigar persistencia/cierre definitivo existente. Exponer finalización explícita y recuperación de PDF original de inspección correspondiente a la misma OT/taller, visualizar y descargar desde expediente, sin sustituir originales ni regenerarlos; evaluar incorporación al ZIP con manifiesto, límites y compatibilidad histórica. No presentar borrador como definitivo ni bloquear órdenes sin inspección sin decisión explícita. Pruebas de cierre, recuperación, relectura, aislamiento y PDF/ZIP cuando corresponda. Candidato: la etapa guiada usa la emisión V2/V3 existente y separa el aviso de borrador de la decisión de continuar. El archivo vincula por la OT autorizada la última revisión multipunto custodiada, conserva el ZIP3 original y añade un cuarto original verificado cuando existe. Integrado con CI oficial 4/4 y 11/11. En producción, el titular confirma que pudo completar la inspección y observó dificultad para encontrar la emisión, registrada en UX-009. Corte inicial histórico: esa observación por sí sola no acreditaba descarga ni ZIP4. Cierre del 06/12: captura confirma original MP revisión 2 en expediente, lectura SQL confirma 93.736 bytes y digest registrado, titular confirma los cuatro PDF dentro del ZIP. No se cotejaron bytes físicos independientemente.

## UX-008 — Claridad del envío documental

El 06/12 la interfaz indicó autorización documental vencida y destinatario pendiente de verificar buzón; el titular esperaba recibir cotización al solicitar envío. Consulta de solo lectura: una solicitud quote registrada 14:27:24 UTC; despacho y aceptación del proveedor 14:30:02 UTC; sin confirmación de buzón, consentimiento ni fila de outbox para el PDF en el corte consultado. No acredita entrega del desafío. Explicar solicitud de autorización vs correo de autorización vs envío de PDF, con acción siguiente explícita; investigar estados de autorización vencida sin repetir operación ni eliminar controles. Validar recepción, autorización, envío PDF y webhook. No incluir PII, tokens ni documentos de prueba en el repositorio.

### Cierre funcional del correo de cotización — 06/12/2026

El titular confirma recepción del desafío, verificación del buzón, autorización y envío posterior desde el expediente; recibió la cotización con PDF adjunto. Consulta productiva de solo lectura confirmó challenge quote=authorized (1), mailbox y consentimiento (1/1), outbox quote=sent (1) con ID del proveedor, evento Resend delivered (1). PASS del recorrido de cotización; UX-008 permanece como mejora de claridad, no como fallo de entrega. No se verificaron envío de informe/constancia ni identidad binaria del adjunto recibido. No almacenar capturas con tokens ni datos personales.

## Continuidad funcional

06/12: titular reporta alta y acceso exitosos; pantalla indica correo confirmado, Plan Básico inicial y ausencia de invitaciones. Posteriormente asignó Full permanente desde Creador y creó taller de prueba; centro de operaciones muestra Propietario, barrera contractual pendiente y configuración empresarial requerida. Siguiente paso: Mi taller, datos empresariales, contratación, correo y comprobaciones restantes. No equivale a aceptación final ni certificación de entrega por webhook.

BT-ANDROID-PREMIUM-02 permanece en roadmap como bloque separado posterior al piloto. La distribución piloto es web + PWA Android/iPhone. No implementar este backlog ni desplegar por la mera anotación.

## UX-009 — Cierre visible de la inspección multipunto

En el recorrido productivo informado por el titular se completó la inspección, pero la acción para emitir el definitivo no se encontró intuitivamente. El recorrido del propietario y la PWA del mecánico comparten progreso, resumen, estado de guardado y acciones documentales. Solo los roles habilitados por el servidor pueden emitir. El estado definitivo se confirma después de cotejar el original custodiado. Instalado en Render dep-dcaorfojo6nc73c5c7jg, SHA fdd5d7a2fa9b18085b60b10427b7cc327162f736. Titular confirma visualmente la mejora; prueba específica física PWA tras el delta no separada. CI 7/7 workflows y 12/12 jobs PASS.

## Corte final interno 06/12 — BT-PILOT-FINAL-CLOSE-01

La cabecera técnica del mecánico también muestra alias pese a nombre registrado (UX-002). Densidad visual móvil: oportunidad de compactación post-piloto, no bloqueo funcional. PWA Android aprobada 11/11 en recorrido reportado; iPhone físico diferido. UX-007/009 instalados; ZIP cuatro PDF confirmado por titular. Mantener histórico, no repetir pruebas ni introducir nuevos bloqueos sin causa concreta. [Expediente](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/b7cdc17615cc65a743b9f159e9cacdd74635843f/BT-PILOT-FINAL-CLOSE-01/CHECKPOINT.md).

## UX-010 — Densidad móvil de la PWA del mecánico

Origen: al cierre interno del 06/12 se registró que la cabecera, las tarjetas y los espacios consumían demasiada altura en pantalla. Prioridad post-piloto. Alcance: PWA del mecánico.

Criterio de aceptación: cabecera compacta con nombre, rol, taller y plan; menos espacio entre órdenes; lectura de estados y navegación sin desplazamiento horizontal; controles de al menos 44 px y foco visible. Conservar inspección, autoguardado y permisos existentes. Las pruebas responsive no sustituyen aceptación física.

## Candidato BT-POST-PILOT-UX-CLOSE-01

UX-001 deja una respuesta neutral después de una solicitud procesada y distingue los errores. UX-002 prioriza el nombre completo ya expuesto en Auth y usa el perfil propio como alternativa. UX-003 revisa el texto exacto, la huella y la opción de correo antes de publicar. UX-006 muestra los requisitos de contrato y remisión en Aviso de privacidad. UX-008 distingue solicitud, verificación, envío y entrega del PDF según la respuesta de servidor. UX-010 aplica densidad y navegación móvil únicamente al área técnica del mecánico. La aceptación visual y cualquier integración quedan pendientes de Dirección General.

## UX-011 — Cierre definitivo de cuenta

Solicitud del fundador el 06/12: incorporar posteriormente un botón de eliminación o cierre definitivo de cuenta. Ubicación propuesta: Mi cuenta / Configuración, sección de acciones sensibles, en escritorio y PWA; contemplar paridad en Android nativo. Mostrar una acción claramente distinta de cerrar sesión, explicar efectos, pedir confirmación explícita y reautenticación proporcional, y mostrar el estado real del trámite. No borrar datos de otros usuarios o talleres. Para propietario único, resolver continuidad de titularidad o cierre de taller por flujo separado. Distinguir suscripción, membresía y cuenta personal; definir exportación y tratamiento de documentos, retención y datos personales conforme a revisión jurídica/técnica al desarrollar. Criterios y dependencias en BT-ACCOUNT-CLOSURE-01 del roadmap. Implementar y probar en laboratorio antes de promoción autorizada; no alterar producción por esta anotación. Estado: pendiente.

## UX-012 — Menú de Configuración funcional

Solicitud del fundador el 06/12: recuperar el menú de configuración anterior y dejar secciones funcionales. Captura productiva muestra una tarjeta básica de cuenta y seguridad, preferencias y servicios; el texto afirma que correo, pagos, logos y registro público están pendientes, por lo que debe contrastarse con los estados reales. La causa de pérdida de secciones no está acreditada; revisar historial Git y BT-PILOT-FIX-02. Propuesta: perfil, seguridad, preferencias, licencia personal, privacidad/datos y soporte; integrar UX-011, enlaces a Mi taller según rol y acciones reales sin simulación. Mantener separación cuenta/taller y evitar reintroducir controles obsoletos. Criterios: navegación responsive, estados autoritativos, persistencia verificada cuando corresponda, autorización servidor, aislamiento y QA en laboratorio. Alcance y dependencias en BT-SETTINGS-REVAMP-01. Estado: planificado, no iniciado.
