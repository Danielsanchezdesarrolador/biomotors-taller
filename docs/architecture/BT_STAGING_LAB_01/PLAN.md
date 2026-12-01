# BT-STAGING-LAB-01 — Laboratorio permanente de desarrollo y aceptación

30/11/2026 · SUSPENDIDO / POST-PILOTO. Existe un proyecto Supabase independiente ByteTorque Lab (Free, vacío según último readback); seguridad/configuración/instalación no iniciadas. Primera prioridad tras entrega y aceptación del piloto real Ignacio/BIOMOTORS, junto con BT-LAB-SECURITY-01 y antes de reanudar BT-ZERO-DOWNTIME-01; coordinar BT-DEVOPS-01 y R3. [Decisión vigente](../../checkpoints/CHECKPOINT_BT_PILOT_PRIORITY_20261130.md). No autoriza ejecución, contratación, publicación ni cambios alojados.

## Objetivo

Disponer de una aplicación de pruebas funcional, persistente y representativa de ByteTorque donde el titular y QA puedan experimentar, corregir y aprobar mejoras completas antes de cualquier promoción a producción. Ejemplo: cargar un logo ficticio, revisar sus variantes, emitir cotización/multipunto/informe/constancia de prueba y descargar ZIP; iterar libremente sin afectar documentos, datos, cuotas ni disponibilidad del taller de Ignacio.

## LAB-A — Arquitectura y aislamiento
- Evaluar servicio Render de staging separado, proyecto Supabase independiente o alternativa con aislamiento equivalente demostrado, URL privada/protegida (propuesta lab.bytetorque.cl, no creada), Auth, Storage, Edge, secrets y configuración independientes. Presupuesto y método sujetos a aprobación; ninguna compra implícita.
- Datos exclusivamente sintéticos o desidentificados mediante procedimiento expresamente autorizado; identidades y talleres QA separados, correos/pagos a sandbox o bloqueados, credenciales sin reutilización productiva. Controles explícitos para impedir llamadas y escrituras cruzadas, señal visible de LABORATORIO y PDFs de prueba no válidos comercialmente (sin cambiar la lógica de los originales productivos).
- Mantener main como única rama de trabajo vigente; evaluar artefactos candidatos fijados por SHA y canal privado Review; ninguna rama nueva ni Auto-Deploy sin autorización. No copiar ejecutores/secretos privados al repo público.

## LAB-B — Paridad funcional y reproducibilidad
- Replica de contratos y versiones relevantes de frontend, SQL/RLS, RPC, Edge, Storage y recuperación, no clon indiscriminado de datos reales. Semillas sintéticas reproducibles, reset solo de laboratorio, pruebas por rol/plan y dispositivos PC/Android/iPhone.
- Poder ejecutar flujos completos con persistencia real en laboratorio, visualizar/descargar documentos y revisar diseño, permisos, cuotas, concurrencia y fallos. Reusar Studio sintético, suites focalizadas, procedimientos y clasificadores D/E existentes.

## LAB-C — Promoción controlada
- Candidato -> CI/pruebas -> instalación en laboratorio -> aceptación humana del titular (visual y funcional) + revisión técnica -> artefacto exacto con hash y manifiesto -> preflight productivo focalizado -> autorización específica -> promoción compatible y gradual -> postflight/observabilidad.
- Si se modifica el candidato tras aceptación, invalidar la aprobación del delta afectado y comprobarlo nuevamente. No reconstruir con bytes distintos, no volver a desarrollar en producción, no reutilizar secretos de staging en producción; mantener rollback seguro, versiones históricas y cobertura de recuperación.
- Usar continuidad ZD para cambios compatibles; freeze/ACL/drenaje únicamente cuando el análisis del cambio lo justifique. Laboratorio no elimina migraciones productivas, controles de concurrencia, pruebas de seguridad o ventanas inevitables. Automatizar controles repetibles con BT-DEVOPS-01 sin sustituir aprobación humana.

## Criterio de aceptación
Demostrar con dos cambios sintéticos (uno visual/documental, otro con contrato backend compatible) que se puede instalar, probar, corregir y aprobar íntegramente en el laboratorio sin modificar producción; verificar aislamiento en ambos sentidos, candidatos reproducibles, rechazo de promoción no aprobada o con hash diferente, y ensayo de promoción/rollback compatible en entorno aislado. Una eventual primera promoción real requiere autorización independiente y verificación de operaciones activas. No declarar PASS solo por CI verde.

## Límites
Durante piloto previo a laboratorio permanente, conservar ensayos aislados y procedimientos actuales conforme BT-ZERO-DOWNTIME-01; ninguna intervención de este bloque en la instalación Corporate vigente. Mantener la regla literal de reutilización y ANTIPATRONES (NO USAR), SEC07 cerrado, histórico/recuperación preservados. No crear recursos, DNS, cuentas, datos ni despliegues por este documento.
