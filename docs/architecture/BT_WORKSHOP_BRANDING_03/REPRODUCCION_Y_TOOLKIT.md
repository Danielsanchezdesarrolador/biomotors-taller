# Reproducción y aprendizaje reutilizable

Reutilizados: `prepare-multipunto-final-lab.sh` + seed y SQL históricos estrictamente como dependencias de fixtures; no se ejecutaron sus suites de aceptación. `tests/branding/corporateIntegration.test.ts` requiere laboratorio aislado postgres:17 network-none con branding01DELTA instalado y fixtures `/tmp/bt-mpf-fixture.json`. Usar BT_MPF_LAB y BT_BRANDING_DELTA_EVIDENCE; rol/SQL y Storage son sintéticos. El ejecutor guarda pasos aprobados del mismo laboratorio; no valida resultados de otro candidato. No usarlo contra un endpoint alojado.

Compilar Integration.test.ts, Native.test.ts y Visual.test.ts mediante rolldown como los ejecutores anteriores. `scripts/verify-corporate-runtime.mjs` reutiliza protocolo Node/Deno con `DENO_BIN`, `DENO_DIR` existente y sin red. `python scripts/verify-corporate-pdf.py <evidence>` registra RGB estricto y compara geometría/texto/vectores exactos; no convierte la discrepancia en PASS. `python scripts/backup/test_corporate_recovery.py` utiliza exclusivamente el contenedor del recibo. `node scripts/package-corporate-branding.mjs /tmp/<salida-nueva>` reutiliza los tres empaquetadores históricos; dos salidas nuevas deben coincidir SHA256.

`node --experimental-strip-types scripts/architecture/cli.ts --base 451250b40b8022feb0e4c4849277c272b78a8fc8 --out /tmp/<impact>.json`. `vitest run src/documents/architecture/corporateImpact.test.ts`. Studio se compila con vite.studio.config.ts y preview loopback5263; `verify-corporate-studio.cjs` comprueba ocho PDFs estáticos exactos en1440/390. Admite recursos internos chrome/chrome-extension del visor nativo, solo GET HTTP127.0.0.1; nunca permite HTTP externo.

Incidentes de laboratorio resueltos sin tocar lógica aprobada:
- El RPC open_quote devuelve solo id/version; para reproducir el borrador hay que capturar la fila completa del mismo laboratorio. Un fixture parcial causó Invalid document date en el replay nativo; se reparó la captura, sin sustituir los bytes esperados HTTP.
- Snapshot limita observación a2000 caracteres. El generador visual inicial superaba el contrato y fue rechazado correctamente. Muestra extensa se ajustó al máximo válido; no se relajó la validación.
- Studio produce /design-studio.html, no /tests/harness/design-studio.html. Ajustado ejecutor al root real.
- Postbuild debe recibir el mismo perfil del build: ejecutar verificador público contra bundle privado sin flags activaba correctamente la guarda de invitación. Se repitió solo postbuild con configuración privada sintética exacta, PASS. Las dos guardas previas de builds ya habían pasado.
- Un muestreo de columnas X omitía el desplazamiento10pt del grupo Neumáticos. Se corrigió el cálculo de test según la geometría histórica intacta, incluyendo todas las26 X; no se movió ningún control ni componente.
- Se conserva diagnóstico raster estricto de24.960 canales con delta máximo2: comparación estructural exacta de vectores/texto no autoriza ocultar este resultado. Investigar únicamente si revisión determina necesario; sin tolerancias ni cambio de imágenes originales.

Los pines de recuperación nuevos y el patch son exclusivamente privados. Ningún procedimiento usa credenciales, modifica producción, adquiere locks reales o ejecuta respaldo físico. No publicar materiales privados para resolver WebKit; aplicar DTK-CI-FALLBACK-01 y autorización correspondiente.
