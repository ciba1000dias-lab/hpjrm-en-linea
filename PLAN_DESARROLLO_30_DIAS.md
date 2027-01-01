# Memoria Clínica HPJRM — Ruta de desarrollo de 30 días

**Periodo:** 27 de diciembre de 2026 – 27 de enero de 2027  
**Objetivo:** transformar el prototipo estático en una aplicación visualmente sólida, funcional, probada y desplegada, sin habilitar datos clínicos reales antes de la aprobación institucional y de seguridad.

## Fase preliminar · 27–29 diciembre
### Investigación de referentes y definición de criterios

**Objetivo:** estudiar herramientas reales antes de seguir diseñando, para evitar inventar una interfaz desde cero.

Referentes iniciales:
- **Cellma Pediatric EMR:** especialización pediátrica, registro longitudinal, crecimiento, desarrollo, perfiles de cuidadores y recorridos asistenciales pediátricos.
- **OpenMRS:** ficha clínica configurable, formularios, seguimiento de diagnósticos, permisos granulares, auditoría e interoperabilidad.
- **Bahmni:** flujo hospitalario integrado, diseño para entornos con recursos limitados, adaptación a procesos locales y funcionamiento con infraestructura hospitalaria.
- **OpenEMR:** estructura de historia clínica, problemas, medicamentos, alergias, inmunizaciones, formularios y gráficas de crecimiento.
- **AHRQ Children’s EHR Format y recomendaciones AAP/ONC:** lista de comprobación para necesidades específicas de pediatría.

Actividades:
1. Revisar capturas, demos públicas, documentación y flujos principales de cada referente.
2. Comparar navegación, panel inicial, búsqueda, ficha longitudinal, cronología de ingresos, formularios, alertas, administración y reportes.
3. Separar buenas prácticas visuales de funcionalidades que sí son necesarias para HPJRM.
4. Elaborar una matriz comparativa con: referente, elemento observado, valor para HPJRM, adaptación propuesta, complejidad y prioridad.
5. Definir una dirección visual propia para HPJRM, sin copiar marcas ni pantallas protegidas.
6. Revisar requisitos pediátricos esenciales: crecimiento, desarrollo, inmunizaciones, alergias, medicación, cuidadores, identificación inequívoca y privacidad por edad.
7. Entregar una propuesta visual y una lista de decisiones concretas para el usuario.

**Entregable:** informe breve de benchmarking, matriz comparativa y propuesta de diseño.  
**Criterio de salida:** referentes estudiados y criterios de diseño/funcionalidad justificados antes de rediseñar la interfaz.

## Semana 1 · 30 diciembre – 5 enero
### Rediseño visual y cierre funcional

- Rediseñar el inicio: resumen operativo, buscador principal, accesos rápidos y estados útiles.
- Rediseñar la ficha del paciente: identidad, alertas, resumen clínico, antecedentes y línea temporal de ingresos.
- Diseñar navegación y formularios para móvil, tableta y computadora.
- Mejorar tipografía, contraste, jerarquía, espaciado, iconografía y estados vacíos/errores/confirmaciones.
- Priorizar pantallas rápidas y legibles en conexiones lentas.
- Validar el prototipo visual con el usuario antes de cerrar la estructura de datos.
- Mantener datos ficticios claramente identificados.

**Entregable:** prototipo visual navegable aprobado.  
**Criterio de salida:** flujos principales claros y diseño aprobado para implementación.

## Semana 2 · 6–12 enero
### Modelo de datos, API y funcionamiento real

- Definir entidades: paciente, identificadores, antecedentes, episodios de ingreso, profesionales, permisos, auditoría y papelera.
- Crear una base de datos exclusiva para Memoria Clínica; no reutilizar la del Portal de Pacientes.
- Implementar API del servidor y persistencia real.
- Implementar búsqueda por historia clínica, fecha de nacimiento y nombre, con selección explícita ante gemelos y homónimos.
- Mantener UUID interno único y una ficha longitudinal por paciente.
- Separar cada ingreso como episodio independiente.
- Implementar estados activo y archivado al cumplir 18 años, sin borrado automático.
- Incorporar validaciones, prevención de duplicados y control de modificaciones simultáneas.

**Entregable:** versión conectada a base de datos en entorno de pruebas.  
**Criterio de salida:** crear, consultar, actualizar, archivar y recuperar datos de prueba sin pérdida.

## Semana 3 · 13–19 enero
### Administración, acceso, auditoría, correo y respaldos

- Construir módulo Admin con autenticación propia y gestión de profesionales/permisos.
- No almacenar contraseñas en navegador ni repositorio; usar hash seguro en servidor y exigir cambio de clave inicial.
- Registrar accesos, consultas relevantes, altas, cambios, eliminaciones y restauraciones con fecha, hora, usuario y operación.
- Implementar papelera recuperable; solo Admin podrá eliminar definitivamente.
- Enviar alerta a hpjrmenlinea@gmail.com en cada entrada, con profesional seleccionado, fecha y hora, sin datos clínicos.
- Configurar copias de seguridad y probar restauración.
- Aplicar HTTPS, gestión de secretos, validación del lado servidor y límites de solicitudes.

**Punto crítico:** seleccionar un nombre en una lista no verifica identidad real. Se conservará como identificación declarativa, pero el uso clínico requiere un control institucional adicional que limite o verifique el acceso. Sin ese control, solo se permitirá el uso con datos ficticios.

**Entregable:** administración, auditoría y recuperación funcionales en pruebas.  
**Criterio de salida:** ningún acceso/cambio sin trazabilidad y restauración verificada.

## Semana 4 · 20–24 enero
### Pruebas integrales y aceptación

- Probar gemelos, homónimos, duplicados, pacientes archivados y papelera.
- Probar campos incompletos: ausencia de datos nunca equivale a antecedente negativo.
- Probar permisos, concurrencia, pérdida de conexión y reintentos.
- Verificar correos, auditoría y restauración desde copia.
- Revisar legibilidad, accesibilidad, uso móvil y rendimiento con conexión limitada.
- Realizar pruebas de seguridad y corregir hallazgos críticos/altos.
- Obtener aceptación de usuarios designados y revisión institucional de privacidad y gobernanza.

**Entregable:** informe de pruebas, incidencias cerradas y aceptación documentada.  
**Criterio de salida:** cero defectos críticos/altos abiertos y casos esenciales aprobados.

## Cierre · 25–27 enero
### Preproducción y despliegue controlado

- Congelar versión candidata y respaldar la base de datos.
- Desplegar primero a preproducción.
- Verificar dominio, HTTPS, API, correo, permisos y recuperación.
- Aprobar checklist Go/No-Go.
- Publicar versión técnica definitiva, conservar versión anterior y probar reversión.
- Entregar guía breve de uso y administración al Servicio de Pediatría.

**Entregable:** versión desplegada y documentada. El uso con datos reales solo se habilitará tras aprobar todos los requisitos institucionales y de seguridad.

## Arquitectura de trabajo propuesta

- **Interfaz:** aplicación web responsive en Vercel.
- **API:** Cloudflare Workers.
- **Base de datos:** Cloudflare D1 exclusiva para Memoria Clínica, con entornos separados de pruebas y producción.
- **Correo:** servicio transaccional para alertas administrativas, sin datos identificables del paciente.
- **Repositorio:** GitHub, con cambios versionados y despliegues de prueba antes de producción.

La arquitectura se validará en la fase preliminar según conectividad, residencia de datos, políticas institucionales, disponibilidad y costos. No se compartirá la base de datos con el Portal de Pacientes.

## Decisiones reservadas al usuario

El Dashboard diario mostrará únicamente decisiones que requieran intervención del responsable del proyecto, con:
- pregunta concreta;
- recomendación razonada;
- alternativas reales y consecuencias;
- fecha límite para decidir;
- qué parte del desarrollo queda bloqueada si no se decide;
- estado: pendiente, respondida, aplazada o bloqueante.

Las decisiones de diseño menores, refactorización y correcciones técnicas ordinarias serán resueltas autónomamente, respetando las decisiones ya fijadas. No se pedirán aprobaciones repetitivas.

Decisiones que requieren intervención humana/institucional:
1. mecanismo de control de acceso para profesionales y condiciones de uso de datos reales;
2. autorización institucional, privacidad y gobernanza de datos;
3. dominio/infraestructura definitiva si cambia el coste, residencia o exposición de datos;
4. aprobación final de aceptación clínica y habilitación de producción.

## Alcance que no se debe sacrificar

- Identificación inequívoca y prevención de duplicados.
- Ficha longitudinal única y episodios independientes.
- Archivo automático al cumplir 18 años, sin eliminación.
- Papelera recuperable y eliminación definitiva exclusiva de Admin.
- Auditoría de accesos y cambios.
- Copias de seguridad y restauración probada.
- Protección de datos pediátricos y control de acceso verificable.

## Decisión de salida

El 27 de enero podrá declararse **despliegue técnico definitivo** si la aplicación está estable, probada y documentada. Solo podrá declararse **habilitada para uso clínico real** si, además, existe aprobación institucional y se han resuelto verificación de acceso, privacidad, seguridad, respaldo y gobernanza. La fecha no justifica omitir esos controles.

## Seguimiento

- Avance autónomo diario sobre el siguiente elemento no bloqueado del plan.
- Revisión de estado desde GitHub y Vercel cuando los servicios estén accesibles.
- Incidencias clasificadas como críticas, altas, medias y bajas.
- No introducir nuevas funciones que comprometan seguridad o fecha.
- No usar datos reales durante desarrollo y pruebas.
- Informar al Dashboard de cambios, resultados verificables, bloqueos y decisiones pendientes.
- No afirmar que una tarea está terminada sin evidencia de implementación y prueba.


---

## Estado de ejecución · 1 de enero de 2027

### Fase y avance demostrado
- **Fase preliminar (27–29 dic): completada documentalmente.** Benchmarking funcional existente, mapa de 14 pantallas y propuesta visual revisados; revisión visual comparativa de OpenMRS, Bahmni, Cellma y OpenEMR documentada en `REVISION_VISUAL_REFERENTES.md`. Issue #6 cerrada.
- **Semana 1 (30 dic–5 ene): en curso.** Rediseño y ajustes funcionales del prototipo siguen en validación visual y responsive.
- **Trabajo adelantado de backend:** vocabulario clínico y reglas de corrección desplegados en el Worker de desarrollo, sin habilitar acceso clínico.

### Evidencia verificable
- Worker de desarrollo versión 10: `42ce89a1-e351-4cfa-bfbd-cdf7cdc17676`; deployment `e4789934-2f5a-4cca-a602-c2364e3ea65c`.
- Commit Worker: `c85cae9e73bbe321fc44c90e26e93b47bc936b71`.
- Preview de interfaz: https://memoria-clinica-hpjrm-6v2j0ng5h-rodneyjauregui-9051.vercel.app (READY, HTTP 200).
- Commit de interfaz/documentación: `6021b1204fe2e9a67165f67b7c274711ec1fb01b`; documentación visual posterior: `5bcd45938fede56e39c1e86f2feec4d13d833a28`.
- Pruebas ejecutadas: sintaxis del módulo Worker, validación pura de las 18 secciones y cuatro tipos de evento, reglas cruzadas, lectura de bindings del Worker y verificación HTTP 200/contenido del preview.
- No ejecutadas: navegador interactivo, POST clínico autenticado/D1, concurrencia real, restauración de respaldo y envío real de correo.

### Bloqueos
- No existe binding `CLINICAL_ACCESS_ENABLED`; el acceso clínico sigue cerrado.
- La selección del profesional no verifica identidad. Se requiere autenticación institucional adicional y comprobable.
- Privacidad, gobernanza, retención/residencia de datos y aprobación institucional no están resueltas.
- No se habilitarán datos reales ni se cambiará el alias de producción.

### Siguiente paso recomendado
Crear pruebas automatizadas aisladas para D1 que cubran vocabulario, correcciones append-only, duplicidad de correcciones y concurrencia; después implementar una interfaz de corrección que seleccione el registro original de forma inequívoca. Continuar la revisión visual responsive de P02–P04 y P08.

### Decisiones pendientes (máximo tres)
1. **Control de acceso institucional:** qué mecanismo individual y verificable debe autorizarse para profesionales, además del correo/código implementado.
2. **Privacidad y gobernanza:** aprobación de finalidad, responsables, acceso, conservación, residencia y procedimiento de incidentes para datos pediátricos.
3. **Go/No-Go clínico:** autorización formal del hospital para cualquier uso con datos reales, separada del despliegue técnico.

**Clasificación:** hecho = cambios y pruebas descritos; recomendación = pruebas D1 aisladas y UI de corrección; decisión del usuario/institución = los tres puntos anteriores.
