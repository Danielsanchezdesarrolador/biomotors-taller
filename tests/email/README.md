# Reproducción aislada

Recuperar los cinco expedientes de Review y el fixture privado `BT-CLIENT-SELFREG-PREP-02` del commit de entrada `c768db84926e2864dca43c3e9c74ac31a90b1724` mediante DTK-ERR-056. Conservar los originales. Pasar la raíz de los cinco expedientes en `BT_EMAIL_ARTIFACTS` y la ruta del fixture en `BT_PREP02`.

```bash
npm ci
npm ci --prefix tests/email
node --test tests/email/*.test.mjs
deno check --node-modules-dir=none --frozen --lock=supabase/functions/_shared/bt-email/deno.lock supabase/functions/bt-email-dispatch/index.ts supabase/functions/bt-email-events/index.ts
deno test --allow-read --allow-net=127.0.0.1 --node-modules-dir=none --frozen --lock=supabase/functions/_shared/bt-email/deno.lock tests/email/*.test.mjs
python tests/email/sql_lab.py
python tests/email/edge_closed.py
npm run build
VITE_BT_ARCHIVED_EMAIL_ENABLED=true npm run build
```

El laboratorio usa la imagen `postgres:17` ya presente y contenedores efímeros `network=none`. Reutiliza el fixture aprobado, con una proyección mínima explícita de CP05 y credenciales sintéticas de laboratorio. El proveedor se sustituye por un transporte en memoria. El único HTTP de prueba usa loopback. El SDK Standard Webhooks verifica firmas HMAC generadas por una primitiva distinta del verificador. La recuperación compara los datos exactos antes de cerrar los controles y rechaza una huella de evento alterada. La evidencia histórica de 01A y 01C permanece separada.

## Pruebas de la continuación

Ejecutar python tests/email/automated_lab.py con el mismo fixture y variables. Para comprobar los adaptadores Edge afectados usar BT_EMAIL_CLOSED_ENTRIES con bt-email-dispatch, bt-email-confirm y bt-email-worker en el ejecutor cerrado. automated.test.mjs usa el transporte sintético.

El recorrido Chromium usa Vite oficial en 127.0.0.1:4185 con VITE_BT_ARCHIVED_EMAIL_ENABLED=true y VITE_BT_EMAIL_CONFIRM_URL=https://api.synthetic.invalid/functions/v1/bt-email-confirm. Usar el harness histórico en 127.0.0.1:4186 con vite.harness.config.ts. Ejecutar node tests/email/browser.cjs con Playwright 1.65.1 y Chromium existente. Chromium intercepta el endpoint sintético y bloquea peticiones ajenas.
