# Correspondencia visual y reutilización

| Referencia aprobada | Componentes | Comportamiento | Validación prevista |
| --- | --- | --- | --- |
| 01 Datos empresariales | Mi taller, encabezado, formulario a dos columnas, tarjeta de progreso y panel de privacidad | Responsable natural/empresa, validación, uso explícito de correo y guardado | Escritorio 1440, edición, recarga y errores |
| 02 Aviso | Columna de estado, documento jerarquizado, panel de solo lectura, acciones de confirmación | Plantilla central, revisión y solicitud separadas | Escritorio, estados legalmente pendientes, texto exacto |
| 03 Preparación | Pasos, aviso de bloqueo, enlaces/QR y estado | La autorización técnica es expresa. La imagen de servicio autorizado no se usa como estado real | Escritorio, permisos y gate del servidor |
| 04 Cliente | Marca, imagen de taller, tarjetas de Cliente, Vehículo y Aviso, pantalla de comprobante | Consentimiento desmarcado y solicitud recibida pendiente de revisión | Móvil 390, accesibilidad y cambio de aviso |
| 05 Administrador móvil | Navegación Datos/Aviso/Autorregistro, tarjetas apiladas, progreso contextual | Guardar, revisar, preparar y recargar sin scroll horizontal | Móvil 390, teclado y área táctil |

Los cinco mockups se inspeccionaron en el mensaje. Se usan los recursos ByteTorque existentes. La referencia móvil de cliente añade dirección y observaciones. Se mantiene el contrato minimizado SELFREG y su RUT, kilometraje opcional y revisión por taller. La pantalla no promete contacto automático ni apertura de SELFREG por completar los pasos. Sin incorporar valores, identidades o códigos QR ilustrativos de las referencias al candidato.

| Reutilizar | Extender | Crear |
| --- | --- | --- |
| AppShell R2, WorkshopSettings, tokens y primitivas | Nueva pestaña gated y navegación adaptable | Presentación de privacidad |
| Workshop profile y RPC existente, Auth actor/manager, Creador MFA | Datos legales complementarios y comprobación contra cambios del perfil | Revisiones, plantilla, autorizaciones y evidencia |
| SELFREG, Edge, CP03, presupuestos, token/fragmento y revisión | Aviso resuelto por enlace y aceptación transaccional | Puerto de lectura de aviso y correlación SHA-256 |
| Recuperación SELFREG tipada y método DTK-ERR-056 | Ampliación incremental de alcance con referencias | Pruebas sintéticas y recibos |
