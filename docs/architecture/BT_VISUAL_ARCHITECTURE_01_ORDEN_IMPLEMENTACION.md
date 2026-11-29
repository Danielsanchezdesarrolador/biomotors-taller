# BT-VISUAL-ARCHITECTURE-01 — orden de implementación aislada

Fecha: 28/11/2026 Chile. Titular autorizó inicio tras cierre local MP-V2-3 PASS. Base funcional previa a esta orden: 0e15800cd144737b3cb2e90827b630b257c4c74b. Usar el HEAD oficial que contiene esta orden, comprobar SHA y árbol antes de trabajar. Repositorio oficial biomotors-taller, main; transferencia privada a bytetorque-review/main, directorio nuevo BT-VISUAL-ARCHITECTURE-01. No push oficial ni despliegues sin revisión y autorización posterior. No force push.

## Objetivo y alcance
Desacoplar presentación y contratos de dominio para reducir intervenciones no relacionadas. Preservar la apariencia R2 y comportamiento actual; no realizar todavía R3 ni rework móvil, ni implementar PDF compacto. El trabajo es incremental, no reescritura. La separación de plantillas no elimina por sí sola las puertas de seguridad de PDFs oficiales.

### A — Fronteras y mapa de impacto
Inventariar imports y grafo desde AppShell, styles.css, premium.css, módulos de UI, server/multipunto/renderer.ts, pdfLayout.ts, rendererV1.ts, scripts/multipunto-pdf-policy.mjs y package-multipunto-final.mjs. Identificar dependencias reales de cliente, servidor y recuperación. Extraer presentaciones piloto con props tipadas y callbacks existentes; preservar navegación, estado, consentimiento, idempotencia, roles, accesibilidad y comportamiento. Prohibir import directo de SDK/Auth/repositorios en componentes puramente presentacionales; no alterar autoridad ni persistencia.

### B — Design System
Consolidar tokens existentes (no duplicar), primitives y componentes reutilizables (botones, estados, tarjetas, tipografía y superficies) con migración piloto compatible R2. No cambiar logo oficial ni UX funcional. Compartir tokens semánticos con futuros clientes móviles sin modificar Android/PWA ahora. Mantener CSS cascade, contraste, foco, responsive y estados bloqueados.

### C — Design Studio
Entrypoint aislado y fixtures sintéticos, aprovechando harness existente y controles de exclusión; catálogo de estados/roles/viewports y PDF preview de laboratorio. Sin sesiones, secretos, datos reales, SDK de producción, writes, red operativa ni inclusión en builds productivos/públicos. No añadir ruta a app pública. Verificar aislamiento por grafo y bundles, no solo por flag visual.

### D — PDFs
Definir contrato explícito de modelo, plantilla, renderer y assets, versionado y huellas de dependencias. Mantener motores y fuentes fijadas de MP-V2-1/2/3 y fuentes que participan en sus hashes, sin reescribir políticas. Probar contrato nuevo en laboratorio mediante adaptadores que no se conecten a producción ni cambien paquete oficial ni recuperación. Demostrar compatibilidad histórica y byte-identidad de fixtures deterministas Node/Deno; registrar qué depende de hash de código completo y dónde sería necesaria una versión nueva. No afirmar que cambios PDF emitidos pueden evitar SQL/Edge/pins cuando el contrato real los exige. Diseñar migración posterior por autorización; no implementar BT-MP-PDF-COMPACT-01 todavía. No retirar observaciones de documentos.

### E — Validación por impacto
Grafo de dependencias y clasificación conservadora de diff, reutilizar scripts y suites aprobadas, no reemplazar controles por heurística. Casos negativos de cambio mixto, renderer/assets, import cruzado y cambios desconocidos deben escalar a las pruebas y puertas pertinentes. Cambios UI puros no deben tocar SQL/Edge/pins; cambios en contratos oficiales requieren revisión explícita. No debilitar CI, no introducir auto-deploy ni activar DevOps. Ejecutar en paralelo pruebas independientes si infraestructura lo admite.

## Evidencias y salida
Entregar inventario, arquitectura antes/después, decisiones, matriz de impactos, manifest SHA256, diff mínimo, pruebas focalizadas y build/exclusión de studio, accesibilidad y navegador Chromium/WebKit según alcance. Evidencia de paridad de UI R2, funciones y guards intactos, resultados reales con comandos/entorno y limitaciones. Mantener pruebas de contrato históricas necesarias cuando cambien dependencias; no repetir SEC07, restauraciones o pruebas productivas. Separar código, documentación, pruebas y recibos. Si un procedimiento anterior funciona, recuperarlo de Toolkit y fuente original; no improvisar lanzadores. CI privada bloqueada: aplicar DTK-CI-FALLBACK-01 solo con autorización y material completamente sintético no confidencial. Sin secretos, PII ni producción en entregas. Si el desacoplamiento D implica tocar hashes vigentes, dejarlo como diseño/adaptador aislado y reportar bloqueo para autorización independiente, sin cambiar alcance. Entrega candidata para revisión; no declarar aceptación ni integración.

## Pendiente diferido
BT-MP-PDF-COMPACT-01: matriz principal sin anexo repetitivo, observaciones relevantes conservadas de forma legible, borrador con marca de agua, definitivo limpio, históricos intactos. Ejecutar únicamente en bloque posterior aprobado. Mobile y R3 después del bloque visual conforme al roadmap.
