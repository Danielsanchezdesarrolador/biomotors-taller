# Nota reutilizable propuesta — Intl/ICU y PDF idéntico Node/Deno

Origen BT-MULTIPUNTO-PDF-FIX-01-CI-FIX-01, 28/11/2026. Pendiente de publicación en Development Toolkit; no asignar ID central sin consultar su catálogo.

Síntoma: Node render idéntico al fixture, Deno negativo de assets PASS, identidad PDF FAIL, aviso adicional __proto__. No habilitar flags inseguros ni reemplazar igualdad binaria por comparación visual.

Método: capturar Node, Deno1 y Deno2 por separado, conservar todos los PDF antes de lanzar el error, comparar SHA, objetos reales con updateMetadata=false, fuentes/metadatos/orden, streams descomprimidos, bbox y raster. Cada runtime era determinista, las fuentes/objetos iguales salvo un stream. Intl es-CL produjo p.U+0020m. vs p.U+00A0m.; fontkit omitía NBSP en el glyph run. Normalizar exclusivamente espacios de la fecha de emisión generada, no datos del cliente ni bytes del documento. Resultado: Node aprobado no cambia y ambos Deno coinciden exactamente, sin --unsafe-proto.

Versionado: si cambia una fuente fijada por hash, actualizar el candidato y empaquetador de manera explícita. Conservar registros históricos y usar propuesta separada; detener si el ID de política ya existe con huella distinta. No sobrescribir políticas ni regenerar originales para obtener PASS.

Evidencia local real: Node24.22.3/ICU78.3, Deno2.9.6, pdf-lib1.17.1/fontkit1.1.1; 2 tests nativos renderer +3 entrypoint, objetos y raster exactos. CI oficial posterior e instalación no acreditadas. Distinguir SIEMPRE PASS local, CI, integración, instalación y aceptación productiva.

Bloqueo operativo separado: sin canal administrativo Render no se puede verificar Auto-Deploy OFF actual; una orden condicionada no permite inferirlo de un checkpoint anterior. Detener antes de push oficial y registrar permisos/barrera/pins pendientes. No solicitar aprobaciones intermedias ya otorgadas ni flexibilizar la condición.
