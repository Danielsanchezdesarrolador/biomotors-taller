# BT-WORKSHOP-BRANDING-01-DELTA-01

29/11/2026, Chile. Base exacta `dba1e293d5c5bea4ff905e2245b051ff52480eba`; base pública de continuidad `2e52353fc3d21aa1c8060299dcf3fb644b2b80d6`. Estado: **cuatro rutas conectadas y validación focalizada local PASS; revisión independiente y aprobación visual pendientes. No autorizado para activar**. SHA/árbol exactos e inventario se resuelven fuera del árbol en CANDIDATO.json para evitar autorreferencia.

## C01: integración efectiva

| Ruta real | Captura autorizada | Renderizado/archivo |
|---|---|---|
| CP05 cotización | `prepare_issue_before_agenda`: bloqueo de cotización, autorización previa, captura inmutable por request antes de recalcular payload/hash, todo en la transacción original | `issuancePortsCandidate`, PDF oficial + cabecera versionada; archivo privado original e idempotencia originales |
| Multipunto V2 | captura canónica de perfil/logo antes del hash; lectura protegida por heads; trigger sella la misma captura antes del INSERT de snapshot y aborta ante divergencia | política nueva MP-V2-4-BRANDING, motor BT-MP-HEADER-1, layout oficial congelado, draft/final y crédito compartidos |
| Ejecución | `archive_source`, captura por deliveryId dentro de la transacción autorizada, antes del render/hash PDF | BT-CLOSING-BRANDING-1 + BT-BRANDING-HEADER-1; original report inmutable |
| Constancia | comparte EXACTAMENTE la captura de ejecución, aunque se reemplace el logo entre los dos renders | mismo motor; original handover inmutable; ZIP sigue conteniendo cotización original + report + handover, sin cuarto documento |

La vista `info` MP no crea heads/referencias. Si todavía no existe head, el sellado transaccional crea la fila con ON CONFLICT y toma su bloqueo; cualquier cambio entre la captura previa y el sellado provoca MP_SOURCE_CHANGED y rollback, sin confirmar consumo. `capture_header` persistente serializa por taller y devuelve siempre la captura previa por operación. No se reutiliza una autorización comercial vencida ni se toma un logo actual para un snapshot histórico.

Los requests CP05 existentes no se reescriben. Se corrigió un reintento completado que verificaba su original mediante descarga comercial con un UUID nuevo: ahora usa la lectura interna autorizada e íntegra; la descarga pública sigue tarifada. La regresión concurrente compara revisión, bytes y contador confirmado.

## C02: propuesta visual

El logo ocupa un rectángulo acotado de la cabecera de la PRIMERA página. Mantiene proporción; no desplaza ni añade páginas. Sin logo se devuelve el PDF base sin marcador vacío. Se conserva ByteTorque y la identidad R2; no se toca la grilla ni MP-PDF-COMPACT-01. Slots exactos y fuentes SHA están en headerPolicy.json. Hay diez originales sintéticos: cotización, MP draft/final, ejecución y constancia, con/sin logo; ocho capturas de primera página. MP mantiene sus dos páginas originales de resumen/trazabilidad, las otras muestras una página. Las 220.170 posiciones RGB de la región de grilla comparada son idénticas; no se cambiaron referencias ni tolerancias históricas. El bloque de color utilizado es un PNG sintético, no un logo comercial real. **La aprobación estética corresponde al titular**.

## C03: reserva, concurrencia y conciliación

Se revoca la RPC antigua de reserva a authenticated y service_role; la nueva reserva validada solo admite service_role. El handler decodifica/normaliza el archivo ANTES de reservar; obtiene actor/sesión por la RPC de autoridad y la nueva reserva verifica en DB usuario confirmado, sesión viva y membresía administradora activa. Un usuario autenticado no puede reservar directamente ni escribir objetos del bucket.

`begin_upload` registra el comienzo bajo bloqueo antes del PUT inmutable. Las reservas expiradas sin inicio, objeto ni referencia se retiran automáticamente del presupuesto, conservando filas y auditoría. Una carga incierta NO se libera por TTL. La conciliación de esas cargas es exclusivamente de operador, sin grants API, con gates cerrados, antigüedad mínima y SHA del recibo externo de drenaje. El digest es una referencia auditable, NO prueba automática de que el proveedor drenó: el operador debe acreditar barrera, finalización de workers y catálogo según instalación. Nunca se borran objetos, versiones confirmadas ni referencias. Un objeto tardío registrado sigue contando presupuesto; los huérfanos/hash incorrectos hacen fallar la recuperación. No hay GC destructivo ni una nueva restricción comercial por plan.

## Hallazgo relacionado: sesión revocada y archivo

La regresión adicional comprobó que la RPC histórica de fuente de archivo podía devolver metadatos con una sesión eliminada del registro. Los handlers ya rechazaban el acceso en el transporte sintético; ese resultado no bastaba para acreditar la guarda SQL. El candidato SESSION añade la comprobación existente manager_for a los adaptadores privados source/document, antes de las funciones originales, manteniendo sus OID/ACL. Las CUATRO funciones públicas GATE4 y sus ACL permanecen iguales; no cambian planes, permisos, cuotas ni RLS. El commit interno service_role conserva su contrato y las autorizaciones previas; esta excepción no concede EXECUTE API nuevo. Se verificaron denegación SQL y HTTP, cierre de sesión durante readback, reintentos válidos y lecturas históricas report/handover bajo Básico. No se pretende revocar archivos ya descargados legítimamente.

## Runtimes e históricos

La prueba nativa detectó U+00A0 en fechas es-CL de Deno/ICU frente a espacio normal Node: texto visual equivalente, pero otro subconjunto de fuente/objetos y SHA. BT-CLOSING-BRANDING-1 conserva las instrucciones aprobadas y normaliza únicamente U+00A0/U+202F del formato de fecha. finalPdf.ts histórico permanece byte a byte. Los ocho PDF finales tienen SHA idéntico al original emitido por HTTP y a dos renders por cada runtime nativo Node24.22.3/Deno2.9.6. No se usa unsafe-proto ni normalización de bytes como sustituto de identidad.

El primer chequeo Edge detectó un import de codec PNG arrastrado por reutilizar el módulo decoder para sha/need. La cabecera usa ahora el SHA puro existente del protocolo MP y su propia validación de contrato; los decoders A/B no se cambian. Los cuatro paquetes pasan Deno check nativo offline con imports fijados; no se instaló nada. Motores MP1/2, layout MP, PDF CP05/cierre históricos, assets, políticas históricas y verificador MP original permanecen exactos. Del inventario protegido anterior139,134 están idénticos; cinco adaptadores/contratos cambian intencionalmente y constan en evidencia. No afirmar congelación139/139.

## Recuperación e instalación

La composición añade políticas, documentos_enabled, upload_started_at y snapshot/hash de referencias:18 tablas de recuperación frente a17 anteriores y12 MP. Se conserva el verificador MP antiguo intacto y se añade un sucesor versionado con las dos listas de políticas extendidas a MP4; el shim comprueba SHA sobre bytes normalizados LF ANTES de ejecutar exactamente esos bytes (sin segunda lectura/import susceptible de carrera) y valida captura/política/tenant/activo y unión exacta del snapshot MP. Compatibilidad12/17 y rechazo de datos alterados probados.

Se realizó pg_dump/pg_restore completo exclusivamente sintético en otra DB del contenedor sin red;18 tablas y todas sus columnas iguales,15 objetos privados de cuatro buckets y sidecars restaurados con SHA. El ejecutor semanal, sus dos patches exactos y la prueba de funciones puras se entregan SOLO como suplemento privado, fuera del candidato público. No se importó/ejecutó el CLI semanal ni se hizo un respaldo real. No certifica DR completo ni paridad de infraestructura alojada.

Ver INSTALACION_Y_ROLLBACK.md y VALIDACION.md. No hubo producción, Supabase alojado, Render, Edge, flags reales, nuevas licencias/cuentas, correo/pagos, SEC07 ni push oficial. Auto-Deploy no fue modificado. WebKit2388 BLOCKED_ENVIRONMENT; CI remota no ejecutada. No declarar aceptación integral ni autorización de despliegue.
