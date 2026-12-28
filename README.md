# HPJRM en línea · Memoria Clínica

Aplicación independiente para la memoria longitudinal del Servicio de Pediatría del Hospital Pediátrico Docente José Ramón Martínez Álvarez.

## Interfaz existente
- Resumen y navegación por secciones.
- Búsqueda y ficha longitudinal con datos exclusivamente ficticios.
- Formulario demostrativo de actualización.
- Informes de modificación para Jefatura.
- Módulo administrativo de interfaz, todavía sin autenticación productiva.
- Indicador de conexión con la API de desarrollo; comprueba salud y conexión a D1, no consulta expedientes.

## Infraestructura de desarrollo creada
- Base Cloudflare D1 independiente: `memoria-clinica-hpjrm-dev`.
- Migración inicial en `database/migrations/0001_initial.sql`.
- API Worker: `memoria-clinica-hpjrm-api-dev`.
- Binding D1 `DB` verificado en el Worker.
- Endpoint de salud: `https://memoria-clinica-hpjrm-api-dev.ciba-1000dias-125.workers.dev/health`.
- Configuración reproducible en `worker/wrangler.toml`.
- Esquema creado y verificado; no contiene pacientes ni profesionales reales.
- API administrativa preparada para listar, crear, modificar y desactivar profesionales, además de consultar auditoría y accesos.
- Rutas administrativas protegidas por el secreto `ADMIN_TOKEN`, todavía no configurado.
- Interfaz publicada en Vercel: `https://memoria-clinica-hpjrm.vercel.app`.

## Modelo de datos
- Profesionales autorizados.
- Pacientes con UUID interno y código AAMMDD no único, para contemplar gemelos.
- Hechos clínicos y eventos longitudinales.
- Registro de accesos y auditoría append-only.
- Correcciones mediante nuevos registros relacionados; sin sobrescritura silenciosa.
- Eliminación lógica, nunca borrado físico del paciente.

## Estado
La infraestructura inicial está desplegada y la interfaz comprueba el estado de la API. La aplicación todavía conserva los datos ficticios en el navegador y **no realiza altas, consultas ni modificaciones clínicas en D1**. La API administrativa está desplegada, pero no puede utilizarse hasta configurar su secreto de acceso. No existe autenticación institucional verificada ni está habilitado el acceso a datos clínicos reales.

## Requisitos antes del uso clínico
1. Autenticación institucional verificable y autorización por roles.
2. Pruebas de seguridad, privacidad, concurrencia y trazabilidad.
3. Validación clínica del modelo de datos y de los formularios.
4. Copias de seguridad y prueba documentada de recuperación.
5. Integración de correo institucional para avisos de acceso y modificaciones.
6. Integración autenticada con el Dashboard HPJRM.
7. Aprobación institucional para el tratamiento de datos pediátricos.

Consulta `docs/SEGURIDAD.md` antes de cualquier prueba que pueda involucrar datos reales.
