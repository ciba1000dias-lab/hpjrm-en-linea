# Seguridad y condiciones de uso · Memoria Clínica HPJRM

## Estado actual

Este entorno es exclusivamente de desarrollo. La base D1 `memoria-clinica-hpjrm-dev` contiene estructura y configuración técnica, no pacientes ni información clínica real.

El Worker `memoria-clinica-hpjrm-api-dev` está desplegado y enlazado a esa base. El endpoint de salud solo informa el estado del servicio y de la conexión.

## Acceso clínico bloqueado

La decisión funcional de mostrar una lista de profesionales y permitir seleccionar un nombre **no verifica la identidad de quien utiliza el sistema**. Por tanto, no equivale a autenticación individual ni permite atribuir con certeza una consulta o modificación a una persona.

Por seguridad:
- Las rutas clínicas permanecen bloqueadas por defecto.
- No se habilitará acceso a expedientes reales con selección de nombre como único control.
- Antes de abrir el acceso se necesita un mecanismo institucional verificable de autenticación y autorización.
- El token administrativo debe configurarse como secreto del Worker, nunca en el repositorio ni en el navegador.
- La habilitación de datos reales requiere aprobación institucional, pruebas de seguridad, revisión de privacidad y comprobación de copias de respaldo y recuperación.

## Modelo de datos

- UUID interno independiente por paciente.
- Código AAMMDD derivado de la fecha de nacimiento, no único: permite distinguir gemelos y otros nacimientos múltiples mediante nombre y UUID.
- Antecedentes y hospitalizaciones separados en registros longitudinales.
- Eventos clínicos y hechos con correcciones por supersesión, sin sobrescritura silenciosa.
- Auditoría y accesos append-only.
- Eliminación lógica de pacientes; no se permite borrado físico.

## No hacer

No cargar nombres, números de historia clínica, fechas de nacimiento ni otros datos identificables de pacientes en este entorno de desarrollo. No compartir tokens ni credenciales por chat o en el repositorio.
