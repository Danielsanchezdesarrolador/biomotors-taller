# ByteTorque — Aplicación Android nativa

Cliente Android **React Native + Expo**, no WebView ni PWA. Comparte la futura base Supabase multitenant con la PWA Safari/web, pero tiene interfaz y navegación nativas.

## Estado BT-UI-01

- Inicio visual nativo con resumen, órdenes, estados, búsqueda de muestras, actividad, accesos rápidos y navegación.
- Datos fijos **100 % ficticios**. No guarda información, no envía correos, no implementa Supabase ni autenticación.
- App y documentación disponibles en `apps/android/`; **APK real, firma e instalación física aún no generadas ni verificadas**.
- Logo/icono nativos definitivos pendientes del Director de Arte.

## Ejecución local

Requiere Node.js 22.13+, npm y ambiente Expo configurado.

```sh
cd apps/android
npm install
npm run typecheck
npx expo start --android
```

Para comprobar el diseño en Expo Go o emulador, usar el proyecto Android desde este directorio, sin involucrar la academia.

## Futuro APK instalable

EAS permite generar APK mediante el perfil `preview` ya configurado en `eas.json`:

```sh
cd apps/android
npx eas-cli build --platform android --profile preview
```

Este comando **requiere** conexión a Expo, permisos, registro de credenciales de firma y aprobación humana cuando sea el momento. Todavía **no se ha ejecutado** ni existe un APK descargable. No publicar OTA, AAB ni Google Play sin autorización.

**Paquete temporal de demostración:** `cl.bytetorque.demo`; revisar identificador e icono antes de distribución comercial.

## Metodología BT-UI-02 (web primero)

La nueva propuesta premium del Inicio se desarrolla primero en la web Render y PWA iOS. Este cliente Android nativo **sigue momentáneamente con el diseño BT-UI-01** hasta que el usuario apruebe la versión web. Después se portarán pantallas y estilos a componentes React Native auténticos y recién al cierre se generará una APK firmada para pruebas físicas. Mantener `apps/android/` y no reemplazar por WebView o PWA.


## BT-BRAND-01 — recursos preparados (14/11/2026)

`assets/brand/` contiene icono PNG 1024, foreground adaptativo con padding seguro y logotipo horizontal PNG. `app.json` prepara icono, adaptiveIcon y splash reutilizando el mismo icono; el encabezado nativo usa el horizontal con soporte blanco y `resizeMode="contain"`. La única modificación nativa visible es la marca; el prototipo funcional previo se conserva y no se ha portado el flujo web ni implementado Auth.

`npm run verify-config` comprueba hashes/dimensiones y vínculos a los recursos definitivos de `../../assets/brand/manifest.json`. TypeScript, `expo config` y export del bundle Android se verifican sin generar APK. En el entorno restringido se usó `EXPO_HOME=/tmp/bt-brand-expo-state EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 CI=1` para la exportación; no se escriben credenciales ni configuración en el home del usuario. El export no equivale a APK firmada/instalada. Originales y reproducción: [assets de marca](../../assets/brand/README.md).


**BT-BRAND-02:** el encabezado oscuro selecciona `logo-horizontal-dark.png` y usa fondo transparente, sin placa blanca. Es únicamente selección/estilo gráfico: icono, foreground adaptativo, splash, `app.json` y los recursos BT-BRAND-01 anteriores conservan sus hashes. Sin adaptación funcional ni APK. La exportación del bundle se verifica de nuevo con esta variante.

## BT-ANDROID-01 — Pantallas R2 nativas de preparación (18/11/2026)

Además del Inicio original, Android dispone de cuatro módulos **React Native auténticos**, no WebView:

- **Órdenes:** listado nativo de OT ficticias, búsqueda, filtros por estado y ficha con vehículo, cliente, km y motivo. La inspección real permanece bloqueada.
- **Clientes y vehículos:** directorio filtrable y ficha de ejemplo; entrada al historial real aún bloqueada.
- **Informes y cotizaciones:** listado de cotizaciones ficticias y detalle con total rotulado como demostración, sin generar ni descargar documentos reales.
- **Configuración:** resumen del taller ficticio, planes Plus/Full 4/8, extras USD 2, permisos y herramientas todavía pendientes.

La navegación conserva las cinco pestañas R2 y enlaza una orden tocada desde Inicio con su ficha nativa. Ninguna pantalla guarda registros, inicia sesión o utiliza claves/Supabase; cada vista mantiene una advertencia inequívoca, y las acciones de escritura muestran un bloqueo claro. No se generó APK ni se habilitaron permisos nativos.

La prueba `npm run verify-config` valida ahora también que existen los cuatro módulos, su contenido de demostración y que no se hayan incorporado WebView, `fetch()` ni un cliente SDK de datos. `npm run typecheck` y `expo export --platform android` siguen en CI.

**Pendientes para Android operativo:** autenticación verificada; aislamiento de talleres, roles y RLS; conexión a los repositorios CP03/CP04/CP05/CP06 con control de acceso; persistencia/retorno a la ficha; fotos/documentos solo tras Storage y backups verificables; QA móvil físico; APK interna firmada con autorización. No confundir la paridad visual con paridad de backend.


## BT-ANDROID-02 — contrato offline y flujo nativo simulado (18/11/2026)

- **Entrada de laboratorio:** selector explícito «Administrador Taller A», «Mecánico Taller A» y «Administrador Taller B», sin login, claves, red ni token. La sesión existe **solo en memoria** y expira lógicamente; salir borra la selección.
- **Fuente única de datos sintéticos:** `data/demoGateway.ts`, adaptador de **solo lectura** con tipos para órdenes, clientes, vehículos, cotizaciones con partidas/totales, historial y ficha del taller. Incluye identificadores ficticios A/B y evita mezclar vistas del taller en la simulación. No es un servicio ni un mecanismo de autenticación seguro.
- **Flujos preparados:** Inicio → detalle OT → cotizaciones relacionadas → detalle OT, Clientes/vehículos → historial filtrado por vehículo → detalle OT. Búsqueda y filtros operan sobre consultas de muestra del taller seleccionado. El rol mecánico consulta únicamente órdenes asignadas; el resto de módulos se bloquea con mensaje claro.
- **Estados de error comprobables:** sin sesión, sesión vencida, sin conexión simulada, fallo de lectura, falta de permisos e ID ajeno/inexistente. En Configuración se puede alternar conexión falsa y simular vencimiento; no hay reintento automático ni llamadas a red.
- **Pruebas:** `npm run test:contracts` (Node 22.13+, sin red) prueba aislamiento A/B para cada recurso, accesos directos prohibidos, historial, roles, integridad de relaciones, expiración, fallos y recuperación. `npm run verify-config` impide introducir fetch, SDK cliente de Supabase o WebView en el shell, adaptador y pantallas.
- **Desactivado deliberadamente:** Auth real, RLS productiva, actualización de OT o multipunto, Storage/PDF/email, registro de clientes, persistencia local, pagos, despliegues OTA y APK firmada. Simular una comprobación de permisos no sustituye verificar seguridad real de servidor.
- **Pendiente de aceptación:** CI del commit final, prueba en Android físico, accesibilidad y funcionamiento con la sesión real tras respaldos/restauración y migraciones aprobados. No confundir bundle Expo con APK.

Para ejecutar localmente: `cd apps/android && npm install && npm run test:contracts && npm run typecheck && npm run verify-config`. No añadir variables/credenciales de producción al paquete DEMO.


## BT-PILOT-QA-02 — rutas protegidas en laboratorio (18/11/2026)

- Se añade `navigation/demoRoutes.ts`, una función **puramente local** para verificar que el enlace desde Inicio/Historial a OT o cotizaciones ficticias corresponde al taller y rol simulados. Los IDs de otros talleres, inexistentes, sin cotización, sesiones vencidas y modo offline no abren detalles ajenos. Navegar por pestañas sin ID descarta el foco anterior.
- `App.tsx` consume este resolutor para las aperturas desde las cinco secciones y muestra un error explícito si se rechaza una consulta. **Esto no es Auth/RLS real:** solo protege la navegación del laboratorio; el servidor debe repetir todos los controles cuando se implemente la integración productiva.
- `scripts/test-demo-routes.mjs` cubre ida/vuelta entre órdenes, cotizaciones e historial, separación A/B, rol mecánico, sesión vencida, enlace vacío, desconexión y recuperación. Se ejecuta junto con `test-demo-gateway.mjs` por `npm run test:contracts` en CI.
- `tsconfig.json` permite importar tipos `.ts` explícitos desde el ejecutor Node de pruebas. No agrega paquetes, permisos ni módulos nativos.
- Guía transversal de 18 recorridos / 55 pasos con registro en blanco: [BT-PILOT-QA-02](../../docs/qa/BT_PILOT_QA_02_RECORRIDOS_20261118.md).
- CI [44318146031](https://github.com/Danielsanchezdesarrolador/biomotors-taller/actions/runs/44318146031): **SUCCESS** Web/PWA y Android Expo. Bundle exportado ≠ APK firmada ni prueba en celular.
- **Ninguna conexión productiva, dato verdadero, actualización OTA o cambio de permisos.** En la matriz P01–P38 las puertas G-* permanecen cerradas.

## BT-ANDROID-PRODUCTION-01 — ByteTorque

El perfil de entrega interna production-apk usa el entrypoint React Native conectado, identidad ByteTorque y paquete cl.bytetorque.app. Metro selecciona en compilación la configuración HTTPS de suxcqqnmcjoezfxltoms.supabase.co. SecureStore separa credenciales y borradores de QA. La credencial que recibe el APK es la publishable del proyecto. La sesión, el taller, las membresías y los permisos los resuelve el backend existente.

La inspección solo escribe con una capacidad identificada por el servidor. En modo versionado usa el UUID persistido y el contrato de reintento existente. En modo legacy una respuesta incierta se conserva y concilia sin repetir la inserción. El visor abre originales Multipunto comprobando longitud y SHA-256, con archivo temporal bajo custodia de la app. CP04 carece de una relación de asignación mecánico–orden y de una ruta autorizada de fotografías; este perfil ofrece la bandeja permitida por el servidor y no habilita fotografías.

### Compilar desde PowerShell 5.1

Usar el checkout oficial exacto y el proyecto EAS existente [bytetorque-android](https://expo.dev/accounts/danielsanchezdesarollador/projects/bytetorque-android/settings). En custodia cotejar disponibilidad de cl.bytetorque.app para ByteTorque, credencial de firma predeterminada para ese paquete, su certificado SHA-256, ausencia de distribución anónima y saldo gratuito. El certificado de la APK QA corresponde a otro paquete y no sustituye ese contraste. EAS CLI 27.11.0 y Build Tools 36.0.0 se reutilizan del equipo acreditado. No usar una clave administrativa ni cambiar la política Restricted.

Desde la raíz del checkout exacto, ejecutar en la misma consola:

    $env:EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY = Read-Host 'Clave publishable del proyecto oficial'
    $env:BT_ANDROID_CONFIRMED_EAS_PROJECT = '1c0e1527-edfe-47c4-a176-23907fb492bb'
    $Commit = (git rev-parse HEAD).Trim()
    $Salida = Join-Path $env:LOCALAPPDATA ('BT-APK-' + $Commit.Substring(0,12))
    & ([ScriptBlock]::Create((Get-Content -LiteralPath 'apps\android\scripts\Build-Production.ps1' -Encoding UTF8 -Raw))) -Commit $Commit -Salida $Salida -CertificadoSHA256 (Read-Host 'SHA-256 del certificado de cl.bytetorque.app')

El ejecutor copia únicamente los blobs del inventario, exige que la inspección EAS reproduzca el archivo de subida y usa la credencial vigente con freeze-credentials. Verifica firma, paquete, depuración, cleartext y backup antes de nombrar ByteTorque.apk. El recibo incluye ID EAS, ruta y SHA-256. Si el acuse se pierde, conciliar el mismo build en la consola EAS antes de iniciar otro.

### Aceptación física

1. Cotejar SHA-256 y certificado. Conectar el Android autorizado y seleccionar su serie con adb devices -l. Para primera instalación usar adb -s SERIE install RUTA_APK. Si el paquete ya está instalado, comprobar su firma y conciliar acciones pendientes antes de actualizar.
2. Abrir ByteTorque. Iniciar sesión con una cuenta mecánica autorizada, comprobar taller y permisos, relanzar y verificar SecureStore. Comprobar una cuenta sin acceso y cerrar sesión.
3. Buscar y abrir una OT autorizada, revisar vehículo e historial, probar estados, observaciones y 34 componentes. Cerrar y reabrir, comprobar sincronización web y verificar un caso de pérdida de red según la modalidad que informe el servidor.
4. Abrir un PDF original autorizado y comprobar el rechazo de un acceso fuera de alcance. Confirmar limpieza al cerrar sesión. Revocar la autorización USB del PC al terminar.

Verificación focalizada local: configuración Expo introspectada con paquete y marca productivos, cleartext y backup desactivados, Metro/Hermes desde staging de 42 archivos, ausencia del módulo local/DEMO del grafo productivo, tres pruebas del perfil y transporte y 19 regresiones DEMO. TypeScript Android y web comprobados. Quedan pendientes la compilación EAS autenticada y la aceptación en el teléfono.
