# BT-VISUAL-ARCHITECTURE-01 — candidato de revisión

Fecha de continuidad: 28/11/2026, Chile. Base exacta `758415f56a8799ecef56fab31098dff7706d5616`, main. Identidad del candidato, árbol e inventario verificables en CANDIDATO.json de la entrega privada; no se incrusta el propio SHA en los archivos que lo determinan.

## Resultado y alcance

Se implementan dos separaciones piloto (AppShell y WorkshopHome), un Design System compatible con R2, Studio aislado, contratos PDF versionados con adaptador exclusivamente de laboratorio y clasificación conservadora de impacto. No es una reescritura general de los módulos existentes. Los repositorios, Auth y todos los archivos server/SQL, renderizadores, políticas y recuperación permanecen byte a byte en la base. No hay integración oficial ni aceptación visual/comercial por este informe.

Estado: **CANDIDATE_FOR_INDEPENDENT_REVIEW_WITH_LIMITATIONS**. Función, geometría, estilos observados y compilaciones focalizadas PASS. La comparación RGB estricta NO es PASS global: 23/24 pares exactos, un par móvil con 15 píxeles distintos en bordes SVG; controles base contra sí misma también presentan variaciones diminutas. No se aplicó tolerancia, máscara ni actualización de referencia. WebKit: BLOCKED_ENVIRONMENT. Ambas limitaciones requieren revisión; no se declara equivalencia visual integral.

## A — Separación conservadora

AppShell mantiene su API, navItems, banderas, orden de callbacks y scroll. useShellState conserva exclusivamente menús, referencias y atajo Ctrl/Meta+K. AppShellView recibe props, navegación y flags resueltos, sin importar Auth, SDK o repositorios. WorkshopHome conserva su frontera pública; useWorkshopHome contiene literalmente el efecto, validaciones del contrato servidor, guard de doble envío, UUID de reintento, elección autorizada y descarte por cleanup anteriores. WorkshopHomeView contiene presentación y callbacks tipados; Full visual no otorga elegibilidad. El borrador/control DOM no se remonta por cambiar de pestaña del shell en el escenario probado.

No se cambia cómo el controlador decide el taller o sesión, ni se añade caché. Las pruebas de UI usan RPC sintética estricta y el hook real, no Supabase ni cuentas reales. Otros módulos permanecen con su arquitectura anterior hasta migraciones explícitas.

## B — Design System R2

Se centralizan los ocho tokens bt existentes y las dos fases originales de sombra sin alterar su posición de cascada. Tipografía/base/foco equivalentes usan variables. tokens.ts expone nombres semánticos e inyección del resolvedor, sin valores literales duplicados ni dependencia de DOM. Button, Surface, StatusMessage y SectionHeading conservan nodos nativos, atributos y clases, sin inferir capacidades de dominio. El botón de formulario conserva su submit implícito.

personalSurface.css es la copia exacta de la hoja personal anterior; auth/personal.css conserva la ubicación pública como import de compatibilidad. Permite usar presentación sin introducir Auth en Studio. No se migran indiscriminadamente todos los literales CSS ni se cambian logo, multipunto, R3 o PWA/Android.

## C — Studio de laboratorio

Se reutiliza vite.harness.config.ts sin modificarlo y su patrón HTML+shim. Entrada design-studio.html separada, fixtures sintéticos: roles propietario/mecánico, Básico/Plus/Full, carga/elegible/propio/bloqueado/error/no disponible, tamaños reales en iframe y catálogo de tokens. El PDF es un borrador sintético inmutable recuperado de una entrega anterior verificada, no un generador limpio desde navegador. La UI solo registra acciones sintéticas en memoria.

CSP sin red externa, form-action none; HTTP del navegador se restringe a GET loopback, sin cookies ni almacenamiento. El visor nativo Chrome necesita recursos internos exactos chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai y chrome://resources, permitidos explícitamente en la prueba; no son endpoints de negocio. Se comprueba una conexión externa denegada antes del routing. No hay ruta pública de la app, sesión, SDK ni inclusión en bundle productivo. Build guard inspecciona módulos realmente compilados, no solo flags.

## D — Contrato documental, motores congelados

BT-DOCUMENT-CONTRACT-1 separa InspectionModel, TemplateDescriptor, assets con SHA256, RendererPort y Artifact. El adaptador tests/architecture/legacyPdfAdapter.ts es SOLO laboratorio sintético/borrador, delega al renderer vigente intacto, valida modelo, descriptor, snapshot y assets y toma copias antes del primer await. No añade permisos. No es una nueva ruta documental ni se importa desde producto o Studio.

Se demuestra identidad binaria Node24.22.3=Deno2.9.6 primera=Deno segunda en borrador y definitivo mediante el ejecutor existente, y paquete oficial de14archivos idéntico a la base. Modelo, plantilla, fuentes, política y scripts fijados por hash permanecen originales. [Propuesta futura](PDF_VERSIONADO_PROPUESTA.md) explica por qué mover un archivo fijado por hash requiere versión/política/paquetes/pins nuevos y autorización separada. No se implementa PDF compacto ni se regenera ningún original.

## E — Validación proporcional sin automatización productiva

El AST/grafo real sigue imports TS/TSX, dinámicos literales y CSS. Fronteras de presentación rechazan SDK/Auth/repositorios, imports irresolubles/calculados y operaciones ambientales como fetch/Storage. El plugin Vite impide Studio/laboratorio/herramientas en producto y Auth/servidor/SDK en Studio. No es un sandbox general para JavaScript adversarial: nuevas APIs, aliases y generación requieren mantener las reglas y controles existentes.

El clasificador devuelve unión de comprobaciones y escala cambios mixtos, desconocidos, tests/harness, import cruzado, renderer/assets y seguridad. No ejecuta suites, migraciones ni despliegues y no sustituye CI histórica. [Matriz y uso](VALIDACION_IMPACTO.md). Para este bloque las comprobaciones se ejecutaron de forma independiente, con paralelismo cuando no compartían directorio de salida; los builds del producto con salida común fueron secuenciales.

## Procedimientos reutilizados

Aplicadas BT-PROCEDURE-REUSE-01 y DTK-PROCEDURE-REUSE-01. Toolkit consultado en commit `789814169d070c581535015b94a9ce45b78e8c31`, árbol `f91fdc0e06cf642364a808fef569f76708429b06`: README, AGENTS, metodología, testing, DTK-ERR-056, DTK-ERR-062 y DTK-CI-FALLBACK-01. Fuente: Danielsanchezdesarrolador/development-toolkit, según recibo de consulta. No se publicó en fallback público ni se solicitó ejecutar CI privada conocida históricamente como limitada por facturación.

Reutilizados Vite harness, vitest, Playwright del entorno, verificador multipunto nativo, paquete oficial y transferencia DTK-ERR-056 con índice Git aislado y readback remoto. Fixture/PDF de la entrega privada CI-FIX-01: commit4a6f4584a978e78c1a7e64d86568944fbd5a9e1e y provenance.json. Las herramientas nuevas de AST/impacto y fronteras son necesarias para los bloques C/E, capacidades no presentes en esos procedimientos; no sustituyen procedimientos de instalación, respaldo o recuperación. No se instalaron dependencias ni navegadores.

## Errores encontrados y solución reutilizable

- Vite dev no sirve una entrada ../ fuera del root del harness: se utiliza shim dentro de tests/harness, patrón existente.
- Postbuild rechazaba el primitive nuevo aunque Vite lo aceptaba: misma excepción explícita y mínima DS en ambos controles; no se relajó la exclusión de features.
- Un focus programático tras ratón no activa focus-visible: test usa navegación por teclado. El breakpoint se comprueba por visibilidad real, no se presume768px.
- Un evento request precede al callback de route: el test espera también observación efectiva para liberar la respuesta retenida; conserva la prueba de doble envío.
- PDF viewer Chrome carga recursos internos después de ready: la prueba espera captura/visor y verifica red al final; permite solamente los dos orígenes internos precisos.
- ImageChops sobre RGBA podía dar falso negativo por alpha cero: se corrigió a RGB exacto; el recibo siempre se reemplaza también en FAIL, evitando un PASS antiguo. El FAIL actual se conserva; el control base/base aporta evidencia de ruido de rasterizado, no lo transforma en PASS.

## Riesgos y pendientes

Revisión visual del titular/DT y WebKit pendientes. CI oficial no ejecutada ni modificada. Studio es herramienta local aislada, no portal a desplegar. Los hooks reales se prueban con contratos sintéticos y fuentes conservadas, no con permisos alojados. La clasificación es conservadora pero no demuestra seguridad de código arbitrario. Futuras extracciones deben ampliar negativos y seguir los gates existentes. El propio cambio de CSS global exige revisar consumidores aunque los pilotos pasen. MP-V2-3 y recuperación45/45 siguen como evidencia histórica, no nuevos resultados productivos. Producción, GATE4, épocas, RLS, créditos, cuotas, servicios diferidos y Auto-Deploy no se tocaron; no se verificó su estado remoto actual por no intervenir infraestructura.
