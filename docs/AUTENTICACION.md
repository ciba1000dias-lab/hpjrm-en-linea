# Autenticación individual · Memoria Clínica HPJRM

## Diseño funcional

- Admin registra previamente a cada profesional autorizado con nombre, rol y correo individual.
- El registro inicial solo se acepta si el correo coincide con uno previamente incorporado por Admin.
- El profesional solicita un código de verificación de seis dígitos, válido durante 10 minutos.
- Tras verificarlo, recibe por correo una llave personal de 16 caracteres, presentada en grupos de cuatro.
- La llave personal es permanente. No se genera una llave nueva en cada acceso.
- Para recuperar una llave olvidada o perdida, el profesional solicita recuperación por correo, verifica un nuevo código temporal y recibe una nueva llave. La llave anterior y las sesiones anteriores quedan invalidadas.
- Cada inicio de sesión genera un aviso por correo a `hpjrmenlinea@gmail.com`. Si el aviso no puede enviarse, el inicio de sesión se bloquea.
- El código personal y los tokens de sesión se almacenan como hashes SHA-256 combinados con el secreto `AUTH_PEPPER`; nunca se guardan en texto legible.
- Los intentos fallidos de acceso se limitan por IP; los códigos de verificación admiten un máximo de cinco intentos por desafío.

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

## Variables y servicio de correo

El Worker necesita:
- Secreto `AUTH_PEPPER`: valor aleatorio fuerte, configurado como secreto del Worker.
- Binding `EMAIL`: Cloudflare Email Service.
- Variable `EMAIL_FROM`: dirección emisora perteneciente a un dominio verificado en Cloudflare Email Service.
- `ADMIN_ALERT_EMAIL`: destinatario de las alertas; por defecto `hpjrmenlinea@gmail.com`.
- `CLINICAL_ACCESS_ENABLED`: debe permanecer `false` hasta completar pruebas y aprobación institucional.

Cloudflare Email Service requiere que el dominio emisor use DNS de Cloudflare y esté incorporado al servicio de envío. Actualmente `proyectociba.cu` no aparece como zona de DNS en esta cuenta Cloudflare. Por tanto, el binding está declarado en Wrangler, pero el envío real no puede considerarse configurado hasta incorporar un dominio emisor válido y verificar su DNS.

## Estado y límites

Esta implementación no equivale todavía a autorización para tratar datos pediátricos reales. Antes de abrir las rutas clínicas se requiere:
1. Configurar y probar el dominio y la entrega real de correo.
2. Configurar los secretos del Worker.
3. Completar las pruebas de registro, recuperación, renovación, revocación, límite de intentos y notificación.
4. Conectar la interfaz web con las rutas de autenticación y sesiones.
5. Completar revisión institucional de seguridad, privacidad, respaldo y recuperación.

El código personal es una credencial de acceso: no debe compartirse ni copiarse en equipos públicos. La sesión de API tiene una duración máxima de 12 horas; al vencer, se vuelve a introducir la misma llave personal.
