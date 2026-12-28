# HPJRM en línea · Memoria Clínica

Aplicación independiente para la memoria longitudinal del Servicio de Pediatría del Hospital Pediátrico Docente José Ramón Martínez Álvarez.

## Interfaz existente
- Resumen y navegación por secciones.
- Búsqueda y ficha longitudinal con datos exclusivamente ficticios.
- Formulario demostrativo de actualización.
- Informes de modificación para Jefatura.
- Módulo administrativo de interfaz, todavía sin autenticación productiva.
- Indicador de conexión con la API de desarrollo; comprueba salud y conexión a D1, no consulta expedientes.

## Infraestructura de desarrollo
- Base Cloudflare D1 independiente: `memoria-clinica-hpjrm-dev`.
- Migraciones: `database/migrations/0001_initial.sql` y `database/migrations/0002_individual_email_auth.sql` (la segunda ya aplicada a D1 de desarrollo).
- API Worker: `memoria-clinica-hpjrm-api-dev`.
- Binding D1 `DB` verificado.
- Endpoint de salud: `https://memoria-clinica-hpjrm-api-dev.ciba-1000dias-125.workers.dev/health`.
- Configuración reproducible: `worker/wrangler.toml`.
- Interfaz publicada: `https://memoria-clinica-hpjrm.vercel.app`.

## API implementada (bloqueada por defecto)
- Administración: listar, crear, modificar y desactivar profesionales; consultar auditoría y registro de accesos.
- Pacientes: búsqueda por fecha de nacimiento, nombre o código AAMMDD; alta con detección de posible duplicado; consulta de ficha.
- Antecedentes: consulta y creación de hechos clínicos.
- Hospitalizaciones/eventos: consulta y creación de episodios longitudinales.
- Código AAMMDD derivado de la fecha de nacimiento y no único, para permitir gemelos.
- Correcciones mediante nuevos registros vinculados al registro anterior; no hay sobrescritura silenciosa.
- Se incorporó en el código fuente registro inicial por correo verificado, código personal permanente, recuperación con renovación e invalidación del código anterior, sesiones revocables y notificación a Jefatura en cada inicio de sesión.
- El código personal y las sesiones se almacenan como hashes; el acceso clínico requiere una sesión válida y `CLINICAL_ACCESS_ENABLED=true`.
- La API administrativa exige el secreto `ADMIN_TOKEN`, todavía no configurado.

## Estado y límites
El esquema D1 de desarrollo ya contiene las tablas de autenticación, pero el nuevo código del Worker aún está pendiente de despliegue. La cuenta Cloudflare no tiene actualmente una zona DNS incorporada y verificada para Email Service; por tanto, el envío real de correos todavía no está operativo. La interfaz conserva los datos ficticios en el navegador y **no realiza altas, consultas ni modificaciones clínicas en D1**. Las rutas clínicas permanecen bloqueadas. No usar datos reales.

## Próximas etapas
1. Incorporar un dominio emisor a Cloudflare DNS y completar la configuración de Cloudflare Email Service.
2. Configurar los secretos del Worker y desplegar la nueva versión de la API.
3. Probar registro, recuperación, renovación, revocación, sesiones y notificaciones.
4. Integrar la interfaz con las rutas de autenticación y la API clínica.
5. Pruebas funcionales y de seguridad, incluyendo gemelos, duplicados, concurrencia y correcciones.
6. Copias de seguridad y prueba documentada de recuperación.
7. Aprobación institucional para el tratamiento de datos pediátricos.

Consulta `docs/SEGURIDAD.md` y `docs/PRUEBAS_API.md`. No introducir datos identificables de pacientes en el entorno de desarrollo.
