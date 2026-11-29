# BT-WORKSHOP-BRANDING-01-CI-FIX-01

29/11/2026, Chile. Base oficial exacta `d7c7b3398da5a351b33e22b1fe90340bba20c1ec`, árbol `f0d45179970302175bd8e33a18c3214b75a79ef9`. **Candidato local para revisión; no publicado en main oficial.** SHA/árbol y hashes del delta en CANDIDATO.json externo de la entrega privada, sin autorreferencia.

## Integración anterior y evidencia oficial

Se reconstruyeron independientemente dba1e293 (árbol960b122e) y d7c7b339 (árbol f0d45179) desde los blobs remotos privados, ambos diffs binarios y raw commits.47+37 snapshots exactos. Se auditó la exclusión del ejecutor semanal privado, sus patches, credenciales y archivos .env reales; .env.example es el template previamente público, idéntico. Auto-Deploy OFF: consulta autenticada de Dirección Técnica del29/11 a las17:07:26 Chile, externa a Codex; no se afirma lectura independiente de Render. Integración fast-forward exacta en main desde2e52353f a d7c7b339, sin ramas ni force push ni un commit adicional de producto.

La CI automática de ese SHA terminó10/11 workflows SUCCESS; branding [run46305087620](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46305087620) FAILURE, con Chromium SUCCESS y cuatro jobs fallidos: WebKit, contract y las dos variantes documentales Node/Deno. No se relanzaron workflows históricos manualmente. Los recibos API de jobs/steps/artifact IDs y digests están en el suplemento privado integration/. Logs/ZIP redirigidos devolvieron Forbidden a Codex; Dirección Técnica aportó los errores precisos. Los digests de aquellos artefactos son del proveedor, no hashes recalculados localmente. WebKit original inició y FALLÓ; no se reclasifica como entorno ausente.

## Incidente1 — WebKit y cuerpo Blob

WebKit2388 instalado/iniciado: req.postDataBuffer() devolvió null y Hash.update recibió null en verify-workshop-branding-browser.cjs:7. Es una limitación del dato observado por el interceptor, no prueba de una falla de fetch(Blob) productivo.

El harness incorpora un receptor HTTP real, habilitado únicamente por BT_BRANDING_SYNTHETIC_HTTP en vite.harness.config.ts. Lee los chunks del socket loopback, conserva los bytes PNG y calcula SHA-256 sobre ESOS bytes. Los PUT a ese endpoint dejan de ser interceptados por Playwright. Instrumentación exclusivamente del test observa el Blob efectivamente enviado y llama después al fetch nativo con sus mismos argumentos. Se comparan longitud/hash de cliente y receptor, se recalcula el hash de los PNG wire guardados y se conserva el readback original del repositorio. No se usa el archivo de entrada ni un hash esperado para fingir un cuerpo ausente o responder éxito. Un PUT vacío falla400 y una orden de control expectedHash es rechazada.

Se conservan las diez aserciones funcionales previas: cancelar sin PUT, confirmación única, error y selección conservada, cambio de taller, revocación/resultado obsoleto, ausencia de éxito tardío, revocación de Blob URLs y bloqueo de tráfico externo. Se agregan pruebas reales del receptor para cuerpo vacío,503 sin reemplazar versión, recepción antes de liberar respuesta retenida y rechazos. No se modifica el transporte productivo, la normalización de logos ni la identidad visual. El servidor es un doble sintético del flujo de UI; no demuestra RLS/Auth productivo ni modifica permisos.

## Incidente2 — Recuperación legacy frente a DELTA

El laboratorio contract instala las cinco tablas BASE, pero test_branding_recovery.py recorría BR_COLUMNS ampliado con policies y columnas DELTA. Se confirmó con PostgreSQL aislado: SELECT documents_enabled en la tabla BASE produce exit3/SQLSTATE42703.

El fixture legacy utiliza LEGACY_COLUMNS y sus metadatos explícitos para el contrato17 tablas. Además comprueba ausencia de policies y coincidencia exacta de TODAS las columnas legacy, tanto antes como después de restaurar: no omite faltantes, no proyecta18 como17 silenciosamente ni transforma excepciones en PASS. El verificador de recuperación, sus pins y la prueba independiente18 tablas permanecen idénticos. Ante otro error SQL se imprime exit/SQLSTATE y categoría de stderr sanitizada, sin SQL arbitrario, filas o valores privados, y se detiene.

verify-branding-ci-fix-legacy.sh reutiliza sin cambios el preparador de schema existente, añade solo fixtures sintéticos necesarios y ejecuta la prueba afectada de recuperación. No vuelve a ejecutar las29 aserciones SQL históricas. Se conserva el rechazo de huérfanos, faltantes, tenant/hash incorrectos y schema parcial. No se ejecuta el CLI privado de respaldo ni un respaldo real.

## Incidente3 — Imagen del laboratorio

El workflow descargaba supabase/postgres:17.6.1.136, pero prepare-multipunto-final-lab.sh inspecciona/ejecuta postgres:17. Ambos jobs fallaron No such image: postgres:17. Se cambia exclusivamente el pull del workflow a postgres:17. No se retaguea otra imagen ni se reconstruye el procedimiento; network-none, bootstrap y pruebas originales quedan intactos. El preparador original se reutilizó con esa imagen en la prueba legacy afectada.

## Validación efectiva y límites

-5 pruebas nuevas del receptor HTTP real PASS.
-10 escenarios Chromium escritorio/móvil PASS; seis PUT PNG con igualdad entre Blob observado y bytes de socket, más readback.
-11 comprobaciones de recuperación legacy PASS; reproducción negativa42703 y stderr sanitizado PASS. Restore aislado y sidecar con tres objetos; datos sintéticos.
-TypeScript, sintaxis CJS/Bash/Python/YAML afectados PASS.
-499 archivos previos de server/src/SQL/assets/public/apps y verificadores/preparador/políticas críticos idénticos. Bajo src solo se agrega un test; no se cambia código productivo. Motores/plantillas/activos PDF, cuotas, créditos, RLS, GATE4, recuperación y aprobación visual de cuatro documentos preservados.

No se repiten manualmente las33 unitarias,29 SQL,16 grupos por runtime, pruebas18 tablas, suites PDF ni validaciones visuales ajenas. La prueba18 tablas y Node/Deno se conservan en el workflow corregido para la próxima CI pública autorizada. No se interpreta su PASS histórico local como nueva ejecución pública.

**WebKit corregido no ejecutado localmente:** runtime2388 ausente, sin descargas ni cambios de red. Estado local BLOCKED_ENVIRONMENT; nueva CI pública del FIX pendiente de revisión/integración. El FAIL original sigue documentado. No se omitirá WebKit ni se relajarán aserciones para aprobarlo. DTK-CI-FALLBACK-01 reutilizado; no CI privada ni publicación nueva de código para gastar minutos.

## Instalación y reversión

Solo se propone integrar el diff de tests/configuración CI tras revisión, conservando el candidato funcional d7c7b339 y aprobación visual. Después ejecutar los jobs afectados en CI pública, incluyendo WebKit nativo; comprobar recibos, hashes, exit y ausencia de tráfico alojado. La integración de este fix y cualquier despliegue NO se realizan con esta entrega. Reversión del fix de pruebas: regresar únicamente sus archivos a d7c7b339; no retirar guardas ni alterar datos para conseguir PASS. No necesita migración, Storage, Edge, flags o instalación de frontend.

Toolkit privado actualizado localmente mediante adendas ERR-007, ERR-061 y ERR-062, con INDEX/catalogo/CHANGELOG; suplemento diff/hash separado, sin push al Toolkit. No se copian ejecutores privados. Sin cambios de producción, Render/SQL/Edge/Storage alojados, flags, Auto-Deploy, force push, SEC07 ni fases nuevas.
