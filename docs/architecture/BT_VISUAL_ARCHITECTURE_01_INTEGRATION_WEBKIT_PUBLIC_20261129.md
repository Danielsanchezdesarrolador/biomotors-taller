# BT-VISUAL-ARCHITECTURE-01 — integración y WebKit público

29/11/2026 Chile. Estado **INTEGRATED_TECHNICAL_VALIDATION_PASS_NO_DEPLOY**.

Candidato exacto `1104b6166eb021ed1c2d920fd667550f951fa03d`, árbol `a38dc65718adf8964cf820699b28f29d0e7b9cad`, integrado por avance normal de main desde `758415f56a8799ecef56fab31098dff7706d5616`, sin rebase/force push. Commit de código/validación `256640ea59fd467503c2eb5b2498b671bd4dea7c`: candidato intacto como padre y solo9archivos adicionales de harness/metadata/workflow. API GitHub verificó1567blobs del commit oficial contra el checkout preparado;87fuentes congeladas intactas. Revisión de nuevas líneas y muestra PDF exclusivamente sintética sin credenciales/configuración sensible añadidas. No integrar ni reconstruir otros candidatos.

## Precondición y alcance

Dirección Técnica aportó lectura actual directa API Render: main, AUTO_DEPLOY=no, AUTO_DEPLOY_TRIGGER=off, CHECKED_AT2026-11-29T11:20:49-03:00, CONFIGURATION_CHANGED=false, DEPLOY_EXECUTED=false. Esa lectura del titular satisfizo expresamente la condición antes del push; no se afirma que Codex dispusiera de acceso administrativo propio. Commit de pruebas lleva [skip render] como defensa adicional, no sustituto de OFF. Ninguna llamada de escritura/instalación a Render/Supabase/Edge, SQL alojado, GATE4 o recuperación. Sin despliegue, migración, cuentas, correo/pagos ni Mobile/R3/Compact. La CI oficial activó automáticamente sus laboratorios de compatibilidad por las reglas existentes; no se despacharon manualmente suites históricas ni workflows productivos y no se modificó CI para omitir controles. No SEC07 ni respaldos/restauraciones reales.

## WebKit real

[Run46272447929](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447929), job141376149259, intento1: **SUCCESS**, todos los pasos obligatorios completados sin skip/continue-on-error. Node24,Playwright1.65.1 y WebKit nativo2388 exigidos por assertions del wrapper publicado y paso de instalación nativa SUCCESS. Reconstrucción de fuente/pins, verificador y upload SUCCESS. Fuente siempre fijada al SHA candidato, baseline758415... y los5fixtures de comparación previamente usados. El verificador exacto `scripts/verify-visual-architecture.cjs` no se modificó.

**32casos:24paridad geométrica+4navegación/borradores/accesibilidad+3funcionales/guardas+1Studio.** El wrapper exige casos reales todos PASS, agrupación exacta y48capturas; si falta alguno termina no-cero. Paso obligatorio SUCCESS acredita exit0 del wrapper/verificador y cumplimiento de esas aserciones. No es una equivalencia por Chromium. El Studio solo lee el PDF sintético existente; no nueva generación PDF.

## Evidencia y límite de acceso

[Artefacto original15314418726](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447929/artifacts/15314418726),6396903bytes, contiene runtime.json, webkit-browser.json, webkit-receipt.json, logs y48capturas nuevas. Digest SHA256 reportado por API GitHub: `c177f5bf4556dd6d20d5604604ec0659adab5836a27ead5e7e20b84392281e77`. Caducidad de proveedor2027-02-27T14:22:13Z.

**La descarga del ZIP y de logs desde este entorno devolvió403.** Un intento por recurso, sin reintentos ni cambios de red. No se recalculó localmente el digest del ZIP, no se extrajeron archivos ni se leyó el runtime/case-array crudo. El resultado32/32y exit0 se acredita por el código fijado que los exige y el SUCCESS de su paso obligatorio; el recibo propio explicita esta procedencia. No se inventan versiones patch, hashes internos de capturas ni un recibo descargado. El hash anterior procede del proveedor. Para revisión independiente, el artefacto original sigue disponible desde GitHub y permite comprobar los archivos crudos; su copia a custodia privada no se realizó por esa limitación.

Capturas RGB originales de Chromium y FAIL estricto15píxeles preservados en entrega privada anterior; no se cambió UI, tolerancias o referencias ni se reejecutó el pixel checker. WebKit32/32comprueba su contrato funcional/geometría, no convierte aquel FAIL en PASS ni acredita paridad visual integral.

## CI oficial de código

Los10workflows del commit `256640ea59fd467503c2eb5b2498b671bd4dea7c` están completados SUCCESS:

| Workflow | Resultado real |
| --- | --- |
| BT-COT-01 — Editor y documentos DEMO | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447606) |
| BT-WORKSHOP-COMMERCIAL-01 focused candidate | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447644) |
| BT-COMMERCIAL-HARDENING-01 focused CI | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447679) |
| BT-REG-02 — Capturas y recorrido DEMO | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447714) |
| BT-OFICIAL-01A — Interfaz pública y exclusión de fixtures | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447771) |
| BT-COMMERCIAL-DOCUMENTS-UX-01 focused CI | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447778) |
| BT-FLOW-01 — Recepción y continuidad DEMO | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447806) |
| Verificación ByteTorque | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447807) |
| BT-VISUAL-ARCHITECTURE-01 public WebKit validation | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272447929) |
| BT-COMMERCIAL-PLANS-01 focused CI | [SUCCESS](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/46272450779) |

No aceptación definitiva o autorización de despliegue por este documento; Dirección Técnica conserva esa decisión. Se actualiza continuidad documental por fuera del candidato histórico, sin alterar sus motores/políticas/pins ni fuentes operativas. El commit posterior solo Markdown no requiere repetir32casos ni CI de código al no cambiar entradas ejecutables; la evidencia CI se fija expresamente al commit de código anterior.
