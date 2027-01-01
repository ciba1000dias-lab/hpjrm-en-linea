# Revisión visual comparativa de referentes · Memoria Clínica HPJRM

**Fecha de revisión:** 1 de enero de 2027  
**Propósito:** cerrar la revisión visual pendiente de la fase preliminar. Esta nota complementa, no repite, el benchmarking funcional de `REFERENTES_Y_MATRIZ_COMPARATIVA.md`.  
**Alcance:** revisión de capturas, documentación visual y demos públicas descritas por sus responsables. No se introdujeron datos reales ni se usaron credenciales de terceros.

## 1. Evidencia observada y límites

### OpenMRS Reference Application / OpenMRS 3
- La guía de Patient Overview describe una cabecera con nombre, sexo, fecha de nacimiento e identificador; paneles separados de diagnósticos, visitas recientes, signos vitales y gráficas de peso; las acciones dependen de privilegios y configuración local.
- La guía de selección exige revisar los resultados coincidentes y comprobar el encabezado del paciente antes de continuar. La documentación reconoce que varias fichas similares requieren refinamiento y procedimiento local de identificación.
- OpenMRS 3 se presenta oficialmente como una renovación de la experiencia de usuario frente a OpenMRS 2; el demo público está disponible, aunque esta revisión no realizó inicio de sesión ni pruebas interactivas.
- **Adoptar:** identidad del paciente persistente en cabecera; visitas recientes como unidad temporal; paneles clínicos modulares; acciones condicionadas por permisos; búsqueda que no resuelva automáticamente coincidencias ambiguas.
- **No copiar:** distribución exacta de los paneles ni su terminología; el modelo HPJRM tiene episodios de ingreso longitudinales propios y reglas de identificación diferentes.

Fuentes:
- https://openmrs.atlassian.net/wiki/spaces/docs/pages/25465938
- https://openmrs.atlassian.net/wiki/spaces/docs/pages/25465850
- https://openmrs.org/demo/

### Bahmni
- La documentación de Patient Dashboard 2.0 describe una vista clínica central con controles configurables para diagnósticos, medicación, laboratorio, imagen, citas y otros datos, con la intención de ofrecer una síntesis útil en una sola pantalla.
- Las capturas oficiales muestran flujos diferenciados de registro, clínica e ingreso/alta; la documentación del IPD Dashboard describe paneles desplegables y navegación lateral para saltar a secciones.
- **Adoptar:** ficha como centro de trabajo; paneles configurables; separación clara de los flujos de ingreso; navegación por secciones sin mezclar episodios con antecedentes.
- **Adaptar:** no reproducir un dashboard cargado de módulos que HPJRM aún no tiene ni simular resultados de laboratorio, medicación o imágenes inexistentes.

Fuentes:
- https://bahmni.atlassian.net/wiki/spaces/BAH/pages/5442240665/Patient+Dashboard+2.0
- https://www.bahmni.org/screenshots
- https://bahmni.atlassian.net/wiki/spaces/BAH/pages/3719102466/IPD+Dashboard

### Cellma / RioMed
- Las páginas oficiales de pediatría describen plantillas estructuradas para evaluaciones infantiles, gráficas de crecimiento UK-WHO, inmunizaciones, hitos del desarrollo, PEWS y paneles de tendencias. La página pública ofrece imágenes de producto, pero no se encontró una demo clínica pública abierta que permita validar el flujo real de trabajo.
- La aplicación móvil Cellma User se describe como acceso rápido a citas, medicación, investigaciones y diagnósticos; las capturas de tienda son de un producto móvil y no equivalen a una inspección de la aplicación web clínica.
- **Adoptar como requisitos funcionales, no como patrón visual probado:** crecimiento y desarrollo pediátrico estructurados, inmunizaciones y datos por etapa de edad.
- **No concluir:** que una captura promocional demuestre usabilidad real, rendimiento o adecuación a las condiciones de conectividad de HPJRM.

Fuentes:
- https://www.riomed.com/cellma-paediatrics-and-neonatology/
- https://www.riomed.com/paediatrics-department/
- https://cellma-user-portal.appstor.io/

### OpenEMR
- El proyecto mantiene una demo oficial de OpenEMR 8.6.0 con perfiles de acceso diferenciados y datos de demostración que se reinician diariamente.
- La documentación del Patient Dashboard describe un punto de acceso central a datos del paciente y accesos a historia, visitas y formularios. Las capturas de manual disponibles en los resultados públicos son antiguas; no se usan como evidencia del diseño visual actual de 8.6.0.
- **Adoptar:** diferenciación de permisos/roles y separación entre resumen, visitas y formularios; conservar acceso rápido a la ficha sin saturar la navegación.
- **No adoptar:** interfaces antiguas de navegación densa como modelo de referencia visual actual.

Fuentes:
- https://www.open-emr.org/demo/
- https://www.open-emr.org/wiki/index.php/HOWTO%3A_Create_a_New_Patient_Record_-_OpenEMR_v7

## 2. Matriz de patrones visuales aplicables

| Patrón | Evidencia | Decisión HPJRM |
|---|---|---|
| Cabecera persistente de identidad | OpenMRS Patient Overview | Adoptar: nombre, HC, fecha de nacimiento, edad, UUID abreviado de soporte y estado. |
| Resumen en paneles modulares | Bahmni Dashboard 2.0 | Adoptar con límite: solo datos existentes y de alta utilidad. |
| Visitas/ingresos como secuencia temporal | OpenMRS y Bahmni IPD | Adoptar: cada ingreso en tarjeta independiente y orden cronológico. |
| Acceso por secciones | Bahmni IPD y OpenMRS | Adoptar: pestañas de ficha y navegación contextual, sin duplicar menús. |
| Gráficas pediátricas | Cellma | Reservar para etapa de datos antropométricos estructurados y validados; no simular curvas con valores ausentes. |
| Inmunización y desarrollo | Cellma | Mantener como áreas funcionales futuras, no introducir módulos vacíos que parezcan operativos. |
| Roles y permisos | OpenEMR demo y OpenMRS | Adoptar separación conceptual de áreas clínicas y administrativas; la autorización siempre se verifica en servidor. |
| Densidad de navegación | OpenEMR legacy screenshots | Descartar como referencia visual actual; priorizar navegación corta y contexto de paciente. |
| Búsqueda con ambigüedad | OpenMRS patient selection | Adoptar: resultados explícitos, gemelos con UUID diferentes y bloqueo ante homónimos no desambiguados. |

## 3. Decisiones de diseño consolidadas

1. Mantener la dirección ya seleccionada: híbrido Bahmni + interfaz moderna, paleta azul hospitalario/marfil y densidad equilibrada.
2. La pantalla inicial prioriza buscador y acciones de Pacientes/Administración; los contadores solo se mostrarán si proceden de la API y su significado es inequívoco.
3. La ficha comienza por identificación inequívoca, estado, alertas y resumen. No presentar un mosaico de paneles clínicos sin datos.
4. Los ingresos son una cronología separada; los antecedentes son hechos longitudinales. Una corrección no sustituye ni borra silenciosamente el registro anterior.
5. La búsqueda nunca selecciona automáticamente ante coincidencias múltiples. La HC AAMMDD no es identificador único.
6. Los estados vacíos distinguen “pendiente de completar” de “sin información registrada”; nunca se convierten en una respuesta negativa.
7. En móvil, las tablas se convierten en tarjetas; se conservan los datos y las acciones esenciales.
8. No se incorporan imágenes decorativas infantiles ni elementos clínicos simulados. La identidad debe ser profesional, sobria y rápida.

## 4. Resultado de la revisión

**Hecho:** revisión documental/visual pública realizada para OpenMRS, Bahmni, Cellma y OpenEMR; se registraron patrones adoptados, adaptados y descartados con sus límites de evidencia.

**Limitación:** no se completó una prueba interactiva autenticada de las demos de OpenMRS/OpenEMR ni una demo clínica pública de Cellma. Las capturas de OpenEMR accesibles en manuales son históricas; no se extrapolan al aspecto actual de la versión 8.6.0.

**Recomendación:** continuar el rediseño de P02–P04 y P08 siguiendo estas decisiones, y validar visualmente el preview en escritorio y móvil antes de solicitar aprobación final.

**Bloqueo de uso clínico:** autenticación institucional adicional, privacidad/gobernanza, revisión de seguridad y aprobación formal. La selección del profesional no demuestra identidad.
