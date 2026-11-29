# Validación por impacto

Todos los datos son sintéticos; PostgreSQL17 en contenedor sin red, Storage de bytes sintéticos con catálogo real del laboratorio. No hubo tráfico Supabase alojado. Transporte SDK sintético ejecuta las RPC reales con roles/claims, RLS y NULL de SQL; no sustituye decisiones por respuestas HTTP ideales.

| Comprobación efectivamente ejecutada | Resultado y alcance |
|---|---|
| verify-workshop-branding-delta.sh |16 grupos PASS por runtime nativo (Node y Deno) en rondas finales limpias con CORE/POLICY/DOCUMENTS/SESSION antes de las emisiones nuevas. Cuatro rutas con/sin logo; historial previo; concurrencia de dos transacciones sin heads; quote paralelo; MP recuperación concurrente; reemplazo durante dos renders; cuota Basic/Plus; no doble consumo; reservas/conciliación; revocación HTTP/SQL y durante I/O; Basic histórico; GATE4 definiciones+ACL |
| verify-branding-delta-runtime.mjs |8 muestras (4 familias×con/sin),2 renders por runtime, Node24.22.3 y Deno2.9.6 nativos: todos SHA iguales entre sí y a los originales HTTP. Red deshabilitada en la prueba; no unsafe-proto |
| test_branding_delta_recovery.py |12 comprobaciones PASS. pg_dump/restore aislado real,18 tablas/todas columnas,15 objetos/snapshot Storage, cuatro buckets, binding MP4/capture, negativos de hash/tenant/política/schema/objetos, compatibilidad12/17. No DR productivo |
| Suplemento privado de recuperación |10 verificaciones puras PASS: ambos patches aplican exactos; loaders fijados antes de exec;18 tablas strict-names; COPY real ida/vuelta; inventario real de15 objetos;12/17 antiguos. AST de funciones puras, sin CLI semanal |
| verify-branding-delta-visual.py |4 comparaciones con/sin, diez PDF originales,8 capturas; A4/páginas/ByteTorque/marca draft y220.170 píxeles RGB exactos de grilla. Aprobación estética pendiente |
| Paquetes offline |manifiestos anidados y externos, igualdad de dos generaciones, cinco handlers503 sintéticos, cuatro entradas Deno check nativo offline PASS. No instalación |
| TypeScript y sintaxis |tsc --noEmit; JS/MJS/Bash/Python/YAML afectados verificados. Comandos/códigos en evidencia |
| Builds/postbuild |npm run build completo en raíz equivalente /opt/render/project/src, topologías privada/pública sintéticas. PWA/asset provenance/módulos públicos PASS; sin valores productivos |
| Preservación |134/139 inventario previo idéntico; cinco adaptadores/contratos cambiados intencionalmente. Motores/layout/assets/verificador MP histórico críticos exactos; fuentes antiguas recuperadas byte a byte |

Los primeros intentos detectaron problemas reales y de harness, conservados en diagnóstico: NULL/texto de psql, contrato MP partialAck/resume, secuencia de estados del fixture; cuota inadvertida en retry CP05; diferencia ICU; import Edge de decoder no fijado; RPC source sin cerca de sesión. No se declararon PASS hasta las rondas corregidas. Los logs negativos de SQL contienen errores esperados de denegación con fixtures; el código de salida y recibos finales determinan el resultado.

Reutilización: las33 unitarias,29 SQL A/B,10 Chromium y2 Studio anteriores permanecen evidencia HISTÓRICA de dba1e293; no se contabilizan como nuevas ni se repitieron sus suites. No se modificó presentación A/B. No se repitieron SQL/recuperación histórica, SEC07 ni suites PDF ajenas: el nuevo laboratorio prepara sus dependencias oficiales y comprueba únicamente este delta. Las repeticiones de desarrollo correspondieron a incidencias nuevas directamente afectadas; la ronda final16 empieza limpia.

WebKit nativo2388 sigue **BLOCKED_ENVIRONMENT** por ausencia del runtime. No hubo descargas, cambios de red ni CI privada/publicación pública de código. DTK-CI-FALLBACK-01: conservar evidencia y workflow privado candidato; ejecución oficial/autorizada pendiente. CI remota no ejecutada. Pruebas locales no equivalen a aceptación integral, certificación DR, aprobación visual ni permiso productivo.
