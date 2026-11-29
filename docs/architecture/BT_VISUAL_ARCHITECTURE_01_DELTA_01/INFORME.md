# BT-VISUAL-ARCHITECTURE-01-DELTA-01

29/11/2026 Chile. Candidato revisado e incremental base: `66922a46845fd0343414162e95b442b788695271`. Base oficial: `758415f56a8799ecef56fab31098dff7706d5616`. No rebase, nueva rama oficial, integración ni modificación productiva. El commit candidato nuevo se identifica externamente en CANDIDATO.json para evitar autorreferencia.

## Diagnóstico y corrección mínima

1. El contrato escrito exigía regresiones funcionales en cambios de presentación, pero la rama presentation del clasificador solo incluía fronteras/build/navegadores. Se incorpora affected-functional-regressions explícitamente para cada presentación pura y se prueba su unión con otros impactos, sin añadir lógica a las vistas.
2. CLI e impacto mantenían inventarios distintos: cp04InspectionPdf, cp04Multipunto, multipuntoTemplate y recuperación tenían huella pero no gate documental. documentDependencies.ts es ahora la única fuente para las25dependencias explícitas: fingerprints, raíces del grafo y clasificación. Incluye fuentes/plantilla/proyección, políticas registradas, assets y licencia, empaquetador/entrada y dependencias SQL de ese empaquetador, helper offline y recuperación. La prueba AST contrasta las rutas literales de los dos generadores de política y del empaquetador ORIGINAL sin ejecutarlos. Nuevos archivos de esos dominios tienen fallback conservador; actualizar el catálogo exacto para nuevas huellas, no omitirlos silenciosamente. La lectura de un elemento exacto faltante falla; no se ignora con existsSync.

Todos esos cambios escalan a PDF_POLICY_EDGE_RECOVERY_REVIEW y conservación histórica. Además: políticas → PDF_POLICY_REVIEW; assets → PDF_ASSET_REVIEW; recuperación → RECOVERY_REVIEW. SQL conserva SERVER_SECURITY_REVIEW, scripts/workflows conservan TOOLING_REVIEW y sus comprobaciones: añadir el gate PDF no reduce los anteriores. Estos son requisitos de revisión/pruebas recomendados por un plan offline, no ejecuciones de recuperación/SQL/PDF ni autorización de servicios.

3. El plugin normalizaba IDs pero comparaba contra root sin normalizar, usando prefijo textual root+'/src/'. Una raíz Windows con barras inversas o terminador podía dejar de detectar una presentación. paths.ts centraliza identidad de raíz/módulo: separadores, dot segments, trailing root, file URL, /@fs/, unidad Windows, UNC y query/fragment de Vite. relativeModule usa path.win32 o path.posix según la identidad, no según el host de la prueba, y comprueba pertenencia por segmentos. Windows compara unidad/ruta sin sensibilidad artificial a mayúsculas; Linux conserva su sensibilidad. Siblings, escapes, raíces mezcladas y rutas relativas no se aceptan como miembros. IDs virtuales sin archivo se separan. El grafo usa las mismas reglas para imports transitivos y rechaza entradas fuera del root antes de leerlas. Fronteras de autoridad y selección presentacional son conservadoras respecto de mayúsculas.

Pruebas negativas ejecutan el hook REAL del plugin con raíces POSIX, Windows con barras inversas/trailing, unidad minúscula y UNC; comprueban que no se salte la inspección de un módulo puro ausente y que Studio no entre al producto. Un grafo Windows simulado incluye un import transitorio AUTH que debe fallar. Los cinco builds Vite positivos/negativos anteriores se repiten por cambiar el plugin compartido. Son pruebas multiplataforma simuladas EN LINUX, no una ejecución nativa Windows.

4. Se reutiliza sin cambios el ejecutor visual y missingRuntime del proyecto. Playwright1.65.1 requiere WebKit2388; no existe el ejecutable en su instalación ni en el cache anterior ya conocido. Se registra BLOCKED_ENVIRONMENT. No nuevas descargas, búsquedas de sustitutos, cambios de red ni PASS WebKit. Validación nativa WebKit pendiente de un entorno/CI oficial compatible, no ejecutada aquí.
5. No se modifica UI, fixtures visuales, referencias ni verificador RGB. Las48capturas y el FAIL estricto original siguen byte a byte en la entrega original inmutable `e48fc11edab7f13f8b58db59d7069f16648d35a2`. Se adjuntan hashes de todas y copia del par de15píxeles y recibos originales. No se repite el screenshot/pixel runner, no hay tolerancias ni goldens nuevos. La preservación de un FAIL no es un PASS visual.

## Validación focalizada efectiva

- 56 casos nuevos de clasificación/inventario/portabilidad PASS.
- 31 regresiones justificadas PASS:26 del grafo/clasificador anterior y5 builds reales Vite de fronteras. Total87casos únicos en units-final.log, tras acumular gates SQL/herramientas y negar traversal transitivo antes de lectura. No sumar rondas diagnósticas anteriores.
- TypeScript PASS, incluido nuevamente por builds. Compilaciones pública, privada y Studio PASS con las guardas anteriores; comprueban el plugin cambiado en las configuraciones reales. No se repite el build parcial ni suites UI históricas.
- CLI offline ejecutado con inventario25, sin acciones automáticas. Recibos incluyen grafo, huellas y matriz efectiva.
- Preservación SHA256 de87archivos congelados y48capturas originales PASS, comparando bytes; no es revalidación funcional histórica.
- WebKit BLOCKED_ENVIRONMENT. Chromium histórico32/PDF nativo2/paquete14 siguen SOLO como evidencia anterior, no reejecutados ni acreditados nuevamente.
- No SEC07, pruebas SQL, recuperación, generación PDF, respaldos/restauraciones, despliegue, CI oficial ni tráfico productivo.

Los tres cambios implementados afectan solo herramientas de arquitectura y sus tests; no React productivo, contratos de servidor o PDF. Se incluye registro de comandos/resultados y manifest en entrega.

## Reutilización y errores de ejecución

Aplicadas BT-PROCEDURE-REUSE-01 y DTK-PROCEDURE-REUSE-01. Se releen AGENTS/agent/roadmap/checkpoint y fichas Toolkit ya verificadas en commit789814169d070c581535015b94a9ce45b78e8c31: metodología, testing, DTK-ERR-056/062. Se reutilizan vitest, Vite/harness, npm build y missingRuntime. Transferencia adapta SOLO metadatos/allowlist del script que publicó el candidato anterior: snapshots, diff binario, índice Git aislado, raw commit, manifest, lectura remota por blob y comprobación de raíces previas. No nuevo canal ni fallback público.

Durante la recogida de evidencia se pidió inicialmente compiled-modules.json, pero el nombre del emisor oficial es public-modules.json. El build sí terminó PASS; se corrigió la copia del recibo ya generado, sin repetirlo ni cambiar gates. No se considera ese error de copia un fallo productivo. La primera ronda de55casos llevó a explicitar además la acumulación de gates SQL/herramientas; se ejecutaron esos55 afectados tras esa modificación. El guard de pertenencia también se aplica antes de leer imports transitivos fuera del root; un caso nuevo prueba los cuatro tipos de raíz. La ronda final87 revalida los tres archivos afectados.

## Entrega y límites

DTK-ERR-056 a bytetorque-review/main, carpeta nueva BT-VISUAL-ARCHITECTURE-01-DELTA-01. delta.patch es mínimo respecto de66922a4..., no un reemplazo de la entrega original. Reconstruir primero la base candidata ya verificada y aplicar delta para recuperar el árbol completo nuevo; comparar raw commit/tree, hashes, inventario y recibos. El SHA de transporte privado es distinto del candidato. Todas las raíces anteriores deben coincidir exactamente en el commit remoto.

Estado: CANDIDATE_FOR_INDEPENDENT_REVIEW_WITH_LIMITATIONS. WebKit y revisión visual original siguen pendientes. No se declara aceptación ni autorización de integración/despliegue. Producción, Render, Supabase/Edge, GATE4/RLS/cuotas/créditos/épocas, SQL alojado y Auto-Deploy intactos por este trabajo; no inspección remota de esos servicios. Compact, Mobile y R3 fuera de alcance. La clasificación es conservadora y no un sandbox de JavaScript arbitrario; nuevos mecanismos de carga deben ampliar los controles, no evitarlos. No Windows nativo disponible en esta validación.
