# HPJRM en línea · Memoria Clínica

Aplicación independiente para la memoria longitudinal del Servicio de Pediatría del Hospital Pediátrico Docente José Ramón Martínez Álvarez.

## Interfaz existente
- Resumen y navegación por secciones.
- Búsqueda y ficha longitudinal con datos exclusivamente ficticios.
- Formulario demostrativo de actualización.
- Informes de modificación para Jefatura.
- Módulo administrativo de interfaz, todavía sin autenticación productiva.

## Infraestructura de desarrollo creada
- Base Cloudflare D1 independiente: `memoria-clinica-hpjrm-dev`.
- Migración inicial en `database/migrations/0001_initial.sql`.
- API Worker: `memoria-clinica-hpjrm-api-dev`.
- Binding D1 `DB` verificado en el Worker.
- Configuración reproducible en `worker/wrangler.toml`.
- El esquema no contiene pacientes: solo estructura y configuración técnica.
- El endpoint clínico permanece bloqueado; el acceso de Admin requiere un secreto que todavía no se ha configurado.

## Modelo de datos
- Profesionales autorizados.
- Pacientes con UUID interno y código AAMMDD no único, para contemplar gemelos.
- Hechos clínicos y eventos longitudinales.
- Registro de accesos y auditoría append-only.
- Correcciones mediante nuevos registros relacionados; sin sobrescritura silenciosa.
- Eliminación lógica, nunca borrado físico del paciente.

## Estado
La interfaz inicial sigue siendo demostrativa. La persistencia y el Worker de desarrollo ya están creados, pero la aplicación web todavía no está conectada a la API. No existe autenticación institucional verificada ni está habilitado el acceso a datos clínicos reales.

## Requisitos antes del uso clínico
1. Autenticación institucional verificable y autorización por roles.
2. Pruebas de seguridad, privacidad, concurrencia y trazabilidad.
3. Validación clínica del modelo de datos y de los formularios.
4. Copias de seguridad y prueba documentada de recuperación.
5. Integración de correo institucional para avisos de acceso y modificaciones.
6. Integración autenticada con el Dashboard HPJRM.
7. Aprobación institucional para el tratamiento de datos pediátricos.

Consulta `docs/SEGURIDAD.md` antes de cualquier prueba que pueda involucrar datos reales.
