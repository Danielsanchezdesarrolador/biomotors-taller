# BT-WORKSHOP-BRANDING-03 — DELTA-01

30/11/2026 Chile. Base exacta4406731cf129f1938e62b13743ef4800a9605cc8; entrega anterior51a70b5b52bb113c26f046320e970026fae25166. Propuesta A ya aprobada. No se desarrollaron propuestas nuevas. Estado: candidato corregido para revisión independiente, sin aceptación ni instalación productiva.

## D01 — composición compartida

La entrega anterior implementó cabecera blanca y pie sin banda: DELTA-01 corrige ese desacuerdo conforme a la instrucción vinculante actual. Header marino, acentos azules, logo del taller protagonista, separador vertical, título a la derecha. Footer marino con isotipo oficial íntegro y Powered by ByteTorque, identidad/número/revisión/página. La superficie neutra local integrada se usa solo para tinta oscura con transparencia que necesita contraste. Logos con fondo propio conservan sus píxeles. No recorte, deformación, recoloración ni eliminación de márgenes internos.

`chrome.ts` conserva una API presentacional pura; composición, wrap por palabras y contención de nombres quedan separados de autorización/persistencia. El isotipo se empaqueta en isotype.json con bytes originales exactos de assets/brand/generated/icon-192.png, SHA-256 contrastado. MP dibuja ahora realmente ese isotipo: antes se pasaba un logo horizontal y la condición del pie lo omitía. Ajustes mínimos de llamadas de pie en closing y multipuntoLayout para identificación/numeración, sin cambiar datos, filas, observaciones o grilla.

## D02 — diagnóstico causal

Referencia original intacta: four-states-historical-layout.pdf; Corporate anterior original intacto: four-states-long-final.pdf, ambos copiados desde la entrega inmutable anterior y contrastados por SHA256. Mismo MuPDF1.26.11/PyMuPDF1.26.6, escala2, configuración predeterminada, mismo rectángulo protegido(0,108,595.28,733) del test fallido original.

Reproducción exacta: **24.960 canales /14.790 píxeles distintos, máximo2**, FAIL anterior conservado. Los778 paths, colores vectoriales y posiciones/contenido de palabras del cuerpo son iguales. El histórico dibujaba PNGs con soft mask; el Corporate anterior no dibujaba ninguna imagen con alfa en la primera página. Solo embebía el horizontal que luego omitía el footer.

Experimento independiente mínimo: seis rectángulos con valores RGB y geometría idénticos, sin fuentes ni datos comerciales; variantes sin imagen, con PNG opaco y con PNG con alfa en otra zona. Opaco produce0 diferencias en vectores ajenos; alfa reproduce20.657 canales diferentes, máximo1, sin cambiar aquellos paths. Demuestra el paso de composición de transparencia/redondeo de MuPDF, no una conversión de estados ni modificación de los colores PDF fuente. No se editaron soft masks de originales ni se aplicaron máscaras de comparación.

Con el isotipo oficial **visible requerido por D01**, el motor vuelve al camino de composición con alfa: **0 canales distintos /0 píxeles /máximo0** frente a la misma referencia en el cuerpo protegido, además de igualdad exacta de paths/colores/palabras. No se añadió imagen oculta, transparencia artificial, tolerancia, referencia nueva ni ajuste del rasterizador. La página completa sí difiere por header/footer intencionalmente corregidos; sus conteos completos también se conservan en RGB_DIAGNOSIS.json. Este PASS se limita al cuerpo protegido y no declara paridad global de diseños distintos. El FAIL histórico no se convierte retroactivamente en PASS.

## D03 — continuidad

Ver CONTINUIDAD.md: distinguir instalación histórica OFF, posterior activación reportada enabled/recovery_ready/documents_enabled=true, frontendLIVE/logos versionados/Auto-DeployOFF, y ausencia de verificación alojada actual independiente en este trabajo. Corporate defaultfalse es una propuesta nueva distinta; no implica desactivar branding01 ni repetir instalaciones.

## D04 — impacto y validación proporcionada

Se reutilizan contratos D/E, Studio, clasificador y Toolkit ERR-056/DTK-CI-FALLBACK-01. Inventario añade un asset versionado; no nuevos contratos de autorización. Se actualizan solamente huellas/registros **candidatos no instalados** Corporate2/MP5. Los IDs históricos MP1–4, cabecera1 y sus motores/políticas quedan exactos. Si un preflight futuro encontrara Corporate2/MP5 alojado con otra huella, detener: no UPDATE ni sustitución silenciosa; requerir nueva versión revisada.

Para el contraste local se reutiliza el decoder PNG@pdf-lib/upng1.0.1 ya aprobado para branding. La primera validación de paquetes detectó import bare no resoluble en Deno. Se corrigieron los cuatro empaquetadores afectados con ese pin npm exacto, y dos verificadores con alias/allowlist exactos del mismo pin. No se admiten imports genéricos, no se cambian los fuentes históricos PDF, ni se deshabilitan sus aserciones de políticas. Es la única ampliación de empaquetado requerida por el delta visual.

Pruebas focalizadas ejecutadas y recibos efectivos en evidence/: 6 unitarias (contraste/isotipo/nombres y D/E),11 muestras Node/Deno nativos dos renders por runtime e igualdad SHA,33 PDF sintéticos corregidos (cuatro familias, draft/final correspondientes, logo/sin logo, horizontal/cuadrado/vertical/márgenes/transparente, nombres extensos, cuatro estados y observaciones largas), diagnóstico RGB causal,2 escenarios Chromium de Studio escritorio/móvil con8PDFs exactos, TypeScript/Studio build y comprobación de paquetes. Los datos sintéticos previos de SQL se reaprovechan y se vinculan explícitamente a la política candidata corregida; este replay visual no se declara una nueva prueba HTTP/SQL de autorización.

No se repiten los8grupos HTTP/PG, restauración18tablas, validaciones físicas/SQL, CI general ni SEC07: adaptadores comerciales, capturas/guardas SQL, crédito compartido, ZIP3, RLS, GATE4/epoch4 y recuperación permanecen byte a byte iguales a la base. Frontend productivo no cambia; solo PDFs estáticos de Studio. La exclusión/impacto se verifica por grafo y fuentes, sin repetir builds públicos/privados ajenos. Las comprobaciones Deno corresponden a los cuatro paquetes modificados; no se confunden con certificación alojada.

WebKit2388 sigue BLOCKED_ENVIRONMENT. No se intentó descargarlo, cambiar red ni consumir CI privada. WEBKIT_PREPARADO.yml prepara únicamente el job manual afectado para un destino público autorizado tras revisión/integración; no se ha instalado ni ejecutado, no se publica código privado. Falta autorización/ejecución oficial y recibo WebKit. Ausencia del runtime en CI es FAIL, nunca skipPASS.

## Instalación y límites

No nuevo SQL de esquema ni funciones: se conserva el contrato candidato anterior y se revisa únicamente el registro de nuevas huellas. No cambios en recuperación ni necesidad de actualizar su ejecutor por este delta. Cuatro paquetes documentales deberán sustituir al candidato anterior si se aprueba instalar Corporate; no reinstallbranding01, uploader, bucket, frontendRender ni políticas históricas. Debe mantenerse la barrera documental oficial durante cualquier futura ventana autorizada; ninguna se abre/cierra aquí. Validar estado actual/pins/Auto-DeployOFF con preflight independiente al instalar. No aplicar un paquete previo con huellas corregidas ni mezclar registros/bytes de dos candidatos.

Pendientes: revisión técnica/visual de PDFs corregidos y WebKit oficial. No declarar aceptación integral, INSTALL_READY ni autorización de despliegue. Sin push oficial, producción, flags, SQL/Edge/Storage/Render alojados, locks, respaldos ni SEC07. Entrega incremental por DTK-ERR-056; expediente anterior intacto.
