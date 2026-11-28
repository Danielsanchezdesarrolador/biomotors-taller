# Validación focalizada

Todos los PDF son sintéticos, con la misma entrada de trabajo conservada de la validación anterior. El código base6a12138 reproduce el fallo; la entrada no se modifica para satisfacer la comparación. No repetir SQL ni las14 pruebas del bloque anterior: solo se ejercitan renderizado, runtimes, empaquetado y compatibilidad de fuentes.

| Caso | Resultado real |
|---|---|
| Base Node, dos ejecuciones | PASS repetibilidad, SHA `19c75f8d2d0c7917b3145d1d1f1beee4a71a3573040261018da969701966be3c` draft. |
| Base Deno1/Deno2 | Iguales entre sí: `1c7916590e96e1b1f138e02a74bcfb27f9e5941c0a76db010c05546a59ca0804`; distintos de Node: fallo reproducido. |
| Objetos antes | Metadatos/orden/fuentes idénticos; un stream de fecha distinto. Fecha visita y número iguales, fecha emisión contiene U+00A0 solo Deno. Raster de primera página idéntico; diferencia en anexo. |
| Corrección draft Node/Deno1/Deno2 | PASS, los tres SHA `19c75f8d2d0c7917b3145d1d1f1beee4a71a3573040261018da969701966be3c`. Node permanece igual al aprobado. |
| Corrección final Node/Deno1/Deno2 | PASS, los tres SHA `e15c45c0c103cff76311369441804906db506d3bf778012c6c77d89bb8f69f27`. Node permanece igual al anterior. |
| Renderer Deno nativo | 2 PASS: identidad estricta/repetibilidad de ambas modalidades/A4; rechazo de políticas y assets incorrectos. |
| PDF/bbox/raster reales | PASS: 34 componentes, cuatro estados con X en sus celdas, sin X no revisado; BORRADOR solo draft, todas las páginas A4. Objetos/metadatos y rasters Node/Deno idénticos. |
| Paquetes | 14 archivos, dos builds, manifiestos y bytes reproducibles. Deno check y 3 tests nativos entrypoint OFF503/sin bytes documentales, READ ON/WRITE OFF y negativas HTTP PASS; SDK real con fetch sintético estricto, sin tráfico alojado. |
| Histórico | Hashes de motores/políticas/plantillas anteriores sin cambios; nuevo registro separado, nunca sobrescritura. Bytes Node aprobados preservados en ambas modalidades. |
| TypeScript/sintaxis/diff | PASS según recibos. Sin build/despliegue frontend: ninguna dependencia modificada. |
| CI oficial nueva | NO EJECUTADA: integración bloqueada por falta de verificación administrativa actual Auto-Deploy OFF. El job oficial anterior sigue failure; no atribuirle estos PASS locales. |
| Producción/barrera/pins | NO EJECUTADO/NO ACREDITADO, no versiones instaladas ni reapertura por este bloque. |

Reproducción: con Node24.22.3 y Deno2.9.6, `BT_MPF_EVIDENCE=<salida-con-worker.json-y-draft.pdf> node scripts/verify-multipunto-pdf-runtime.mjs`; DENO_DIR temporal, CA de sistema y registro npm permitido; no flags inseguros. El runner ejecuta ambos runtimes, conserva ocho PDFs y deno-identity.json/node-identity.json con hashes por separado. Para diagnóstico: inspect-multipunto-pdf-objects.mjs sobre los PDF; verify-multipunto-ci-identity.py usa las carpetas before/before-final/after del paquete. El artefacto SQL original se conserva como entrada histórica sintética, no se reautoriza ni se crea consumo en estas pruebas de renderer.
