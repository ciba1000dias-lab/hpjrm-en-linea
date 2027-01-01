# Plan de pruebas · API Memoria Clínica HPJRM

> Ejecutar únicamente en el entorno `-dev`, con datos ficticios. No usar pacientes reales.

## Estado de la prueba
- [x] Despliegue del Worker completado.
- [x] Binding `DB` asociado a la base D1 de desarrollo.
- [x] Esquema D1 verificado: tablas principales presentes.
- [x] Recuento inicial verificado: pacientes, antecedentes, eventos y profesionales en cero.
- [x] Acceso clínico configurado como deshabilitado.
- [ ] Prueba HTTP de extremo a extremo desde cliente externo.
- [ ] Verificar que /health refleje el valor real de CLINICAL_ACCESS_ENABLED.
- [ ] Pruebas de correo Gmail: renovación OAuth, OTP inicial y alerta de acceso.
- [ ] Pruebas de registro, confirmación OTP, llave permanente, login, logout y recuperación.
- [ ] Confirmar que dos confirmaciones simultáneas del mismo OTP no puedan emitir dos llaves.
- [ ] Verificar bloqueo por intentos, expiración de OTP, expiración/revocación de sesión y profesional inactivo.
- [ ] Pruebas CRUD con token de desarrollo temporal y profesional ficticio, únicamente con acceso clínico habilitado temporalmente en dev.
- [ ] Pruebas automatizadas de concurrencia, duplicados y correcciones.
- [ ] Prueba de respaldo y restauración.

## Comprobación pública no clínica
```bash
curl -i https://memoria-clinica-hpjrm-api-dev.ciba-1000dias-125.workers.dev/health
```
Esperado en el entorno actual: HTTP 200, estado `ok`, base `connected` y `clinical_access: false`. El campo `clinical_access` debe reflejar exactamente si la variable `CLINICAL_ACCESS_ENABLED` del Worker vale `true`; no debe confundirse con el estado de la base D1.

Una petición a una ruta clínica sin autenticación debe responder HTTP 423. Esta respuesta es intencional y debe mantenerse mientras no exista autenticación institucional aprobada.

La confirmación de un OTP debe reclamar y consumir el desafío de forma atómica antes de emitir la llave personal. Si la entrega del correo falla después de consumir el desafío, el profesional debe solicitar un OTP nuevo; el desafío anterior no se reutiliza.

## Pruebas clínicas en entorno ficticio
Solo después de configurar temporalmente los secretos de desarrollo y registrar un profesional ficticio activo:

```bash
export API='https://memoria-clinica-hpjrm-api-dev.ciba-1000dias-125.workers.dev'
export TOKEN='<token-de-desarrollo>'
export PROFESSIONAL_ID='<uuid-profesional-ficticio>'

curl -i -H "Authorization: Bearer $TOKEN" \
  -H "X-Professional-ID: $PROFESSIONAL_ID" \
  "$API/api/patients?birth_date=2026-02-14"

curl -i -X POST "$API/api/patients" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Professional-ID: $PROFESSIONAL_ID" \
  -H 'Content-Type: application/json' \
  -d '{"full_name":"Paciente Ficticio de Prueba","birth_date":"2026-02-14","sex":"M"}'
```

El código esperado para la fecha de ejemplo es `260214`. Si se intenta crear otra ficha con el mismo nombre y fecha, la API debe responder `409 possible_duplicate` salvo que se confirme expresamente la excepción para probar homónimos o gemelos.

## Casos obligatorios
1. Dos gemelos con igual fecha y código AAMMDD deben conservar UUID diferentes.
2. Búsqueda por fecha debe mostrar todos los nacidos ese día.
3. Búsqueda por nombre debe permitir distinguir homónimos.
4. Antecedentes y eventos deben conservar autor, fecha, origen HPJRM y registro anterior supersedido.
5. No se deben aceptar eventos de origen externo al HPJRM.
6. La auditoría y los accesos deben registrar cada operación.
7. Profesional inactivo no debe poder acceder.
8. Token ausente o incorrecto debe bloquear el acceso.
9. No debe existir borrado físico ni modificación silenciosa de registros históricos.
10. Restaurar un respaldo en un entorno separado y comparar conteos e integridad.

## Validación de vocabulario y correcciones · 31 diciembre 2026

**Implementado en el Worker de desarrollo; pendiente de prueba HTTP autenticada/D1.**

La lista blanca de `section` contiene exactamente las 18 opciones del formulario de actualización. Los cuatro códigos admitidos en `event_type` son `ingreso`, `complicacion`, `alerta_clinica` y `observacion`.

Casos negativos que deben ejecutarse cuando exista un entorno de pruebas con acceso técnico temporal y profesional ficticio autorizado:

- [ ] Rechazar sección desconocida o alterada en `POST /facts` y `POST /events` con HTTP 400 `invalid_section`.
- [ ] Rechazar `event_type` desconocido con HTTP 400 `invalid_event_type`.
- [ ] Rechazar un hecho en la sección `Hospitalización en HPJRM`; los ingresos se registran como eventos.
- [ ] Aceptar `ingreso` solo con sección `Hospitalización en HPJRM`; rechazar ingreso en otra sección y otros tipos de evento en esa sección.
- [ ] Rechazar una corrección cuyo tipo/sección/campo no coincida con el original.
- [ ] Rechazar con HTTP 409 una segunda corrección activa del mismo registro original.
- [ ] Confirmar que los originales y las correcciones permanecen append-only y auditados.

Las pruebas puras de las funciones de vocabulario se ejecutaron durante esta iteración: sintaxis de módulo correcta, 18 secciones presentes, cuatro códigos presentes y compatibilidad de secciones verificada. Los casos de base de datos, concurrencia y HTTP autenticado no se consideran ejecutados.

## Limitación de identidad
La cabecera `X-Professional-ID` identifica el profesional seleccionado, pero puede falsificarse si se usa un token compartido. Esta implementación solo permite pruebas técnicas. No usar para expedientes reales hasta integrar autenticación individual verificable.

## Integración del buscador web · 30 diciembre 2026
- [x] La interfaz consulta `GET /api/patients` en la API de desarrollo; envía `hc_code` y/o `name` como criterios.
- [x] El resultado se construye exclusivamente con filas devueltas por la API; no se incluyen registros de ejemplo ni datos de respaldo locales.
- [x] La interfaz distingue ausencia de coincidencias, sesión no válida, acceso clínico bloqueado y fallo de conectividad.
- [x] CORS permite solicitudes web sin cookies; las rutas clínicas continúan exigiendo sesión Bearer válida y la bandera `CLINICAL_ACCESS_ENABLED`.
- [x] Se desplegó la versión actualizada del Worker de desarrollo conservando los bindings D1 y secretos existentes.
- [x] Se comprobó que el deployment del Worker conserva el binding `DB` a `memoria-clinica-hpjrm-dev` y los bindings secretos.
- [x] Se comprobó sintaxis JavaScript de la interfaz y HTTP 200 del preview Vercel.
- [ ] Prueba HTTP real desde navegador del buscador autenticado, pendiente porque el acceso clínico permanece deshabilitado.
- [ ] Pruebas con registros reales no se ejecutan en desarrollo; no se crearán pacientes ficticios.
  
**Estado de acceso:** el Worker mantiene `CLINICAL_ACCESS_ENABLED=false`. Por diseño, la búsqueda clínica debe responder HTTP 423 hasta completar la aprobación de autenticación institucional. La interfaz informa este estado y no simula resultados.

## Autenticación profesional en interfaz · 30 diciembre 2026
- [x] Se incorporó pantalla de acceso profesional; la aplicación permanece oculta hasta validar una sesión.
- [x] Inicio de sesión conectado a `POST /api/auth/login` y verificación posterior mediante `GET /api/auth/me`.
- [x] Activación inicial conectada a `POST /api/auth/register/request` y `POST /api/auth/register/confirm`.
- [x] Renovación de código conectada a `POST /api/auth/recovery/request` y `POST /api/auth/recovery/confirm`.
- [x] Cierre de sesión conectado a `POST /api/auth/logout`.
- [x] El token solo vive en memoria JavaScript; no se escribe en localStorage, sessionStorage ni cookies.
- [x] El servidor rechaza `POST /api/auth/login` con HTTP 423 mientras `CLINICAL_ACCESS_ENABLED` no sea `true`; no crea sesiones en ese estado.
- [x] Se retiró el acceso administrativo simulado y el registro de acceso ficticio.
- [x] Worker de desarrollo desplegado y bindings conservados: D1 `memoria-clinica-hpjrm-dev` y secretos de autenticación/correo.
- [x] Se comprobó sintaxis JavaScript de la interfaz, HTTP 200 del preview y presencia de las rutas de autenticación en el HTML servido.
- [ ] No se ejecutó una activación real por correo ni un inicio de sesión clínico: acceso clínico deshabilitado y no se deben emitir sesiones en este entorno.
- [ ] Falta prueba de extremo a extremo con una cuenta profesional autorizada, una vez completada la aprobación institucional.
- [ ] El área de Administración permanece cerrada y requiere autenticación/roles administrativos separados.

**Límite de seguridad:** la interfaz no expone el espacio de trabajo sin sesión profesional validada. La bandera clínica no fue activada y producción no fue modificada.
