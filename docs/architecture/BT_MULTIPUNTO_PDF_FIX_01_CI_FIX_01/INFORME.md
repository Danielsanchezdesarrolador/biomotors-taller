# BT-MULTIPUNTO-PDF-FIX-01-CI-FIX-01

28/11/2026 · America/Santiago. Base oficial exacta **6a121385ad9be2c4eca723966631d29ad4afc63f**. Aceptación visual aprobada por titular. Autorización integral condicionada recibida: avanzar consecutivamente solo con controles acreditados; parada obligatoria si falta acceso, integridad o barrera. Este candidato corrige únicamente la identidad binaria; ninguna modificación productiva.

## Causa raíz comprobada

El mismo código oficial reproduce localmente NATIVE_NODE_RENDERER_PINNED_BUNDLE_PASS seguido de NATIVE_RENDERER_IDENTITY_MISMATCH, Deno 1 PASS/1 FAIL. Node 24.22.3/ICU78.3 produce `28-11-2026, 5:23:13 p. m.`; Deno2.9.6 devuelve `28-11-2026, 5:23:13 p.\u00a0m.`. El NBSP se omite en el glyph run de fontkit al producir el contenido del anexo. La cadena de fecha, antes de dibujarla, es por tanto distinta entre Intl/ICU de los runtimes.

Ambos Deno originales son idénticos entre sí; los dos Node originales también. Creación/modificación PDF fijadas al trabajo coinciden, al igual que tamaños A4, orden/referencias de objetos, fuentes embebidas/subsets, imágenes, diccionarios y serialización restante. Un único PDFRawStream cambia: contiene el texto de la fecha de emisión. Objetos descomprimidos, sus hashes y bbox/raster reales localizan la diferencia exclusivamente en ese texto del anexo. Fecha de visita y número120.000 coinciden: no se modifican.

La advertencia __proto__ es información complementaria de Deno al presentar el error; la excepción causal es nuestra comparación binaria. No se atribuye el fallo a ese aviso ni se habilita --unsafe-proto. Con las mismas dependencias y permisos normales, corregir únicamente el espacio de la fecha hace pasar la identidad y las negativas de autorización. No se modifica pdf-lib/fontkit ni su comportamiento global.

## Corrección mínima

Una expresión en pdfLayout.ts normaliza U+00A0/U+202F a U+0020 **solo en la fecha de emisión generada por Intl**. No normaliza observaciones, datos del usuario, PDFs ya emitidos ni bytes recibidos. No cambia formatos, idioma, zona, hora, diseño, tipografía ni persistencia. Los PDF Node posteriores son idénticos byte a byte a los anteriores, en todas sus páginas y metadatos, tanto draft como final. Los dos PDF Deno posteriores coinciden exactamente con Node. No se sustituye la prueba por comparación visual/semántica: SHA-256 estricto sigue siendo obligatorio.

La prueba nativa conserva cuatro PDF Deno y compara separadamente Node, Deno1 y Deno2 para cada modalidad. El runner conserva dos Node por modalidad y un reporte, y escribe estado FAILURE antes de propagar un fallo nativo. Se añaden inspección real de objetos sin updateMetadata, comparación de raster/bbox y evidencia antes/después. Se conserva el assert Node contra el borrador producido por el fixture SQL. Los campos clean/renderer o permisos comerciales no cambian.

## Políticas y compatibilidad

No se alteran rendererV1, las plantillas originales, assets, MP-V2-1/2, el registro MP-V2-3 anterior, migraciones, RPC, RLS, GATE4, créditos o cuotas. El archivo de registro anterior MP-V2-3 permanece byte a byte en su ruta oficial. La fuente actual cambia de hash y el registro candidato actualizado se entrega en **BT_MULTIPUNTO_PDF_FIX_01_CI_FIX_01_POLICY_CANDIDATE.sql**, separado del anterior. Empaquetador y fixture de preparación apuntan explícitamente al nuevo candidato; solo cambia esa ruta en el fixture, no sus aserciones.

Es una propuesta de MP-V2-3 aún no instalada por este bloque: INSERT, nunca UPDATE/UPSERT/DELETE de una política histórica. Si el preflight alojado encuentra MP-V2-3 con otra definición/huella, **detener instalación**: no sobrescribirla, no trasladar snapshots/créditos y no aplicar este registro bajo su identidad. Haría falta decisión/versionado nuevo fuera de la instalación aquí condicionada. Su ausencia/igualdad alojada no está acreditada: no hubo acceso a Supabase. Los originales se leen por hash sin regeneración; ninguna política antigua se modifica para limpiar un documento.

## Resultados efectivos y permisos

Node = Deno1 = Deno2 PASS en draft/final; repetibilidad Node y Deno, PDF real, 34 componentes/cuatro estados/bbox A4, objetos y raster PASS. Deno2.9.6 instalado en /tmp con npm permitido, sin reinstalar dependencias del proyecto ni cambiar red/CA/TLS. Paquetes reproducibles14archivos, Deno check, dos pruebas nativas renderer y tres entrypoint PASS; TypeScript/sintaxis PASS. No --unsafe-proto ni bypass TLS. Pruebas históricas/SQL/SEC07/respaldos no repetidos.

La API GitHub permite leer metadatos de CI y transferir al repositorio privado. Logs/artefactos del workflow redirigen a results-receiver.actions.githubusercontent.com y productionresultssa19.blob.core.windows.net, no autorizados por la política de red aplicada; devuelven Forbidden. Se detuvo esa descarga, sin cambiar políticas ni divulgar URLs firmadas. La reproducción/evidencias aquí son locales reales, no los PDF oficiales de aquel job. La versión exacta de Deno del job no fue recuperable; localmente se probó2.9.6.

## Detención de la ejecución integral

Se completan corrección, entrega privada y reconstrucción/integridad según sus recibos. **Antes de etapa4 no existe canal administrativo Render disponible para acreditar Auto-Deploy OFF actual**: no conector Render, ni credencial/identidad configurada en el entorno, ni herramienta de control del navegador en este chat. La red aplicada tampoco incluye api.render.com ni el proyecto/API Supabase. Las notas históricas OFF no sustituyen la verificación administrativa pedida. No se integra main por inferencia. No se publica en el oficial, no se despacha CI oficial sobre código no integrado, no se despliega ni modifica ningún servicio. Se conserva main como única rama.

Etapa6 queda como preflight concreto propuesto, no ejecutado; barrera HTTP externa, drenaje, estado MP-V2-3 y pins de recuperación **no acreditados**. Instalación, pruebas productivas/reapertura y aceptación final no ejecutadas. No se solicitan autorizaciones intermedias; se aplica la parada obligatoria ante falta de acceso/condición acreditable. No hay dependencia frontend: no se propone despliegue Render. Toolkit: nota reutilizable preparada con el delta; publicación central pendiente junto a las etapas bloqueadas.

SHA candidato, árbol, delta, hashes y transferencias en CANDIDATO.json/recibos privados. Aceptación visual previa preservada; no declaración de aceptación funcional final en producción ni CI oficial PASS del fix.
