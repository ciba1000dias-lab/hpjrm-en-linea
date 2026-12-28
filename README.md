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
- Migración inicial: `database/migrations/0001_initial.sql`.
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
- Los registros clínicos se atribuyen al profesional seleccionado, pero el modo actual no verifica que esa persona sea quien usa el sistema.
- Las operaciones clínicas exigen `CLINICAL_ACCESS_ENABLED=true`, `CLINICAL_ACCESS_TOKEN` y un profesional activo. Es una barrera técnica de desarrollo, no un sustituto de autenticación individual.
- La API administrativa exige el secreto `ADMIN_TOKEN`, todavía no configurado.

## Estado y límites
La API y el esquema D1 están desplegados. La interfaz todavía conserva los datos ficticios en el navegador y **no realiza altas, consultas ni modificaciones clínicas en D1**. Las rutas clínicas responden bloqueadas por defecto. No existe autenticación institucional verificable ni está habilitado el uso con datos reales.

## Próximas etapas
1. Decidir e implementar autenticación institucional verificable y autorización por roles.
2. Integrar la interfaz con la API, una vez aprobado el modelo de identidad.
3. Pruebas funcionales y de seguridad, incluyendo gemelos, duplicados, concurrencia y correcciones.
4. Copias de seguridad y prueba documentada de recuperación.
5. Correo institucional para alertas de acceso y modificaciones.
6. Integración autenticada con el Dashboard HPJRM.
7. Aprobación institucional para el tratamiento de datos pediátricos.

Consulta `docs/SEGURIDAD.md` y `docs/PRUEBAS_API.md`. No introducir datos identificables de pacientes en el entorno de desarrollo.
