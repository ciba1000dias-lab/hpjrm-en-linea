# Revisión visual comparativa y decisiones de interfaz

**Fecha:** 1 de enero de 2027  
**Rama de trabajo:** `feature/record-empty-states-20261230`  
**Alcance:** revisión de material visual público y documentación de interfaz. No se accedió a datos de pacientes ni se usaron credenciales de demostración.

## 1. Evidencia revisada

### Bahmni
- La galería oficial separa capturas de Registro, Clínica e Ingreso/Alta, lo que confirma que los flujos hospitalarios deben tener contexto propio y no mezclarse en una pantalla genérica.
- La documentación de Patient Dashboard 2.0, actualizada el 1 de septiembre de 2026, describe una vista clínica central con paneles configurables para diagnósticos, medicación, laboratorios, imágenes y citas. También documenta paginación para tablas extensas y modo dividido para consultar la historia mientras se registra una nueva atención.
- Aplicación a HPJRM: conservar una ficha longitudinal de lectura rápida, mantener los ingresos como episodios independientes y limitar cada vista a paneles relevantes para Pediatría. No copiar el split-screen en móvil; queda como patrón opcional para escritorio/tableta cuando exista un formulario clínico real.

### OpenMRS 3
- La página oficial de demostración presenta OpenMRS 3 como una experiencia rediseñada y mantiene una ruta de exploración separada de OpenMRS 2.
- La documentación del Patient Dashboard confirma una cabecera resumida con nombre, identificador, edad y nacimiento, seguida de vistas de resumen y visitas.
- Aplicación a HPJRM: identidad inequívoca persistente, acciones contextuales y navegación por secciones. Se descarta replicar la estructura genérica de visitas de OpenMRS porque HPJRM necesita que la ficha longitudinal y cada hospitalización sean conceptos distintos.

### Prototipo HPJRM en la rama de trabajo
- El HTML actual contiene navegación lateral adaptable, cabecera longitudinal, indicadores de resumen, pestañas clínicas, estados de completitud y reglas responsive.
- La consulta de detalle ya se orienta a cargar la ficha desde la API de desarrollo en lugar de resolverla desde una colección local.
- La revisión del código no equivale a inspección visual en navegador. No hay preview Vercel enlazado al repositorio/commit actual; por tanto, no se certifican proporciones, contraste renderizado ni comportamiento real en dispositivos.

## 2. Decisiones confirmadas

1. Mantener la dirección visual azul marino/teal, fondo claro y superficies blancas, ya aplicada en el prototipo.
2. Mantener la navegación lateral en escritorio y navegación compacta en móvil, con controles táctiles de al menos 44 px.
3. Priorizar la búsqueda de pacientes y la identificación inequívoca sobre métricas decorativas.
4. Mantener la cabecera de ficha con nombre, HC, fecha de nacimiento, edad y estado. El UUID completo no debe ocupar jerarquía visual principal; puede quedar como dato técnico secundario.
5. Mantener alertas separadas y explícitas. Un contador vacío o la ausencia de alertas no debe interpretarse como ausencia de riesgo.
6. Mantener antecedentes y episodios en áreas visuales diferentes. Cada ingreso debe abrir su propio episodio.
7. Mostrar datos agregados solo si proceden de respuestas verificadas del servidor. No simular actividad, riesgo, estado de conexión o guardado.
8. Conservar estados explícitos: información registrada, pendiente de completar y sin información registrada.
9. Formularios y acciones administrativas deben mostrar autor/fecha, confirmación de servidor y trazabilidad; la interfaz no sustituye autorización del servidor.
10. La selección de un profesional sigue siendo declarativa. El acceso clínico permanece bloqueado hasta autenticación institucional adicional, gobernanza, revisión de seguridad y aprobación formal.

## 3. Ajustes priorizados para el rediseño en curso

### P0
- Verificar que las tarjetas/indicadores de inicio no muestren números de demostración ni datos no obtenidos de la API.
- Hacer que la cabecera de ficha mantenga la identidad visible sin saturación de métricas.
- Garantizar que el estado vacío de antecedentes nunca use expresiones equivalentes a “normal” o “negativo”.
- Revisar el vocabulario de eventos de la API para que solo episodios de hospitalización HPJRM entren en la cronología de ingresos.

### P1
- Reorganizar la ficha para que el resumen longitudinal y los episodios se entiendan de un vistazo en escritorio.
- En móvil, convertir tablas a tarjetas sin pérdida de campos ni acciones.
- Comprobar foco visible, contraste WCAG AA y lectura con zoom.

### P2
- Evaluar modo dividido escritorio/tableta solo cuando el formulario de actualización esté conectado a persistencia real y exista una necesidad demostrada.
- Añadir paginación o carga incremental si las listas reales lo requieren; no introducirla preventivamente en listas pequeñas.

## 4. Límites de esta revisión

- Se revisaron capturas oficiales publicadas y documentación actual de Bahmni/OpenMRS, no una sesión autenticada completa de sus demos.
- Se leyó el HTML versionado de la rama de trabajo, pero no se pudo inspeccionar el renderizado en navegador mediante un preview Vercel porque Vercel informa que no existe un proyecto enlazado a este repositorio/commit.
- No se ejecutaron pruebas automatizadas ni pruebas de accesibilidad con herramientas especializadas en esta operación.
- No se modificó el alias de producción ni se habilitó acceso clínico.

## 5. Fuentes públicas

- Bahmni, Screenshots: https://www.bahmni.org/screenshots
- Bahmni, Patient Dashboard 2.0, actualizado 1 de septiembre de 2026: https://bahmni.atlassian.net/wiki/spaces/BAH/pages/5442240665/Patient+Dashboard+2.0
- OpenMRS, Demo: https://openmrs.org/demo/
- OpenMRS, The Patient Dashboard In Depth: https://guide.openmrs.org/collecting-data/the-patient-dashboard-in-depth/

## 6. Estado

**Hecho:** revisión documental/visual de referencias públicas y decisiones de interfaz registradas.  
**Recomendación:** continuar el rediseño en la rama actual con las prioridades P0, empezando por la integridad de los datos visibles y no por retoques cosméticos.  
**Decisión del usuario/institución:** aprobación de la apariencia final y mecanismo de autenticación institucional.  
**Bloqueado:** validación visual real en navegador mientras no exista preview enlazado; habilitación clínica real mientras falten controles y aprobaciones institucionales.
