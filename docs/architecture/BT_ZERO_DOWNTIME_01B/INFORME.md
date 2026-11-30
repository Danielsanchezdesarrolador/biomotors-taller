# BT-ZERO-DOWNTIME-01B — coexistencia aislada

30/11/2026. Base oficial integrada `03278f8cd9791e1ae5d0640e3edf87f0b472dc09`. Orden vinculante Toolkit `142a59ac0fd90334f36c2b6c1c79d38e4180a44c/06-evidencias/BT-ZERO-DOWNTIME-01/INTEGRACION_ZD_B.md`. Candidato únicamente de laboratorio, sin despliegue ni autorización productiva.

## Integración oficial previa

Se reutilizaron los objetos exactos ya reconstruidos: Compacto9fa6e77f295a14abed1f33de3b5e977975a9094f/árbol8879948fce570a640729e3de8cc987727f30698f y ZD-A6705bfa1ccc328cd1cab06a13a43b7f636631d8d/árbole214580f40df76e5ab1c3357479fbf77c072a2b8. Se confirmó identidad de objetos y se conservó su evidencia previa; no nuevas descargas/reconstrucciones ni suites por transferencia.

Commit03278f8cd9791e1ae5d0640e3edf87f0b472dc09, árbold9295d11b1772fc2743a742a8d964950b14bd4aa: descendiente del Compacto, exactamente seis cambios documentales ZD-A, cero cambios de producto respecto del aprobado. AGENTS/agent/roadmap conservan ambas anotaciones; los tres documentos ZD-A nuevos son idénticos. Push normal fast-forward desde911f6fe, autorizado expresamente. Confidencialidad de todos los paths y bytes de delta comprobada; ejecutor/parche privado fuera del árbol. `.env.example` y propuesta pública histórica RECOVERY_POLICY_3.patch ya existían y permanecen exactos; las cadenas BEGIN PRIVATE KEY de tests negativos no son claves reales ni deben confundirse con secretos nuevos.

Gate Render: recibo directo autenticado de DT en la orden fijada, autoDeploy=no/trigger=off; se reutilizó el procedimiento histórico de atestación externa. Codex no tiene conexión Render y no realizó una consulta ni modificación independiente. HEAD se contrastó inmediatamente antes de push. Aprobación visual2/2 reportada por titular, distinta de instalación/aceptación productiva.

CI y WebKit se documentan por identificadores y estados efectivos en los recibos de integración anexos. No deducir éxito de un workflow aún en curso. El job WebKit142010656383/run46464858144 terminó SUCCESS sobre03278f8; el workflow fijado exige nativo2388 y verificador exacto. Artefacto15400242816 tiene digest GitHub sha256:b92cab8d225418a79c80e4ca95dbea66ed8cbd509fcf928bea3b70e177251a76. Su descarga fue rechazada403 en el almacenamiento Azure de Actions: digest reportado, bytes no auditados localmente. No reintentos ni cambio de red; enlace oficial permite revisión independiente.

## Reutilización y alcance nuevo

Se consultaron AGENTS, agent, roadmap, ZD-A, plan oficial, Toolkit EVIDENCE-INDEX y ANTIPATRONES. **Cada procedimiento exitoso se reutilizará no se ocupará probando otro, si uno sirve se ocupará nuevamente.** Se reutilizan preparación PostgreSQL17 network-none, fixtures de Multipunto/branding, SDK sintético con handlers reales y SQL real, bundler nativo y composición pura de recuperación. Los nueve grupos aprobados del Compacto no se reejecutaron localmente; sus recibos permanecen enlazados.

Único ajuste al preparador: aceptar el directorio de evidencias del caller en vez de fijarlo al expediente anterior. No cambia SQL, bootstrap, imagen, permisos ni instalación. El resto del delta es harness, gate puro de laboratorio y documentación. No se modifica ningún módulo de producto, migración, política o renderer.

## Matriz N/N-1

N-1: servicio congelado exacto de911f6fe, blob10bc9715f960efc7fa707a17bd56126ab7e4efc6, SHA25641438bcab80911a735f2258342ed73e1574a5b6a3f102737736281fadb4540be. El bundler sustituye únicamente ese archivo; handler/dependencias históricos no cambiaron. N: servicio integrado03278f8. Clientes: contratos HTTPV2/V3 reales en los handlers; endpoint3 ausente en N-1 representado como404, sin fallback. No es prueba física de PWA cacheada ni Android instalado.

| Servidor | Cliente | Cohorte | Resultado observado |
|---|---|---|---|
| N-1 | V2 | OFF | MP5, borrador confirmado, una unidad |
| N-1 | V3 | OFF | 404 sin fallback ni consumo |
| N-1 | V2/V3 | ON solicitada | Rechazo del gate antes de activar |
| N | V2 | OFF/ON | MP5, una unidad |
| N | V3 | OFF | MP5, una unidad |
| N | V3 | ON válida | MP6, una unidad |

Ocho grupos nuevos PASS (ver coexistence-results.json):
1. Readiness rechaza workers antiguos, ausentes, duplicados, generación errónea, vencidos, UI sin expediente y recuperación18antes de activar.
2. Matriz anterior de ocho combinaciones y denegaciones sin fallback.
3. Trabajo MP5 reservado antes de expansión: retomado/promovido desdeV3 después de activar; mismo crédito, política5, un consumo.
4. TrabajoMP6 dirigido intencionalmente a un isolateN-1:503MP_POLICY_MISMATCH, cero consumo; recuperado porN y convertido porV2 ampliado, mismo crédito y un consumo. El N-1 sí lee el original6 ya archivado byte a byte: lector de bytes compatible no implica renderer compatible.
5. Llegada de workerantiguo: cohorte pasaOFF, se retienen trabajos6 y originales5/6; nuevas reservasV3seleccionan5, no se borran referencias.
6. Revocación de sesión DURANTE lectura de Storage: segunda autorización bloquea bytes401; restituida sólo la sesión sintética, original idéntico.
7. Intercalado determinista durante archivo6: callback de lectura cambia cohorteOFF y reserva nueva5 mientras final6 está en curso; final conserva snapshot/crédito6 y consumo único. Es concurrencia de ciclo de vida en handlers y PG reales, no ensayo de propagación alojada ni carga simultánea de proveedores.
8. Info5 mostrada antes de cambiar cohorte a6: prepare obsoleto409MP_SOURCE_CHANGED sin consumo; nuevo intento explícito con info actualizada obtiene6.

GATE4 cuerpos/ACL y todas las políticas permanecen iguales antes/después del laboratorio. TypeScript y sintaxis del runner/preparador comprobados. La recuperación incremental pura se aplica sólo a nuevas filas coexistentes5/6:19tablas, formatos12/17/18 compatibles, COPY roundtrip y manifiesto exacto, restauración de cuatro objetos sintéticos en memoria con readbackSHA256. No backup real, pg_dump, recuperación física ni contacto productivo. Verificador/ejecutor privado no se publica en el producto.

## Gate del laboratorio y límites

`tests/zero-downtime/readiness.ts` es función pura y NO un servicio de descubrimiento productivo. Exige inventario no vacío, identidad de fuente, generación actual, heartbeat≤30s, protocolos2/3, capacidad de render6, expediente disponible y recuperación19. El caller valida antes de habilitar cohorte; los negativos verifican que no se escribe enabled antes de pasar. La llegada del viejo exige revocar nuevas admisiones y conservar compatibilidad en lectoresN.

Una lista declarada por el propio cliente o un booleano del navegador no acredita retiro de isolates. La prueba demuestra por qué es necesario acreditar todos los workers ampliados: el viejo falla503si recibe trabajo6. No se agrega autodetección alojada ni router productivo en este bloque. Si el proveedor no puede acreditar propagación/retirada, **STOP**, mantener cohorteOFF y reutilizar la ventana/barrera histórica únicamente con autorización posterior. No habilitar6 confiando sólo en que la UI o una región respondió200.

No se midieron los SLO de ZD-D, ni un swap real Edge, disponibilidad global, concurrencia de despliegues en regiones, PWA/iPhone/Android físicos, fallo de host o sustitución de ejecutor físico. No se declara cero downtime ni readiness de instalación. ZD-C/D y preflight alojado vigente siguen pendientes. INSTALL_READY=false. Auto-Deploy no modificado; sin producción, SQLalojado,Edge/Render,flags,locks,gastos,respaldosreales,SEC07 o force push.

## Procedimiento reproducible

En checkout exacto del candidato, con dependencias/runtimes ya acreditados e imagenpostgres:17 existente:

```sh
BT_MPF_LAB=bt-mpf-branding-delta-48001 BT_PLAN04BC_EVIDENCE_DIR=/tmp/bt-zdb-evidence/setup bash scripts/security/prepare-multipunto-compact-lab.sh
BT_MPF_LAB=bt-mpf-branding-delta-48001 BT_BRANDING_DELTA_EVIDENCE=/tmp/bt-zdb-evidence node scripts/zero-downtime/run-coexistence.mjs
node_modules/.bin/tsc --noEmit
```

El preparador se niega a reemplazar un laboratorio existente. No usar estos comandos contra servicios alojados. El runner sólo permite nombre sintético bt-mpf-branding-delta-*. Los resultados aprobados del mismo lab se reutilizan durante continuación, sin repetir casos. Para nueva ejecución usar un directorio de evidencias nuevo y fixture coherente. El expediente conserva el primer rechazo por omitir BT_MPF_LAB: guarda correcta, sin SQL. La extracción binaria/recepción de Review usa DTK-ERR-056; no archive/tar ni APIContents como sustitución de Gitpush.
