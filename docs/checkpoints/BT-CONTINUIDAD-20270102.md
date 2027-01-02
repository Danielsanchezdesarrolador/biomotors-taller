# ByteTorque · Continuidad del taller al 2 de enero de 2027

**Decisión de Dirección General · 02/01/2027.** La PWA será la vía móvil de lanzamiento para Android e iOS. Las mejoras y la distribución oficial de Android nativo se retoman después del lanzamiento. La APK existente se conserva. El catálogo visual sigue aplazado.

**PWA Android e iOS aprobada por Dirección General.** El 02/01/2027 se informó una experiencia satisfactoria de inicio a cierre. En una prueba simultánea con dos cuentas de talleres distintos, ambas órdenes finalizaron y cada cuenta pudo visualizar y descargar sus cotizaciones y multipuntos sin cruces observados. Evidencia funcional limitada a esos recorridos. La prueba no evaluó accesos directos a datos de otro taller ni todos los perfiles de permisos.

**Ajuste pendiente de publicación.** En web y PWA la emisión avanzaba antes de revisar el PDF. [BT-PDF-REVIEW-01](https://github.com/Danielsanchezdesarrolador/bytetorque-review/tree/455d84a10f5849f252daf594813077ab4b33801b/BT-PDF-REVIEW-01) separa emisión y avance. Prueba local con operaciones simuladas satisfactoria. Mantener como referencia productiva REVISIT hasta recibir confirmación del despliegue.

Dirección General confirmó el recorrido web de ocho etapas, la multiatención y el reingreso del mismo vehículo. La segunda visita terminó con expediente confirmado y cuatro PDF disponibles. Versión web vigente al cierre `a3be0d03610768b5b0c9dc32b9c31b62001cfbe4`, Render `dep-dcsi6ih42hec73dgj1gg`. El piloto externo sigue pendiente.

## Alcance comprobado

Tras el cierre del 29/12 se habilitaron el autorregistro y Agenda para el piloto. La instalación de prueba de Android y la descarga del APK se informaron en diciembre. Las validaciones siguientes corresponden al recorrido web de Dirección General en [producción](https://bytetorque.cl). El reporte del ejecutor verifica el despliegue. Las capturas y la confirmación de uso acreditan los casos descritos.

| Área | Resultado y alcance |
|---|---|
| Clientes y recepción | Tres clientes visibles sin buscar, incluso antes de crear una orden. Búsqueda opcional y actualización al volver. Una ficha por sí sola no inicia una atención. |
| Agenda | Reserva visible con fecha, hora, servicio y acción de recepción. DG informó funcionamiento correcto. Sin evidencia individual de cada variante de cancelación o reprogramación. |
| Multipunto | Acceso por estado, colores, reanudación y PDF definitivo. Guardar y salir mantiene la inspección. Continuar a cotización avanza la orden elegida. |
| Cotización | Inicio simplificado, pestañas explicadas, partidas, emisión y descarga. La segunda visita generó la cotización 2, revisión 1. |
| Aprobación, ejecución y entrega | Recorrido completado con controles de autorización, trabajos realizados y pendientes, importes y constancia de entrega. |
| Expediente | Cotización, inspección definitiva, informe de trabajos y constancia disponibles. Selección por documento y envío agrupado tras validar el destinatario. Se confirmó recepción del correo. La descarga desde el buzón temporal no quedó acreditada. |
| Historial y multiatención | Consulta de originales confirmada. Toyota en inspección y Hyundai en cotización simultáneamente. El Kia finalizado quedó fuera de los trabajos activos. Se completó una segunda visita del Kia hasta el cierre confirmado. |

## Trazabilidad de producción

El propietario ejecutó los scripts de revisión con Windows PowerShell 5.1, `-NoProfile -ExecutionPolicy Bypass -File`, y autorizó cada plan en su consola. Se transcriben los recibos LIVE_VERIFIED, en orden. Los identificadores web son distintos de los commits de documentación.

| Entrega | Commit web | Render |
|---|---|---|
| MP_FOCUS | cedad2098dcb2c0c875fd2450f85976849b11ffb | dep-dcs0dieq1p3s739pa7gg |
| MP_RESUME | acaf75b749273f88de273f6c2a1ca3bc5b9d6ce7 | dep-dcs0vovlot8c738kson0 |
| QUOTE_SUITE | 0ca0f38ca444bbfe9053cbe1b27583df27b0c4a3 | dep-dcs3kpe8bjmc739qh6h0 |
| CLOSE_SUITE | 31c70a9bbdb3efd3cc7c16661258838a0e4cdb2f | dep-dcs4j5ijnfac73aj1o70 |
| SEND_DOCS | ceaae5a8827be67d1faac72d97d15c176403cd05 | dep-dcsgfoqvcj2c73a3p6g0 |
| VISITS | 617427cbe99cf3b1ef03a11582fce96669f0706f | dep-dcshb5ei0phs73e73stg |
| MULTIDIR | b5107fe2b8fb9d1fcfa7a04e85ccc59ac76a4a7f | dep-dcshq4ivcj2c73a7sjt0 |
| REVISIT | a3be0d03610768b5b0c9dc32b9c31b62001cfbe4 | dep-dcsi6ih42hec73dgj1gg |

[Ejecutor REVISIT en Review](https://github.com/Danielsanchezdesarrolador/bytetorque-review/blob/64369d0f608f22176b2f00dd9f7c6d6482f6643f/BT-REVISIT-01/BT-REVISIT-01.ps1). Plan autorizado `5414bfa07c5adb523f4673de76e28b24cf88fae64201b2b87c08b906f1374069`. MULTIDIR integró DIRECTORY. No ejecutar DIRECTORY por separado.

## Incidencias y prevención

- Se observaron MP_ARCHIVE_UNAVAILABLE, MP_WORKER_FENCED y errores de confirmación de guardado y archivo. El recorrido posterior terminó correctamente. Ante respuestas inciertas, consultar el registro antes de repetir una operación.
- CLOSE_SUITE se detuvo en FRONTEND_BUILD y SEND_DOCS en la comprobación del texto de interfaz. Prevalecen los recibos posteriores. No repetir compilaciones históricas.
- El directorio retenía datos viejos y limitaba el listado a 25. Se incorporó lectura por lotes y actualización al volver. Prueba local con 427 fichas simuladas. La etapa se calcula por orden y avance confirmado, independientemente del número de componentes guardados.
- El expediente archivado ocultaba una orden todavía en estado `ready`. El índice `cp04_one_open_order_per_vehicle` rechazó el reingreso. Se conservó la restricción. REVISIT verifica entrega y archivo, cierra la orden y comprueba la respuesta. Para una visita antigua archivada pide confirmación antes del cierre. Una orden activa se retoma. Ocho casos simulados aprobados y reingreso web confirmado por DG.
- Mantener los documentos por orden y revisión, el aislamiento por taller y la autorización del destinatario. No inferir aprobación comercial ni equivalencia móvil a partir del piloto web.

### Próximos pasos

1. **Revisión de cotización.** Publicar con autorización y comprobar únicamente el cambio. Al emitir, mantener el paso 4 con vista previa y descarga. Al continuar, abrir aprobación sin generar otra revisión. Queda por comprobar por separado el acceso a los originales de las dos visitas históricas del mismo vehículo.
2. **Marcha blanca con Ignacio.** Al registrarse, avisar a Dirección General para que el administrador active Full manualmente. Acompañar una jornada con varias órdenes y documentar bloqueos, tiempos y aceptación del taller. Sin activación automática.
3. **Pendientes técnicos independientes.** Continuidad de sesión y actualización del service worker, medición de Zero Downtime D, manifiesto histórico de Storage 38/31 y revisión del lanzador semanal. Mantener Flow y la apertura comercial como decisiones separadas. Programa de madurez 10/10 reservado para después del lanzamiento.
4. **Catálogo visual aplazado por Dirección General.** Retomar cuando se priorice la cobertura por marca, modelo y generación en Chile. El Corolla mostró una ilustración genérica. Los 500 modelos fueron una propuesta, sin compromiso de alcance ni fecha.

## Alcance de este registro

Base documental `397d32c499c4d626ca312c8d24ad56e3f0d15dbe`. Actualización de ESTADO_PROYECTO.md, AGENTS.md, agent.md, roadmap.md y este checkpoint mediante GitHub. Sin cambios de código, flags, Render, Supabase, Storage, Drive, planes ni credenciales en esta actualización documental. Las evidencias funcionales proceden del recorrido informado por DG. Se omiten datos personales de las fichas.
