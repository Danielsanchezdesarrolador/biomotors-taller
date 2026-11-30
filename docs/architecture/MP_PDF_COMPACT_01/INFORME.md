# MP-PDF-COMPACT-01 — candidato funcional aislado

30/11/2026. Base oficial `911f6fe073b5d1bae4add5b7385e624ce515644e`. No instalado, no aceptación visual/productiva. Orden Toolkit e82b5883940dc01341a24bb1b9e24c9f928b83f6 consultada junto con índice permanente, plan ZD, AGENTS/agent/roadmap y ANTIPATRONES.

## Diagnóstico y solución

Corporate MP5 agrega páginas para observaciones, seguimientos, metadatos y trazabilidad. Reducir su paginado en sitio alteraría el contrato de un motor/política histórica. Se congelan esos archivos y se copia únicamente su composición multipunto a un nuevo motor `BT-MP-COMPACT-1`, política `MP-V2-6-COMPACT`. Cada borrador/definitivo nuevo de esta versión tiene exactamente una página A4. El borrador conserva marca de agua y el definitivo identificación emitida. Cabecera, grilla34/familias/colores/X y logo mantienen la geometría aprobada. No se modifican las otras tres familias Corporate.

El espacio inferior ofrece prioridad legible si cabe; si los nombres no caben, muestra cantidades y remisión explícita al expediente. No se recortan notas para fingir completitud. Las notas extensas, seguimientos, registros adicionales y trazabilidad completa de la captura quedan en el snapshot inmutable de ESA emisión, no en una consulta mutable de la inspección actual. Se expone mediante lectura autorizada `bt_mp_record` y UI del expediente. Se conserva historyDigest/historyCount; el historial completo de cambios de la inspección permanece en las tablas anteriores: el DTO no inventa una copia de todas las versiones históricas fuente.

El PDF contiene documento/OT/revisión/fecha y metadata de snapshot/política. No incorpora anexos ni páginas de trazabilidad redundantes. No cambia orden, cierre, cuota, crédito ni decisión comercial.

## Arquitectura D/E y compatibilidad

Frontend V2 es el default. Flag candidato `VITE_BT_MULTIPUNTO_COMPACT_ENABLED` sólo selecciona endpoint3 cuando también V2 está habilitado. No se activa. V3 usa wrappers SQL específicos y nuevo endpoint `bt-multipunto-documents-v3`. La selección de política6 exige cohorte privada del servidor con enabled+record_ready+recovery_ready y todas las guardas Corporate anteriores. V2 sin ese contexto conserva política5 para nuevas capturas. El crédito vigente encontrado por el algoritmo original prevalece: un crédito5 se promueve con5, sin gastar otro para cambiar de diseño. Un crédito6 puede recuperarse por V2 únicamente después de ampliar su dispatcher.

El trabajo autorizado fija motor/snapshot: ningún cliente solicita un PDF limpio o una política. La lectura del expediente delega en bt_mp_read, con JWT, tenant, plan, sesión y limitador existentes; comprueba además su privilegio EXECUTE para respetar la barrera administrativa. No hay fallback local ni notas obtenidas de la fuente actual. Cache documental, URLs y respuestas antiguas se invalidan por los fences anteriores.

Se agregan registro6, captura específica, trigger de sellado y wrappers; dos funciones privadas de dispatch se actualizan con MD5 de fuente esperada. No se altera public.bt_mp_complete, reservas comerciales, créditos, RLS histórico, ACL/GATE4, epoch4, ZIP3 ni bucket. El snapshot sigue MP-SNAPSHOT-2/PG17. Las políticas1–5, C2 y motores históricos permanecen byte a byte. SQL y ambos paquetes Edge son candidatos de revisión, no instalaciones.

La tabla compact_rollout amplía recuperación de18 a19 tablas sin nuevo bucket. Verificadores nuevos aceptan6 y composición anterior; fuentes antiguas no se editan. El parche del ejecutor operativo es exclusivamente privado, fuera del árbol del producto. Su base física deberá contrastarse antes de instalar: las pruebas presentes no acreditan instalación/recuperación física ni sustituyen aquel preflight.

Clasificador existente: informe `evidence/impact.json`, escalamiento pinned-pdf, security-or-domain, studio, test-harness y tooling; unknown no se trata como inocuo: SQL/paquetes/generadores nuevos se revisan manualmente como dominio+política+recuperación. Se añaden dependencias documentales explícitas, sin debilitar reglas. Justificación: SQL fija elección y lectura inmutable; Edge necesita nuevo motor y contrato3; recuperación necesita política6 y tabla19; frontend ofrece el expediente. No hay otra intervención de infraestructura.

## Resultados efectivos

- PostgreSQL17 aislado network-none y handlers HTTP reales con Storage sintético:9 grupos PASS. OFF/readiness, sin/conlogo, borrador/final un crédito/consumo, promoción V2 de6, lectura histórica5/6, rollback cohorte, sesión/tenant/ACL, concurrencia observada en dos conexiones, identidad de reintento, JSON estricto, parcial34sinrevisar y denegación Básico sin nuevos snapshots/consumos.
- Cuatro muestras HTTP:1A4,34componentes,26X de estados9OK/9atención/8inmediato/8sinrevisar; marca borrador obligatoria, final limpio, logo proporcional, IDs/pie/cajas sin desbordamiento. Parcial34sinrevisar: borrador1A4, ningunaX; final vacío sigue denegado por el contrato anterior.
- RGB estricto cabecera+datos+grilla frente a motor5 congelado con idéntico modelo sintético:0canales distintos con/sinlogo, tolerancia0. Pie compacto cambia deliberadamente; no se actualizan referencias anteriores ni se oculta su evidencia histórica.
- Node24.22.3 y Deno2.9.6 nativos:5muestras×dos ejecuciones, igualdad SHA256 con originales HTTP y entre runtimes; incluye histórico5. Sin red ni unsafe-proto.
- Recuperación incremental pura:19tablas, roundtrip COPY y manifiesto exacto, inventario4buckets, compatibilidad12/17/18 y rechazo de pin alterado. Sólo datos sintéticos existentes y funciones puras extraídas por AST del ejecutor privado; no CLI operacional, pg_dump, backup, restore físico ni lock.
- Chromium Playwright1.65.1 escritorio1440/móvil390: expediente34notas completas, respuesta obsoleta descartada ante cambio de autoridad, cero escrituras comerciales; Studio4muestras sin tráfico de negocio.
- TypeScript, build/postbuild y configuración candidata privada en raíz equivalente `/opt/render/project/src`:PASS. Paquete dual generado dos veces: manifiestos iguales. Deno check de ambos bundles:PASS con dependencias previamente cacheadas.
- WebKit2388:BLOCKED_ENVIRONMENT, runtime ausente; sin descarga/reintentos. Workflow manual preparado mediante DTK-CI-FALLBACK-01 para futura integración autorizada, no ejecutado en GitHub. CIoficial no ejecutada.

## Incidentes conservados y solución reutilizable

La guarda MP_IMMUTABLE rechazó sustituir la política6 ya insertada al corregir el primer texto del pie: se conservó el fallo y se preparó un nuevo laboratorio efímero desde los fixtures oficiales, sin apagar la guarda. La preparación inicial usó un nombre GUC erróneo; se reutilizó el exacto `bt_multipunto_pdf.external_barrier=verified` del procedimiento histórico, sólo en la instalación sintética.

El test de concurrencia inicialmente supuso respuesta JSON idéntica: el contrato devuelve additionalUnits sólo en la primera reserva. Se comparan identidades persistidas (job/credit/snapshot/document), no se modifica el servidor. Los labels PDF conservan overrides aprobados (p.ej. Luces de neblinero); el verificador comprueba esos nombres exactos. Un puerto Studio ocupado sirvió la muestra anterior: se usó el puerto asignado de la instancia propia, sin cambiar referencias. Estos intentos/logs permanecen como diagnóstico, no PASS ocultos.

## Riesgos y pendientes

Validación visual del titular y WebKit oficial pendientes. No hay prueba de swap alojado, SLO bajo tráfico o desaparición de isolates antiguos. El expediente completo requiere UI nueva y lector3 antes de habilitar cohorte; clientesN-1 no adquieren esta UI por arte de magia. Versiones viejas del binario sin soporte6 no son rollback seguro tras emitir6. El resumen muestra conteos cuando los textos críticos exceden espacio; el expediente debe permanecer accesible bajo permisos vigentes. No garantiza acceso después de revocar autorización ni revocación de archivos ya descargados legítimamente.

INSTALL_READY=false. Revisión independiente, compatibilidad del esquema/guardas alojados, políticas, pins físicos, propagación y autorización de instalación siguen siendo gates futuros. No producción, flags, despliegues, backups, SEC07 ni push oficial.
