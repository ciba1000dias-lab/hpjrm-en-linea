# Seguridad y condiciones de uso · Memoria Clínica HPJRM

## Estado
Este es un entorno de desarrollo. La base D1 `memoria-clinica-hpjrm-dev` contiene el esquema técnico y configuración, no pacientes ni profesionales reales. El Worker `memoria-clinica-hpjrm-api-dev` está desplegado y enlazado a D1.

## Acceso clínico cerrado
La selección de un nombre profesional no verifica identidad. No equivale a autenticación individual ni permite atribuir con certeza una consulta o modificación. Por tanto:
- Las rutas clínicas permanecen bloqueadas por defecto.
- No se habilitará acceso a expedientes reales con selección de nombre como único control.
- Se incorporó autenticación individual por correo verificado y código personal permanente. Las rutas clínicas usan una sesión revocable emitida tras validar ese código; la identidad depende de que el correo individual pertenezca realmente al profesional autorizado.
- No activar `CLINICAL_ACCESS_ENABLED` ni configurar un token para uso clínico real hasta que exista autenticación institucional verificable.
- El secreto administrativo `ADMIN_TOKEN` debe configurarse solo como secreto del Worker, nunca en GitHub ni en el navegador.
- La habilitación real requiere aprobación institucional, revisión de privacidad, pruebas de seguridad y verificación de respaldos y recuperación.

## Rutas implementadas
- `GET /health`: estado del servicio y conexión D1, sin datos clínicos.
- `GET /api/patients?birth_date=YYYY-MM-DD&name=...&hc_code=AAMMDD`: búsqueda.
- `POST /api/patients`: alta, con comprobación de posible duplicado y confirmación explícita para casos homónimos/gemelos.
- `GET /api/patients/{uuid}`: ficha con antecedentes y eventos.
- `GET|POST /api/patients/{uuid}/facts`: consulta y alta de antecedentes/hechos.
- `GET|POST /api/patients/{uuid}/events`: consulta y alta de hospitalizaciones y otros eventos HPJRM.
- `GET|POST|PATCH|DELETE /api/admin/professionals` (PATCH/DELETE sobre un UUID): gestión administrativa, protegida por `ADMIN_TOKEN`.
- `GET /api/admin/audit` y `GET /api/admin/access-logs`: consulta de trazabilidad, protegidas por `ADMIN_TOKEN`.

Las rutas clínicas requieren una sesión revocable emitida tras validar el código personal, además de que `CLINICAL_ACCESS_ENABLED=true`. El backend de autenticación está incorporado al Worker y el esquema D1 fue migrado; el backend todavía no está integrado con la interfaz web. El envío real de correo requiere configurar un dominio emisor en Cloudflare Email Service y los secretos del Worker. Ver `docs/AUTENTICACION.md`. Los registros de antecedentes y eventos son append-only; las correcciones se incorporan como nuevos registros vinculados mediante `supersedes_id`. El código AAMMDD no es único: gemelos comparten fecha y código y se distinguen mediante UUID y nombre.

## Datos y trazabilidad
- Solo se admiten hechos y eventos cuyo origen se fija en HPJRM.
- Auditoría y accesos son append-only.
- No se permite borrado físico de pacientes.
- Los cambios demográficos de paciente no están habilitados en la API clínica actual.
- No se deben introducir nombres, historias clínicas, fechas de nacimiento ni otros identificadores reales en desarrollo.

## Pruebas obligatorias antes de producción
1. Verificación de que cada correo individual corresponde al profesional autorizado, sesiones revocables y autorización por rol.
2. Pruebas de acceso indebido, suplantación, CSRF/CORS, validación de entradas y límites de consulta.
3. Pruebas de gemelos, duplicados, fechas, concurrencia y correcciones.
4. Cifrado en tránsito y en reposo, políticas de retención y acceso mínimo.
5. Copias de seguridad y restauración probada.
6. Avisos institucionales y revisión de auditoría.
7. Aprobación institucional para el tratamiento de datos pediátricos.
