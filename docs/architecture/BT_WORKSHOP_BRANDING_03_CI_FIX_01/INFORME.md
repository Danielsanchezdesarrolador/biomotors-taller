# BT-WORKSHOP-BRANDING-03 — CI-FIX-01

30/11/2026, Chile. Base oficial exacta1efb382c4e80274aa121c480d0e6cb66c5997bab. Dirección Técnica reportó25/30 jobs PASS y5 fallos de dos causas; no se reejecutaron esos30jobs ni se altera su resultado histórico. Candidato privado de pruebas/documentación/CI, sin cambio productivo. SHA/árbol exactos en CANDIDATO.json de la entrega para evitar autorreferencia del commit.

Jobs F01 reportados:141820412255,141820408816,141820408757,141820407984. Job F02:141820408651.

## F01 — RPC de cotización borrador

`commercialDocumentHandler` consulta bt_corporate_quote_preview después de autorizar taller, datos y perfil. El fixture anterior no distinguía esa RPC: el fallback genérico devolvía un objeto de reserva. El handler lo asignaba como branding, la validación estricta del sobre lo rechazaba y respondía403. La guarda productiva funcionaba; no era un error que justificara retirarla.

Reproducido el archivo original sin editar:1 FAIL (status 403 en lugar de 200) y 6 PASS. Corrección exclusiva en src/workshops/commercial.test.ts: catálogo cerrado de RPC; preview valida nombres de argumentos, taller y cotización; devuelve null para CorporateOFF confirmado por servidor, conforme al SQL real; autorización denegada y sobre inválido mantienen403sin bytes. Reserva solo se devuelve para bt_commercial_reserve. RPC desconocida lanza error, no un permiso genérico.

Conservadas las tres marcas de agua extraídas del PDF real, la prueba que intenta forzar final:true/watermark:false, autorización multitenant, Basic y denegación de acciones limpias. Nuevos negativos verifican que una preview denegada/malformada no produce fallback, no llama a trusted RPC y no expone PDF. **10/10 PASS**. Ningún cambio al handler, captura, política, persistencia o renderer.

## F02 — mezcla de reloj sintético y reloj real

El clon de laboratorio cambia exclusivamente `t:=clock_timestamp()` por su reloj de decisión sintético. La guarda temprana de lease y las RPC de preparación/reutilización de crédito conservan reloj real. El fixture fijaba lease/expires_at al`30/11/2026 00:03 America/Santiago` (`03:03 UTC`). En la prueba focalizada, el reloj real era`30/11/2026 11:47:41.938714 UTC`: el lease ya había vencido más de 8 horas antes. Por eso la guarda anterior a la decisión devolvíaEXPIRED, aunque el reloj sintético marcara00:01. También la promoción con crédito podía rechazar ese expires_at desde una RPC real.

Se reutiliza **el mismo clon, un único punto de sustitución y los mismos locks observados**. Solo se corrigen fechas del fixture: calcular el lunes de la semana civil actual+14días, convertir cada instante local por separado con America/Santiago (sin sumar días UTC a través de DST), reservar domingo23:58, vencer lunes00:03 y probar decisiones a ambos lados de medianoche. La ventana elegida queda después del reloj real; el vencimiento sintético permanece acotado. Contadores de semanas anteriores se sitúan relativamente en el pasado, sin otra fecha fija que envejezca.

Nuevo negativo causal: un lease realmente vencido debe devolverEXPIRED incluso si la decisión sintética sería anterior al vencimiento; cero publicación/consumos. Las cinco regresiones RI-05 anteriores permanecen: domingo→lunes, cuota10, cambio semanal durante bloqueo observado, vencimiento con reloj real durante bloqueo, primer confirmed_at único aunque cambie el reloj tras decidir, promoción sin reconsumo y vectores DST septiembre2026. **6/6 grupos PASS**.

Modo focalizado BT_MPF_DELTA_ONLY=temporal ya existente, sin ejecutar RI-01–04. Se elimina únicamente su dependencia de PDFs/filas de una suite previa que los casos temporales no usan; pdfHashes=null declara ese alcance. CI mantiene la prohibición de usar ese modo reducido: no puede convertir un CI completo en verde parcial. La comparación final demuestra que public.bt_mp_complete sigue idéntica, y GATE4 conserva definiciones/ACL. No se modifica SQL, contratos de expiración/cuota/crédito ni reloj productivo.

## F03 — WebKit preparado para integración oficial

Copiado el workflow operativo de WEBKIT_PREPARADO.yml a `.github/workflows/bt-workshop-branding-03-webkit.yml`, cambiando únicamente el comentario de estado. Comparación del YAML operativo y del verificador: idénticos al procedimiento aprobado. Manual workflow_dispatch con SHA obligatorio, checkout exacto/sin credenciales persistentes, contents:read, Node24, Playwright1.65.1 y WebKit2388 obligatorios, Studio aislado,8PDFs sintéticos y2viewports. No añade triggers push ni cambia workflows históricos.

WebKit local: BLOCKED_ENVIRONMENT, runtime2388ausente, sin descargas/instalaciones ni reintentos de CI privada. No se ejecutó Chromium/Studio/PDF otra vez porque fuentes y muestras aprobadas no cambian. Tras revisión e integración autorizada, DT puede despachar el workflow manual al SHA integrado; nunca usar la copia privada como destino público ni publicar ejecutor/artefactos privados. DTK-CI-FALLBACK-01 sigue siendo obligatorio. Este bloque solo prepara incorporación, no publica ni ejecuta CI oficial.

## F04 — regla y antipatrones permanentes

AGENTS.md, agent.md y roadmap.md incluyen literalmente: **Cada procedimiento exitoso se reutilizará no se ocupará probando otro, si uno sirve se ocupará nuevamente.** Los tres incorporan ANTIPATRONES (NO USAR), consulta previa obligatoria y métodos fallidos/alternativas/contexto/evidencia, siguiendo Toolkit7465bc9fd50fae9cd68fee80ff5c4264f9f6a40f leído directamente. No se actualizó ni publicó Toolkit en este bloque.

## Validación y alcance

- Archivo comercial: fallo original preservado;10pruebas corregidasPASS.
- Laboratorio postgres:17 aislado network-none: dependencias con prepare-multipunto-final-lab.sh/seed oficiales, sin ejecutar sus suites históricas; solo6gruposRI-05 mediante verify-multipunto-delta-local.sh en modo temporal.
- TypeScript, sintaxis, YAML operativo y guardia anti-reducción de CI: recibos focalizados incluidos.
- Preservación por blobs de todos los fuentes productivos/SQL/renderizadores/políticas/assets/recuperación y muestrasCorporate. No paquetes, migraciones, nuevosPDF, builds públicos/privados, respaldos ni SEC07.
- Transferencia privada DTK-ERR-056 reutilizada: extracción binaria git cat-file, diff incremental/índice aislado/commit bruto, SHA256 y readback remoto. Sin git archive/tar ni redirección textual de binarios. Entregas anteriores intactas.

Preparado para revisión independiente, no aceptación oficial ni autorización de despliegue. Pendientes integración autorizada, CI oficial y WebKit nativo oficial. Auto-Deploy no se modifica; no se certificó estadoalojadoactual mediante este trabajo. Sin push oficial, Render/Edge/SQL/Storage productivos, activaciones, locks reales o recuperación física.
