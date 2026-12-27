# Memoria Clínica HPJRM — Ruta de desarrollo de 30 días

**Periodo:** 28 de diciembre de 2026 – 27 de enero de 2027  
**Objetivo:** pasar del prototipo estático a una versión estable, probada y desplegada, con arquitectura preparada para uso institucional.  
**Regla de seguridad:** el despliegue actual y cualquier versión que use datos ficticios son demostrativos. No se incorporarán datos clínicos reales hasta superar la aprobación institucional y los controles de acceso, privacidad, respaldo y auditoría.

## Resultado esperado al 27 de enero

1. Interfaz rediseñada, adaptable a móvil, tableta y computadora, con navegación clara y legible.
2. Búsqueda fiable de pacientes y ficha longitudinal única, con episodios de hospitalización separados.
3. Backend y base de datos persistente, separados del portal de pacientes.
4. Módulo de administración para profesionales, permisos, archivo y papelera recuperable.
5. Registro de auditoría de cada acceso y modificación; alertas por correo sin incluir datos clínicos.
6. Pruebas funcionales, de seguridad, recuperación y aceptación por usuarios del servicio.
7. Despliegue versionado con entorno de pruebas, producción y procedimiento de reversión.

## Semana 1 · 28 dic – 3 ene
### Definición funcional y rediseño visual

- Cerrar mapa de navegación y jerarquía de información.
- Rediseñar el inicio: resumen operativo, buscador principal, pacientes recientes autorizados y accesos rápidos.
- Rediseñar la ficha del paciente: identificación visible, alertas, resumen clínico, antecedentes y línea temporal de ingresos.
- Normalizar formularios: campos agrupados, etiquetas explícitas, validaciones y guardado con confirmación.
- Mejorar tipografía, contraste, espaciado, iconografía, estados vacíos, errores y confirmaciones.
- Optimizar para pantallas pequeñas y conexiones lentas.
- Mantener datos ficticios claramente identificados.

**Entregable:** prototipo visual navegable, aprobado antes de construir el backend.  
**Criterio de salida:** las tareas habituales pueden completarse sin buscar controles ni recorrer pantallas innecesarias.

## Semana 2 · 4 – 10 ene
### Modelo de datos y funcionamiento real

- Definir entidades: paciente, identificadores, antecedentes, episodio de ingreso, profesional, permisos, evento de auditoría y papelera.
- Crear una base de datos exclusiva para Memoria Clínica; no reutilizar la base de datos del portal de pacientes.
- Implementar API del servidor y persistencia real.
- Implementar búsqueda por historia clínica, fecha de nacimiento y nombre, con selección explícita ante gemelos y homónimos.
- Mantener UUID interno único y una ficha longitudinal por paciente.
- Separar cada ingreso como episodio independiente.
- Implementar estados activo y archivado al cumplir 18 años, sin borrado automático.
- Implementar validaciones, prevención de duplicados y control de modificaciones simultáneas.

**Entregable:** versión conectada a base de datos en entorno de pruebas.  
**Criterio de salida:** crear, consultar, actualizar, archivar y recuperar datos de prueba sin perder información.

## Semana 3 · 11 – 17 ene
### Administración, acceso, auditoría y notificaciones

- Construir módulo Admin con autenticación propia y gestión de profesionales y permisos.
- No almacenar contraseñas en el navegador ni en el repositorio; usar hash seguro en servidor y exigir cambio de la clave inicial.
- Registrar accesos, consultas relevantes, altas, cambios, eliminaciones y restauraciones con fecha, hora, usuario y operación.
- Implementar papelera recuperable; solo Admin podrá eliminar definitivamente y cada acción quedará auditada.
- Enviar alerta a hpjrmenlinea@gmail.com en cada entrada, indicando profesional seleccionado, fecha y hora. No incluir nombres de pacientes ni contenido clínico en el correo.
- Configurar copias de seguridad y probar restauración.
- Aplicar HTTPS, gestión de secretos, validación del lado servidor, límites de solicitudes y protección contra accesos no autorizados.

**Punto crítico de seguridad:** seleccionar un nombre de una lista identifica la opción elegida, pero no demuestra quién está usando el sistema. Esa modalidad, por sí sola, no es suficiente para proteger datos pediátricos reales. Se conservará la selección de profesional como parte del flujo, pero el uso clínico requiere además un mecanismo institucional aprobado que verifique o limite el acceso (por ejemplo, sesión institucional o dispositivo/entorno gestionado). Si no se aprueba ese control, la aplicación se publicará solo con datos ficticios.

**Entregable:** administración y trazabilidad funcionales en entorno de pruebas.  
**Criterio de salida:** ningún acceso o cambio queda sin registro y la restauración de una ficha eliminada funciona.

## Semana 4 · 18 – 24 ene
### Pruebas integrales y aceptación clínica

- Probar todos los flujos con pacientes y episodios ficticios.
- Probar gemelos, homónimos, historias duplicadas, pacientes archivados y fichas en papelera.
- Probar campos incompletos: nunca interpretar “sin datos” como “antecedente negativo”.
- Probar permisos de profesionales y Admin.
- Probar concurrencia, pérdida de conexión, reintento y prevención de duplicados.
- Probar alertas de correo, auditoría y restauración desde copia de seguridad.
- Revisar legibilidad, accesibilidad, funcionamiento móvil y rendimiento con conexión limitada.
- Realizar pruebas de seguridad y corregir hallazgos críticos y altos.
- Obtener aceptación documentada de usuarios designados y revisión institucional de privacidad y gobernanza.

**Entregable:** informe de pruebas, lista de incidencias cerradas y acta de aceptación.  
**Criterio de salida:** cero defectos críticos/altos abiertos y todos los casos esenciales aprobados.

## Cierre · 25 – 27 ene
### Despliegue controlado

- Congelar versión candidata y respaldar la base de datos.
- Desplegar primero a entorno de preproducción.
- Verificar dominio, HTTPS, API, correo, permisos y recuperación.
- Aprobar o rechazar el paso a producción mediante lista de control.
- Publicar versión definitiva, conservar versión anterior y probar reversión.
- Entregar guía breve de uso y administración al Servicio de Pediatría.

**Entregable:** versión desplegada y documentada. El uso con datos reales solo se habilitará si todos los requisitos institucionales y de seguridad están aprobados.

## Arquitectura propuesta

- **Interfaz:** aplicación web responsive alojada en Vercel.
- **API:** Cloudflare Workers.
- **Base de datos:** Cloudflare D1 exclusiva para Memoria Clínica, con entornos separados de pruebas y producción.
- **Correo:** servicio transaccional para alertas administrativas, sin datos identificables del paciente.
- **Repositorio:** GitHub, con cambios versionados y despliegues de prueba antes de producción.

Esta arquitectura es una propuesta de trabajo y debe validarse en la primera semana según conectividad, residencia de datos, políticas institucionales, disponibilidad y costos. La base de datos del Portal de Pacientes no se compartirá con este sistema.

## Alcance que no se debe sacrificar

- Identificación inequívoca y prevención de duplicados.
- Ficha longitudinal única y episodios independientes.
- Archivo automático al cumplir 18 años, sin eliminación.
- Papelera recuperable y eliminación definitiva exclusiva de Admin.
- Auditoría de accesos y cambios.
- Copias de seguridad y restauración probada.
- Protección de datos pediátricos y control de acceso verificable.

## Decisión de salida

El 27 de enero se podrá declarar **despliegue técnico definitivo** si la aplicación está estable, probada y documentada. Solo podrá declararse **habilitada para uso clínico real** si, además, existe aprobación institucional y se ha resuelto satisfactoriamente la verificación de identidad/acceso, privacidad, seguridad, respaldo y gobernanza. La fecha no justifica omitir esos controles.

## Seguimiento semanal

- Revisión de avance al cierre de cada semana.
- Incidencias clasificadas como críticas, altas, medias y bajas.
- No se añadirán funciones nuevas si comprometen los criterios de seguridad o la fecha de validación.
- Toda modificación de alcance deberá quedar registrada antes de ejecutarse.
