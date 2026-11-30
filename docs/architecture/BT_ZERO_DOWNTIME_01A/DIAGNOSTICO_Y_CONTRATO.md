# BT-ZERO-DOWNTIME-01 — ZD-A

Fecha: 30/11/2026. DISEÑO PARA REVISIÓN, sin instalación. Base exacta: `911f6fe073b5d1bae4add5b7385e624ce515644e`.
Orden: Development Toolkit `e82b5883940dc01341a24bb1b9e24c9f928b83f6`, `06-evidencias/BT-ZERO-DOWNTIME-01/ORDEN_INICIO.md`. Se consultaron el índice permanente, ANTIPATRONES, AGENTS.md, agent.md, roadmap.md, PLAN.md de Zero Downtime y Staging Lab. Cada procedimiento exitoso se reutilizará no se ocupará probando otro, si uno sirve se ocupará nuevamente.

## Inventario y evidencia de partida

Frontend React/Vite en Render: Auto-Deploy debe permanecer OFF. El estado alojado procede del cierre indexado de Corporate, NO de una nueva consulta en este bloque. No se acreditan aquí versiones alojadas actuales, drenaje, recuperación física ni nuevos hashes de objetos productivos.

Rutas: CP05 (cotización), Final Archive (ejecución/entrega y ZIP3), Commercial Documents, Multipunto, Branding y Owner Onboarding. Contratos RPC, políticas y objetos privados se cruzan en cada emisión: una actualización de una sola Edge sin ampliar previamente los lectores puede dejar trabajos recuperables sin motor compatible. Auth/JWT y ACL son barreras, no flags visuales. Storage contiene originales inmutables y logos versionados; no debe hacerse rollback destruyendo objetos.

MP usa protocolo2, snapshots `MP-SNAPSHOT-2/PG17`, jobs con generación/lease, créditos compartidos borrador/definitivo, ledger de confirmación y políticas1–5. MP5 `MP-V2-5-CORPORATE` SHA256 `3767de67cdd81936e7212865b84b7665933399a5975902ce3921cadbf211ceb5`. C2 branding `1d0a2e81a98a6898b2d9fc12b2c27315503faeb4faffb89ddfea0cc89a266680`. Son referencias históricas congeladas, no políticas para sobrescribir.

El cierre indexado reportó Edge CP05v33, Archivev31, Commercialv23, MPv14, Brandingv4, Onboardingv17, verify_jwt=true; epoch4 y branding activo. Recuperación vigente: composición privada de 18 tablas/4 buckets y pins49/49 reportados en su cierre. Un recibo pasado no es un preflight actual. El lock semanal ya fue liberado según DT; no se adquiere ni modifica aquí.

Dependencias fijadas: pdf-lib1.17.1, fontkit1.1.1, upng1.0.1, supabase-js2.119.0, fuente DejaVu y assets con hashes en políticas. Design Studio está aislado de sesión/repositorios reales. La clasificación D/E debe elevar cambios de plantilla a motores/políticas/paquetes y recuperación si sus contratos o referencias cambian.

## Arquitectura mínima expandir → coexistir → activar → conservar

1. Versionar por identidad semántica, no reemplazar bytes bajo una política histórica. Registrar nueva política inmutable y añadir su motor al dispatcher. Mantener todos los motores anteriores.
2. Ampliar recuperación y lectores antes de producir una sola referencia nueva. Verificar pins, esquema, exactitud y lectura de objetos nuevos/antiguos. Una nueva tabla exige alcance de recuperación explícito.
3. Añadir endpoint nuevo si el protocolo cambia. El protocolo antiguo sigue funcionando y debe entender la recuperación de objetos que comparta con el nuevo. No reutilizar flags cliente como autorización.
4. Desplegar ambos lectores ampliados antes de activar cohortes. Preparar interfaz compatible, sin activar generación nueva. Probar old-client/new-server y new-client/old-policy. Cohorte vacía es estado inicial.
5. Activación explícita en servidor por taller; señal separada de readiness UI/expediente y recuperación. JWT, plan, revocación, cuota y epoch se validan por los contratos anteriores. No activar por querystring ni control del navegador.
6. Desactivar nuevas capturas ante rollback. Conservar motores, política, lector, recuperación y referencias nuevas mientras existan trabajos/créditos/documentos que los utilicen. No bajar binario a N-1 incapaz de leerlos.
7. La eliminación de contratos antiguos es otra decisión futura basada en inventario terminal y vencimientos comprobados; no forma parte del piloto.

Las actualizaciones de fuentes SQL deben ser transaccionales, con guarda del cuerpo esperado y lock_timeout corto. No ejecutar DDL a ciegas sobre tráfico. Si el proveedor no acredita retirada de isolates viejos o compatibilidad durante propagación, no afirmar cero downtime: detener activación y usar únicamente la ventana/barrera histórica autorizada. No se ha probado aquí el swap alojado ni su disponibilidad.

## Primer caso: MP-PDF-COMPACT-01

Entrega independiente: motor `BT-MP-COMPACT-1`, política6 `MP-V2-6-COMPACT`, endpoint aditivo `bt-multipunto-documents-v3`. V2 ampliado conserva soporte1–6. Nuevas capturas V2 siguen5; V3 cohortes OFF siguen5. Un crédito vigente5 gana frente al cambio de plantilla: promoción no debe duplicar consumo para obtener6. Un crédito6 retomado mediante V2 exige ese motor en el lector V2 ampliado.

`compact_rollout` agrega una tabla privada al alcance de recuperación (19). No hay bucket nuevo. Un resumen A4 deja notas completas en el snapshot inmutable de la emisión, disponible mediante lectura autorizada `bt_mp_record`; no se sustituye por datos actuales. La protección administrativa del RPC bt_mp_read también debe cerrar esta lectura nueva. Los otros tres diseños Corporate y ZIP3 no cambian.

## SLO propuestos fijados antes del futuro ensayo ZD-D

No son mediciones ni aceptación. Ensayo sintético mínimo: 15min, ≥500 solicitudes elegibles, dos clientes/versiones, dos talleres, concurrencia5, swaps en emisión y lectura, estados terminales conciliados. Repetir una vez sin swap para baseline; no reutilizar métricas de otro diseño.

Criterios obligatorios: cero fuga multitenant/autorización revocada; cero divergencias SHA256 de originales; cero duplicados de clave comercial/consumos; cero pérdida de snapshots/trabajos; convergencia terminal100% o pendientes identificados recuperables. Disponibilidad elegible≥99.9%, interrupción continua≤1s; p95 lectura≤750ms, guardado≤1500ms, emisión≤12s y≤1.5×baseline. 4xx contractuales se contabilizan aparte, no se esconden errores técnicos como denegaciones.

Detener ante cualquier discrepancia de seguridad/integridad, más de0.1%5xx, hueco>1s, umbral p95 sostenido60s, lease perdido o conciliación inexplicada. Medir reloj monotónico cliente, timestamp UTC servidor, identidad/generación, hash y resultado; excluir JWT, bytes de negocio y tokens de logs. Ningún resultado puede eliminarse por ser desfavorable.

## Plan B/C/D y coste

ZD-B: laboratorio efímero con PostgreSQL17 network-none y Storage sintético; mismas funciones y fixtures históricos, ampliar contratos y probar matriz N/N-1. No laboratorio permanente ni entorno público de datos reales.
ZD-C: preparar cohortes de un taller sintético, observar readiness, probar desactivación. Piloto alojado requiere autorización posterior y preflight actual, sin concederla aquí.
ZD-D: ensayo concurrente durante swap real del entorno de piloto compatible, capturando propagación/retirada y SLO anteriores. Un laboratorio funcional aislado no acredita continuidad de un proveedor alojado.

Presupuesto propuesto: ningún servicio permanente/pago, reusar Docker/runtimes/cachés existentes y DTK-CI-FALLBACK-01. Si requiere consumo externo nuevo, presentar coste y autorización antes. BT-DEVOPS, Mobile y Staging permanente siguen fuera del alcance.

## Riesgos y gates de instalación

Propagación de Edge, clientes cacheados, locks DDL y restauración de binarios antiguos son riesgos abiertos. Bajar cohorte no vuelve antiguos los trabajos ya fijados. Mantener recovery/readers durante todo su ciclo. No cambiar epoch4, GATE4 ni ACL en un supuesto fast path.

Revisión de DT → CI focalizada y WebKit → preflight alojado fresco → prueba de compatibilidad en piloto → autorización de activación. INSTALL_READY=false. No declarar cero downtime, aceptación oficial ni autorización de despliegue.
