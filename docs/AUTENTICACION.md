# Autenticación individual · Memoria Clínica HPJRM

## Diseño funcional

- Admin registra previamente a cada profesional autorizado con nombre, rol y correo individual.
- El registro inicial solo se acepta si el correo coincide con uno previamente incorporado por Admin.
- El profesional solicita un código de verificación de seis dígitos, válido durante 10 minutos.
- Tras verificarlo, recibe por correo una llave personal de 16 caracteres, presentada en grupos de cuatro.
- La llave personal es permanente. No se genera una llave nueva en cada acceso.
- Para recuperar una llave olvidada o perdida, el profesional solicita recuperación por correo, verifica un nuevo código temporal y recibe una nueva llave. La llave anterior y las sesiones anteriores quedan invalidadas.
- Cada inicio de sesión genera un aviso por correo a `hpjrmenlinea@gmail.com`. Si el aviso no puede enviarse, el inicio de sesión se bloquea y la sesión recién creada se revoca.
- El código personal y los tokens de sesión se almacenan como hashes SHA-256 combinados con el secreto `AUTH_PEPPER`; nunca se guardan en texto legible.
- Los códigos OTP caducan a los 10 minutos y admiten un máximo de cinco intentos por desafío.
- Los intentos de inicio de sesión con una llave de formato válido se limitan por dirección IP. Esta protección debe reforzarse y probarse antes de producción.
- Las sesiones duran como máximo 12 horas y pueden revocarse al cerrar sesión, renovar la llave o desactivar/cambiar el correo del profesional.

## Rutas de autenticación

| Método | Ruta | Función |
|---|---|---|
| POST | `/api/auth/register/request` | Solicitar verificación inicial por correo |
| POST | `/api/auth/register/confirm` | Verificar correo y emitir llave personal |
| POST | `/api/auth/recovery/request` | Solicitar recuperación |
| POST | `/api/auth/recovery/confirm` | Verificar correo, renovar llave y revocar la anterior |
| POST | `/api/auth/login` | Validar llave personal, notificar a Jefatura y crear sesión |
| POST | `/api/auth/logout` | Revocar sesión actual |
| GET | `/api/auth/me` | Consultar profesional asociado a la sesión |

## Secretos y servicio de correo

El Worker utiliza Gmail API mediante OAuth 2.0. No utiliza el binding de Cloudflare Email Service.

Secretos requeridos en el entorno del Worker:
- `GMAIL_CLIENT_ID`: identificador del cliente OAuth.
- `GMAIL_CLIENT_SECRET`: secreto del cliente OAuth.
- `GMAIL_REFRESH_TOKEN`: token de actualización autorizado para el permiso `gmail.send`.
- `AUTH_PEPPER`: secreto aleatorio fuerte usado al calcular hashes.
- `EMAIL_FROM`: debe ser exactamente `hpjrmenlinea@gmail.com`, la cuenta emisora autorizada.
- `ADMIN_ALERT_EMAIL`: destinatario de alertas; en esta instalación debe ser `hpjrmenlinea@gmail.com`.
- `ADMIN_TOKEN`: credencial administrativa compartida para las rutas `/api/admin/*`. Debe mantenerse únicamente como secreto del Worker y nunca incluirse en el frontend, repositorio o mensajes.

No se debe compartir, copiar ni publicar el contenido de ninguno de estos secretos.

### Advertencia sobre el modo de prueba de Google OAuth

La aplicación OAuth se configuró inicialmente con audiencia externa y estado **Prueba**. Google puede caducar a los siete días los refresh tokens emitidos para aplicaciones externas en modo de prueba cuando solicitan permisos distintos de los básicos. Por tanto, que el secreto esté guardado en Cloudflare no garantiza continuidad del envío de correo.

Antes de depender del correo en operación institucional, se debe resolver el estado de publicación/verificación de la aplicación OAuth conforme a los requisitos vigentes de Google y realizar una prueba de renovación del token y envío real. No se debe asumir que el servicio es permanente mientras la aplicación permanezca en modo Prueba.

## Puerta de acceso clínico

La función `resolveClinicalActor()` solo autoriza operaciones clínicas cuando la variable de entorno `CLINICAL_ACCESS_ENABLED` vale exactamente `true`, existe `AUTH_PEPPER` y la sesión es válida, no revocada y no expirada.

Mantener `CLINICAL_ACCESS_ENABLED` desactivada durante desarrollo y pruebas. La ruta `/health` informa el estado del Worker y de D1; por sí sola no demuestra que Gmail, el flujo de autenticación o las operaciones clínicas estén probados.

## Estado y límites

Esta implementación no equivale todavía a autorización para tratar datos pediátricos reales. Antes de abrir las rutas clínicas se requiere:
1. Revisar el código y cerrar los hallazgos de seguridad pendientes.
2. Resolver la caducidad potencial del refresh token de Google y probar envío real de OTP y alertas.
3. Completar las pruebas de registro, OTP, recuperación, renovación, revocación, límites de intentos, sesiones y notificaciones.
4. Conectar la interfaz web con las rutas de autenticación y sesiones; la interfaz actual sigue siendo una demostración local con datos ficticios.
5. Verificar autorización administrativa, auditoría, respaldo y restauración de D1.
6. Completar revisión institucional de seguridad, privacidad y aprobación para el uso de información clínica.

El código personal es una credencial de acceso: no debe compartirse ni copiarse en equipos públicos. Al vencer la sesión de 12 horas, se vuelve a introducir la misma llave personal, salvo que haya sido renovada o revocada.
