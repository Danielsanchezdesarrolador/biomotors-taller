# BT-ZERO-DOWNTIME-01 — Actualizaciones compatibles con continuidad del servicio

30/11/2026 · Estado vigente: SUSPENDIDO / POST-PILOTO por decisión del titular. No es requisito de entrega de Ignacio. Los criterios y evidencias se conservan; las prioridades antiguas que siguen son históricas y quedan sustituidas por el [checkpoint vigente](../../checkpoints/CHECKPOINT_BT_PILOT_PRIORITY_20261130.md). No autoriza instalación, ensayo ni contratación.

## Alcance técnico conservado para la reanudación post-piloto

- ZD-A: inventario de rutas, versiones, dependencias SQL, clientes web/PWA/Android, operaciones en vuelo y recuperador; definir presupuesto, SLO y criterios medibles de disponibilidad, latencia, errores y compatibilidad. Reutilizar clasificador D/E, CI y procedimientos acreditados. Determinar necesidad real de staging/branching Supabase o proyecto separado; datos sintéticos, aislamiento de secretos, Storage y servicios externos. No comprar plan ni copiar datos de clientes sin autorización.
- ZD-B: laboratorio de coexistencia de versiones. Expand/Contract: cambios aditivos compatibles, backfill acotado y verificable cuando proceda, contratos N/N-1; evitar DDL bloqueante mediante análisis de locks y límites de espera; retirar contratos únicamente cuando no existan clientes ni trabajos dependientes. Versionar endpoints/dispatch si el análisis lo exige, mantener RLS, sesión, cuotas, políticas de documentos, idempotencia y recuperación versionada. No duplicar bases de producción ni dual-write improvisado. Probar clientes antiguos, PWA cacheada y Android instalado.
- ZD-C: activación por taller desde servidor, deny-by-default, alcance por membresía/plan sin bypass; QA sintética, taller de pruebas, piloto voluntario y expansión por cohortes con observabilidad y umbrales de parada; rollback conservador de nuevas capturas, preservar trabajos ya admitidos con su versión/política. Retener contratos y originales recuperables.
- ZD-D: ensayar despliegue de una actualización compatible bajo carga concurrente sintética: órdenes/autoguardado, inspección, emisión y descarga, créditos/reintentos/ZIP, revocación, cambios de sesión y acceso entre talleres, fallos y reversión. Comprobar cero pérdidas y duplicados, cero egresos no autorizados, conservación de bytes históricos y recuperación compatible; cuantificar disponibilidad/latencia y fijar umbrales antes del ensayo, no inferir disponibilidad por CI verde. Mantener comprobación focalizada de nuevos módulos antes del piloto y QA física móvil conforme a su bloque.

## Puertas y prioridades históricas (sustituidas por BT-PILOT-PRIORITY-01)

1. Cerrar Corporate Premium con el procedimiento actual acreditado. No alterar su ventana, lock, paquetes ni autorizaciones.
2. Diseño y base mínima validada ZD-A–D antes de construir registro autónomo y correo, para aplicar contratos compatibles desde el comienzo. Si el diagnóstico acredita que una fase puede diferirse sin afectar esos contratos, registrar el motivo y mantener la puerta final obligatoria antes del piloto real.
3. Incorporar los módulos pendientes y validar continuidad en sus superficies afectadas; no repetir suites cerradas sin impacto. No reabrir SEC07; actualizar cobertura incremental de recuperación únicamente cuando sea necesario.
4. Piloto real condicionado a aceptación de continuidad y runbook de mantenimiento excepcional. R3 y BT-DEVOPS-01 avanzado (automatización integral, optimizaciones y escalado) permanecen en su lugar post-piloto; aprovechar los componentes ZD sin duplicarlos.

## Operación futura

Preferir despliegues compatibles sin interrupción planificada. Render estático no resuelve por sí solo migraciones ni operaciones de backend. Evaluar blue-green, endpoints versionados y canary según coste/beneficio y capacidades verificadas. Mantener freeze/11 ACL/drenaje como barreras de emergencia o cambios incompatibles; no retirarlas ni degradar controles para lograr disponibilidad. Avisar por adelantado de mantenimientos inevitables mediante canales apropiados y elegir hora de menor actividad real; página de estado pública como propuesta, no creada. Cada cambio alojado, nuevo servicio, gasto, activación, publicación, mantenimiento o despliegue conserva autorización específica. Auto-Deploy OFF mientras no se autorice otra estrategia.

## Antipatrones preventivos de diseño (no resultados de pruebas)

No retirar permisos globalmente por rutina para un cambio compatible; no considerar un feature flag cliente una barrera de seguridad; no eliminar una versión que aún tiene operaciones pendientes; no prometer cero downtime sin ensayo; no sustituir recuperación por rollback de frontend. Aplicar BT-PROCEDURE-REUSE-01/DTK-PROCEDURE-REUSE-01 y registrar fallos observados con alternativa acreditada, distinguiendo hipótesis y evidencia.

Sin implementación, migraciones, compras, cambios de infraestructura ni pruebas nuevas por este plan. No alterar el estado vigente de la intervención Corporate.

## Aclaración del titular — laboratorio permanente post-piloto

Los ensayos aislados mínimos ZD-A–D previos al piloto se mantienen; no requieren construir anticipadamente un entorno permanente de aceptación. La creación del laboratorio funcional persistente se difiere expresamente hasta la entrega y aceptación de Ignacio, como [BT-STAGING-LAB-01](../BT_STAGING_LAB_01/PLAN.md), antes de R3. Reutilizar sus contratos y ensayos sin duplicar DEVOPS. No contratar infraestructura por esta nota.
