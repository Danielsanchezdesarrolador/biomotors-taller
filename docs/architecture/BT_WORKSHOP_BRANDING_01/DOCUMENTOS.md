# Contrato documental propuesto — integración pendiente

| Familia | Fuentes actuales reutilizables | Condición antes de conectar el puerto |
|---|---|---|
| Cotización | server/cp05/supabasePortsCandidate.ts, src/cp05/pdf.ts; reserva y original CP05 | Fijar el contrato de marca en la reserva del servidor antes de payload_sha256; recuperar completed primero; mantener el tratamiento legacy de logoPath solo para su contrato histórico. |
| Multipunto | server/multipunto/{service,renderer,pdfLayout,snapshot}.ts; MP-V2-3 | Política nueva y renderer compuesto identificable; capturar branding dentro del snapshot autorizado antes de su hash, preservar el motor 1/2, crédito compartido y recuperación de trabajos anteriores. No decorar un MP-V2-3 bajo su política actual. |
| Informe de ejecución | server/com/finalArchivePorts.ts, closingArchiveCandidate.ts, cierre PDF | Captura transaccional única vinculada a revisión/entrega; original persistido primero en reintentos completados; política nueva para los bytes nuevos. |
| Constancia de entrega | Mismo pipeline y manifiesto de cierre | Compartir captura con el informe del mismo cierre; no consultar logo actual entre los dos renders. Mantener ZIP=3 sin añadir un cuarto original. |

El puerto implementado NO concede permisos ni es un endpoint de emisión. Solo acepta trabajo ya autorizado por el pipeline. El hash de su envelope incluye versión, taller, familia, operación, datos comerciales y referencia inmutable del logo; el trabajo también fija hash de fuente PDF, fuente tipográfica y fecha servidor. La lectura por hash no debe sustituirse por «perfil actual». El helper privado capture() devuelve la misma referencia al repetir una operación y no está expuesto a browser/service_role.

La integración necesita una propuesta adicional de registros/políticas y cambios mínimos en la preparación de snapshots y dispatch de trabajos. Su prueba obligatoria debe usar las cuatro rutas HTTP reales y el ledger real aislado para demostrar crédito, reintentos inciertos, concurrencia y separación draft/final. Las muestras entregadas verifican el puerto, no reemplazan esa prueba. No instalar este bloque como si dicha integración ya existiera.

Propuesta visual conservadora: conservar todas las páginas base y añadir identidad en un anexo A4; referencia y logo quedan fijados. No es MP-PDF-COMPACT-01, no cambia la grilla de 34 componentes y no altera archivos ya emitidos. El titular debe aceptar la presentación y Dirección Técnica revisar el binding antes de habilitación documental.
