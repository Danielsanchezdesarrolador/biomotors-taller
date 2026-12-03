# Continuación del envío transaccional

INSTALL_READY=false. El delta presupone los contratos 01–05 de correo y Privacy. La secuencia de instalación cerrada agrega SQL 06 antes del despliegue de los adaptadores. Los controles existentes y los nuevos flags quedan OFF.

## Recorrido

- Cotización, informe y constancia. Ignacio solicita autorización desde el expediente. El servidor identifica la revisión y el PDF original, coteja el correo archivado con el contacto vigente y encola un enlace sin adjuntos. El destinatario verifica su buzón y luego marca una aceptación específica. Ignacio consulta el estado y pulsa **Enviar PDF original**. Ese envío vuelve a exigir sesión, plan, cupo, autorización e integridad de los bytes.
- SELFREG. La aceptación del aviso en la transacción vigente encola un desafío si el taller tiene habilitado el recibo. El aviso de privacidad conserva su identidad propia y la respuesta de admisión permanece igual. Después de verificar el buzón y autorizar el recibo, el trabajador envía automáticamente la confirmación sin adjuntos ni cargo documental.
- El enlace lleva un secreto de 256 bits en el fragmento. La página lo retira de la URL antes de cargar la pantalla. La base recibe su SHA-256. La verificación y la autorización explícita registran IDs y fechas distintos y la versión aceptada. La autorización vence a las 24 horas y se liga al taller, al correo y al original.
- El trabajador solo admite JWT interno y clave independiente, con lotes de cuatro solicitudes. Los enlaces tienen límites técnicos por taller, buzón y sistema, separados de la cuota documental. Un acuse incierto conserva su estado sin reenvío automático. El contacto, el plan y la vigencia de la autorización se revalidan antes de autorizar el trabajo y antes del envío.

## Validación posterior con un buzón controlado

Solo después de revisión y autorización. Usar un laboratorio aprobado con remitente Resend ya verificado, credenciales bajo custodia y webhook firmado. La prueba puede usar el remitente vigente sin cambiar Auth, SMTP o DNS. Configurar BT_EMAIL_VALIDATION_RECIPIENT con el buzón controlado y mantener BT_EMAIL_LIVE_RECIPIENTS_ENABLED=false. La restricción se aplica a enlaces, documentos y recibos. Configurar el origen exacto BT_EMAIL_ALLOWED_ORIGIN y VITE_BT_EMAIL_CONFIRM_URL con la ruta HTTPS de bt-email-confirm. Mantener las claves internas fuera del frontend.

1. Contrastar pines, restauración y ACL. Verificar JWT en despacho y trabajador y la autenticación por token o firma en las excepciones públicas. Comprobar 503 y no-store con flags OFF.
2. Tras la orden separada de activación del ensayo, habilitar solo el taller sintético y el modo de buzón controlado. Programar la invocación interna, por ejemplo cada minuto, mediante el mecanismo de tareas aprobado y con JWT y x-bt-email-worker en custodia. Verificar que se cierra al retirar cualquiera de ambos.
3. Solicitar cada original, verificar el buzón, autorizar el propósito indicado y cotejar los tres adjuntos recibidos con sus SHA-256 de archivo. Verificar el recibo SELFREG automático, sin adjuntos ni cargo documental. Distribuir los cuatro desafíos según la guarda de tres por buzón por hora. Probar un destinatario distinto, un acuse incierto y un evento repetido. Conservar solo estados y huellas en el recibo de prueba.
4. Detener la tarea programada y cerrar controles y flags. Conservar outbox, acuses, autorizaciones y originales en custodia. Ante un fallo revertir frontend y Edge a pines acreditados. Aplicar la reversión conservadora del expediente anterior con conciliación y sin DDL destructiva.

## Recuperación física

El incremento privado reconstruye el operacional y el módulo sobre los dos pines de Privacy aprobados. Sigue DTK-ERR-072. El ensayo aislado ejecuta la selección y el parser COPY del recuperador contra un archivo PostgreSQL 17 sintético. Coteja las huellas de ocho tablas nuevas y rechaza una copia parcial o con un enlace de autorización alterado.

En el PC custodio queda por ejecutar la variante de solo lectura de Windows PowerShell 5.1, con los pines aprobados de **etapa 02 instalada**, conservando la política de ejecución, las ACL y el lock. El examinador histórico de preinstalación contiene pines anteriores. El recibo físico debe incluir solo hash, conteo, ACL y salida del plan offline. Requiere autorización posterior cualquier sustitución de archivos.
