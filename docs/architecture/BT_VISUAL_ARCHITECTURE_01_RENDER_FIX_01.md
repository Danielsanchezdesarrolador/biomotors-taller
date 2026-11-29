# BT-VISUAL-ARCHITECTURE-01-RENDER-FIX-01

29/11/2026 Chile. Base oficial `a1473d56cebc181d2688114ed00579749523c2d2`. Incidente comunicado por Dirección Técnica: deploy `dep-dc63oit6e07s73cnh1gg`, Vite y PWA PASS, fallo posterior de verify-official-bundle.mjs:118. No se descargaron ni reinterpretaron como propios los logs remotos: el diagnóstico se reprodujo localmente sobre la fuente exacta.

## Causa confirmada

El emisor de `.vite/public-modules.json` recortaba cada ID desde la PRIMERA aparición de `/src/`. La raíz de Render ya termina en `/opt/render/project/src/`: un ID `.../opt/render/project/src/src/design-system/primitives.tsx` se convertía en `src/src/design-system/primitives.tsx`. Es una identidad equivocada de un módulo permitido; la guarda estricta lo rechazó correctamente. La referencia de DT a tokens.ts reproduce el mismo algoritmo; en el build completo ejecutado aquí el módulo afectado efectivo fue primitives.tsx.

Reproducción antes de editar: checkout exacto en `/workspace/bt-visual-render-fix-01/opt/render/project/src`, dependencias existentes mediante symlink, perfil privado equivalente de topología y endpoints/clave exclusivamente sintéticos. `npm run build` ejecutó prebuild, TypeScript, Vite y PWA PASS; falló en el postbuild/118 con exit1 y ruta duplicada. El prefijo /workspace permite trabajar dentro de los permisos; la secuencia de directorios relevante es idéntica a Render. No se escribió en /opt del sistema ni se reinstalaron dependencias.

## Corrección mínima y guardas

`vite.config.ts` delega únicamente la transformación de IDs a `relativeModuleIds(root, application)`. El adaptador pequeño `scripts/architecture/moduleInventory.ts` reutiliza `relativeModule` portable de DELTA-01, basado en la raíz real del proyecto y path.posix/path.win32. Conserva el orden de entrada y rechaza identidades fuera de raíz/vacías; no otorga permisos. El normalizador existente `paths.ts` permanece idéntico. El inventario conserva src/tests/server sin disfrazar esas identidades con un corte textual.

La región de selección y autorización de módulos en Vite es byte idéntica a base. `scripts/verify-official-bundle.mjs` completo permanece byte idéntico, SHA256 `0acf568931efcf2fc0f9bffede2ff1432240f775b320c5b5a8c993dc93c42a8f`. No ampliar expresiones regulares, añadir permisos de módulos, deshabilitar verificadores ni modificar guards. Se mantiene el rechazo de `src/src/...`, módulos DS desconocidos y rutas relativas externas. Tampoco se cambia lógica de la app, seguridad, persistencia, tokens, presentación, motores PDF o políticas.

## Validación efectiva focalizada

- 18 casos Vitest nuevos PASS: raíces Render/GitHub/Windows/UNC/file URL, rutas anidadas con src, drive/case/query, externos/virtuales/traversal e inventario tests/server; incluye DOS builds reales Vite con configuración oficial copiada a una raíz Render sintética (emisión correcta y rechazo de módulo DS no autorizado). No sumar estos dos como pruebas adicionales a18.
- 3 negativos con el postbuild REAL PASS por rechazo esperado en118: `src/src/design-system/primitives.tsx`, `src/design-system/unapproved.ts`, `../src/design-system/tokens.ts`. Se alteró solo el inventario dist temporal y se restauró byte a byte; no fuente ni whitelist.
- 3 rondas completas `npm run build` posteriores PASS: Render privado equivalente, GitHub Actions privado equivalente, Render público. Cada una incluye TypeScript, Vite, PWA, verificador del bundle y marca oscura. Exit0,143/143módulos privados canónicos y40públicos. Perfiles sintéticos adjuntos; Agenda, correo y COM preview OFF. No variables reales del servicio copiadas ni configuración alojada cambiada.
- Inventarios privados Render/GitHub: mismos143IDs. Una comprobación auxiliar inicial de todos los bytes dist encontró diferencias solo en el orden de `.vite/public-modules.json` y `.vite/visual-boundary.json`. Se comparan por conjuntos para identidad de grafo; no se cambia el orden del producto ni se relaja una guarda. No se declara igualdad binaria total de dist como contrato. Los dos postbuild completos ya habían pasado.
- 87 fuentes congeladas conservadas por SHA256. No SQL/Edge/GATE4/recuperación/PDF/Auto-Deploy/funciones diferidas modificados. No Chromium/WebKit, suites históricas, SEC07 ni despliegues en este bloque.

Runtime local Node24.22.3; los paths Windows/UNC se prueban usando el normalizador real sobre Linux, no una ejecución nativa Windows. La raíz GitHub Actions es una emulación local real de directorios, no una nueva CI pública. El perfil privado reproduce la topología de módulos necesaria para el error, con URL `.invalid` y clave publicable ficticia; no es una extracción ni certificación de las variables actuales de Render. Pendientes: revisión independiente, CI oficial y build alojado tras autorización posterior. No declarar instalación ni LIVE del fix.

## Procedimientos reutilizados y documentación

Aplicadas BT-PROCEDURE-REUSE-01 y DTK-PROCEDURE-REUSE-01. Se consultan AGENTS/agent/roadmap/checkpoints del proyecto y las instrucciones, mantenimiento CP08, catálogo y DTK-ERR-035 del Development Toolkit antes de crear el adaptador mínimo. Se reutilizan el normalizador DELTA-01, Vitest/Vite existentes, npm prebuild/build/postbuild y transferencia privada DTK-ERR-056. No nuevo lanzador productivo ni pipeline sustitutivo. La ficha existente DTK-ERR-035 recibe una adenda sobre normalización de identidad; no se duplica en otro ID. Su fuente inmutable y estado de publicación central se fijan en el recibo de cierre de entrega.

## Entrega y activación posterior

Candidato local en main, hijo de la base oficial; SHA/tree/inventario en CANDIDATO.json de la entrega privada. Diff binario incremental, snapshots y hashes reconstruyen exactamente el árbol. Informe, checkpoint y evidencia efectiva adjuntos. Solo bytetorque-review/main/BT-VISUAL-ARCHITECTURE-01-RENDER-FIX-01; entregas previas preservadas. **Sin push oficial ni despliegue.** No modificar Auto-Deploy para probar este fix. El fallo de deploy de DT no autoriza reintentos desde este bloque. Tras revisión, integración y despliegue frontend exigirán autorización posterior; preservar guards y flags vigentes. Reversión del candidato: descartar el delta antes de integrar; no hay operaciones alojadas que revertir.
