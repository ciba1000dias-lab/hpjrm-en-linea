# Benchmark preliminar — referentes para Memoria Clínica HPJRM

**Fecha de revisión:** 27 de diciembre de 2026  
**Propósito:** extraer patrones funcionales y visuales de sistemas clínicos existentes. No se copiarán interfaces, marcas ni código propietario. La comparación se basa en documentación pública de los proveedores y organismos citados; no equivale a una prueba práctica de cada producto.

## Matriz comparativa

| Referente | Aportes observables | Qué adaptar a HPJRM | Límites / precauciones |
|---|---|---|---|
| Cellma Pediatric EMR | Producto orientado a pediatría; registro infantil longitudinal; crecimiento, desarrollo, inmunizaciones y continuidad desde recién nacido hasta adolescencia. | Ficha del paciente organizada alrededor de la trayectoria pediátrica; alertas de crecimiento/desarrollo; vista cronológica; datos del cuidador cuando sean necesarios. | Producto comercial; la información pública no permite evaluar toda la experiencia ni confirmar costes/disponibilidad para Cuba. |
| OpenMRS | Plataforma abierta y configurable; formularios clínicos; seguimiento de diagnósticos; gestión de usuarios y permisos granulares; auditoría; APIs e interoperabilidad. | Modelo de datos extensible; formularios estructurados; roles/permisos en servidor; auditoría de cambios; API separada de la interfaz. | Requiere configuración e implementación técnica; no adoptar módulos innecesarios para el alcance local. |
| Bahmni | Sistema hospitalario modular que integra registro clínico y flujos de hospital; se presenta para entornos con recursos limitados y puede operar en infraestructura local sin depender continuamente de Internet. | Priorizar flujos hospitalarios simples; pensar en conectividad intermitente; modularidad y posibilidad de instalación institucional. | Arquitectura más amplia que la memoria longitudinal solicitada; evitar incorporar facturación, inventario o módulos ajenos al alcance. |
| OpenEMR | Historia clínica general con encuentros, problemas, medicamentos, inmunizaciones, alergias, formularios configurables y gráficas de crecimiento. | Secciones clínicas normalizadas; formularios por grupos; resumen de problemas y alergias; crecimiento con medidas seriadas si se incorpora al alcance. | No es un sistema exclusivamente pediátrico; revisar qué funciones son útiles para hospitalización pediátrica. |
| AHRQ Children’s EHR Format / AAP | Marcos de referencia para datos y flujos específicos de niños: crecimiento, desarrollo, inmunizaciones, recién nacido, identificación, cuidadores y privacidad pediátrica. | Usarlos como checklist de integridad clínica y de seguridad; distinguir datos no registrados de negativos clínicos. | Son guías/requisitos de referencia, no interfaces listas para instalar. |

## Recomendación de dirección de producto

No conviene clonar un EHR general. La solución más adecuada es una **memoria pediátrica longitudinal hospitalaria, ligera y centrada en el paciente**, con un diseño propio que combine:

1. **La estructura pediátrica de Cellma:** trayectoria del niño, crecimiento y desarrollo.
2. **La flexibilidad de OpenMRS:** formularios configurables, roles, auditoría e interoperabilidad.
3. **La orientación de Bahmni a entornos hospitalarios con conectividad limitada:** interfaz ligera, tolerancia a interrupciones y flujos sencillos.
4. **La organización clínica de OpenEMR:** problemas, alergias, medicamentos, inmunizaciones y formularios estructurados.
5. **El checklist AHRQ/AAP:** asegurar que el sistema no se limite a ser una carpeta de antecedentes, sino que contemple necesidades propias de pediatría.

## Traducción a decisiones concretas de interfaz

### Inicio
- Buscador como acción principal.
- Acceso directo a pacientes activos, archivados y episodios recientes, siempre según permisos.
- Indicadores solo de datos reales: total de fichas, pacientes activos/archivados y alertas pendientes.
- No convertir el inicio en un panel de estadísticas decorativas.

### Ficha longitudinal
- Encabezado persistente con identificadores, edad, estado y alertas.
- Resumen clínico de lectura rápida.
- Línea temporal de episodios HPJRM, cada ingreso como registro independiente.
- Secciones clínicas agrupadas por sistemas y antecedentes.
- Estado explícito por sección: registrado, pendiente de completar o sin información registrada.

### Formularios
- Campos agrupados y progresivos, no un formulario interminable.
- Etiquetas visibles, controles accesibles y validación inmediata.
- Guardado con confirmación, autor y fecha.
- Diferenciar corrección de un dato previo de una nueva observación clínica.

### Administración
- Panel separado de la vista clínica.
- Gestión de profesionales y permisos.
- Papelera con restauración, eliminación definitiva exclusiva de Admin y auditoría.
- No presentar la selección de un nombre como autenticación real.

### Conectividad
- Carga ligera, pocos recursos externos, mensajes claros ante pérdida de conexión.
- No indicar que un cambio se guardó hasta que el servidor confirme.
- Diseñar la estrategia offline/sincronización como una decisión técnica explícita, no improvisada.

## Principios visuales propuestos

- Identidad institucional sobria: azul petróleo/marino, teal moderado, fondos claros y estados semánticos discretos.
- Jerarquía fuerte: identificación y alertas primero; acciones después; información secundaria al final.
- Tipografía legible, espacio en blanco y tarjetas funcionales, no decoración excesiva.
- Navegación lateral en escritorio y navegación compacta en móvil.
- Accesibilidad: contraste suficiente, controles táctiles amplios y etiquetas explícitas.
- Evitar ilustraciones infantiles/cartoon: es una herramienta clínica profesional.

## Decisiones que quedan reservadas al usuario/institución

1. Aprobar el lenguaje visual institucional una vez presentada la primera propuesta navegable.
2. Definir con la institución el mecanismo de control de acceso para profesionales.
3. Aprobar condiciones de privacidad, gobernanza y habilitación de datos reales.
4. Aprobar la salida clínica final, separada del despliegue técnico.

## Fuentes consultadas

- Cellma Pediatric EMR: https://www.riomed.com/cellma-paediatrics-and-neonatology/
- OpenMRS Product: https://openmrs.org/product/
- Bahmni: https://www.bahmni.org/
- OpenEMR Features: https://www.open-emr.org/wiki/index.php/OpenEMR_Features
- AHRQ Children’s Electronic Health Record Format: https://digital.ahrq.gov/health-it-tools-and-resources/pediatric-resources/childrens-electronic-health-record-ehr-format
- American Academy of Pediatrics, Selecting an EHR: https://www.aap.org/en/practice-management/health-information-technology/selecting-an-ehr/
- AAP, Special Requirements of Electronic Health Record Systems in Pediatrics (2024): https://publications.aap.org/pediatrics/article/154/4/e2024068509/199440/Special-Requirements-of-Electronic-Health-Record
