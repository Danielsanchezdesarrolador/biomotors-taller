# Validación por impacto y resultados efectivos

## Clasificación conservadora

| Cambio | Comprobaciones mínimas / escalamiento |
| --- | --- |
| Documentación | revisión de links/inventario; no ejecución productiva |
| View puro | TypeScript, fronteras, regresión funcional afectada, Chromium/WebKit y accesibilidad |
| Tokens/CSS global o compatibilidad CSS | anterior + GLOBAL_VISUAL_REVIEW de todos los consumidores afectados |
| Hook/contenedor | anterior + navegación, borradores, acciones/guards e identidad |
| Studio/harness | grafo, negativos, build propio, exclusión pública/privada y red sintética |
| Herramientas/tests | TOOLING_REVIEW, negativos del clasificador y builds reales de frontera |
| Contrato PDF de laboratorio | Node/Deno, historial de hashes y exclusión de producto |
| Renderer/assets/package/pins | PDF_POLICY_EDGE_RECOVERY_REVIEW; política nueva según contrato, sin acciones automáticas |
| Servidor/seguridad | SERVER_SECURITY_REVIEW; controles históricos pertinentes |
| Desconocido, borrado, renombrado no reconocido, imports cruzados | UNKNOWN_CHANGE_REVIEW / CROSS_BOUNDARY_REVIEW; no se permite clasificación barata |
| Mixto | unión de todos los checks, nunca mínimo |

El CLI es offline: `node scripts/architecture/cli.ts --base <SHA40> --out /tmp/impact.json`. El directorio de salida no puede ser productivo. No instala, no ejecuta tests ni decide permisos. AST y plugin Vite cubren imports explícitos/compilados y APIs ambientales conocidas; no sustituyen auditoría de código arbitrario ni CI existente.

## Resultados

| Validación ejecutada | Resultado real |
| --- | --- |
| Unidades focalizadas (40 nuevas +2 PersonalHome existentes) |42 casos únicos PASS: unit-final.log contiene41; pdf-contract-final.log reemplaza los4 del adaptador y añade1 de mutación async (5), no son46 casos |
| TypeScript |PASS |
| Public build + PWA + bundle + marca |PASS |
| Private build con flags habilitados + guardas originales |PASS |
| Build parcial Auth+CP03 |PASS |
| Studio build + navegador sobre bundle estático |PASS, CSP externa bloqueada, GET-only, sin cookies/storage, PDF SHA verificado |
| Chromium funcional/geometría/estilos |32 PASS:24 estados/viewports +4 navegación/borrador/foco +3 hook/RPC +1 catálogo Studio |
| Capturas RGB exactas |23/24 iguales;1 FAIL,15píxeles SVG móvil. Sin tolerancia ni máscara. REVIEW_REQUIRED_RASTER_VARIANCE |
| Control base contra sí misma |variaciones SVG diminutas también reproducidas; topbar geometría/estilos idénticos; no equivale a aceptación visual |
| WebKit |BLOCKED_ENVIRONMENT; navegador ausente, sin descarga. Pendiente CI oficial |
| Ejecutor PDF Node/Deno nativo existente |2 PASS, Node24.22.3 y Deno2.9.6; Node=Deno1=Deno2 por modalidad |
| Paquete oficial contra base |14 archivos y manifiesto byte idénticos |
| Código histórico/servidor/SQL/cliente/auth |source-invariants.json, comparación exacta Git PASS |
| SEC07, SQL alojado, respaldo, producción, CI oficial |NOT_RUN, fuera de este bloque |

No se suman ejecuciones repetidas como pruebas nuevas. Los builds negativos son parte de los42 casos, no cinco suites adicionales. Las48capturas corresponden a24pares, no48escenarios. Studio compilado añade1validación de aislamiento, separada de32casos.

## Reproducción con procedimientos existentes

- `node node_modules/vitest/vitest.mjs run src/design-system/primitives.test.tsx src/design-system/impact.test.ts src/design-system/buildBoundaries.test.ts src/documents/architecture/contracts.test.ts src/auth/PersonalHome.test.tsx` (no se repitió íntegra tras el último caso: solo los5 del adaptador).
- `npm run typecheck`; `npm run build` con configuración pública y flags privados originales, sin cambiar env files. Builds secuenciales si comparten dist.
- `node node_modules/vite/bin/vite.js build --config vite.studio.config.ts --outDir /tmp/bt-visual-studio-build --emptyOutDir`.
- Reutilizar harness original en loopback5204(base exacta con scaffolding de comparación) y5205(candidato); `NODE_PATH=/tmp/biomotors-browser/node_modules node scripts/verify-visual-architecture.cjs`. Ruta Playwright corresponde al entorno ya preparado; no reinstalar por rutina.
- `python scripts/verify-visual-parity.py` conserva el FAIL estricto actual. Recibo reemplazado aun al fallar, RGB decodificado; no usar hashes PNG como sustituto del pixel diff.
- Studio build servido en5206 con Vite preview; `NODE_PATH=/tmp/biomotors-browser/node_modules node scripts/verify-studio-build.cjs`.
- `PATH=/tmp/bt-pdf-ci-runtimes/node_modules/.bin:$PATH DENO_DIR=/tmp/bt-pdf-ci-deno-cache DENO_TLS_CA_STORE=system BT_MPF_EVIDENCE=/tmp/bt-visual-evidence/pdf node scripts/verify-multipunto-pdf-runtime.mjs` (ejecutor original intacto).
- `node scripts/package-multipunto-final.mjs /tmp/<salida-nueva>` según --help/contrato original; salidas base/candidato aisladas, comparadas byte a byte. Los comandos exactos y entorno están en logs; no instalar paquetes generados.

Para WebKit en CI usar el mismo ejecutor con BT_VISUAL_BROWSER=webkit y runtime oficial instalado. El helper existente distingue ausencia local de runtime de un PASS; CI debe exigirlo. No se añadió workflow ni fallback público. Los resultados sirven para revisión independiente, no aceptación oficial.
