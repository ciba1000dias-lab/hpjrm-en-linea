# Mapa de pantallas y propuesta visual — Memoria Clínica HPJRM

**Fecha:** 28 de diciembre de 2026  
**Estado:** propuesta técnica para revisión; todavía no es aprobación clínica ni institucional.  
**Alcance:** aplicación independiente del Portal de Pacientes y Familias. Solo datos ficticios durante desarrollo.

## 1. Decisiones de producto confirmadas

- Aplicación independiente, con repositorio y despliegue propios.
- Una ficha longitudinal por paciente; cada hospitalización es un episodio separado.
- Identificación por nombre y apellidos más HC institucional AAMMDD derivada de la fecha de nacimiento.
- Gemelos pueden compartir HC: la búsqueda presenta los nombres y exige selección explícita. Cada ficha conserva UUID interno distinto.
- Homónimos del mismo día requieren un discriminador seguro adicional antes de permitir selección o modificación.
- Cobertura desde 29 días hasta 18 años. Al cumplir 18 años, la ficha pasa a archivada, permanece conservada y sigue siendo consultable conforme a permisos.
- Solo se incorporan antecedentes y hospitalizaciones ocurridos en HPJRM.
- Las secciones sin datos se muestran como “Pendiente de completar” o “Sin información registrada”; nunca se interpretan como negativos.
- La elección de un nombre de profesional es una declaración de identidad, no autenticación. No habilita datos reales.
- Admin tiene acceso administrativo separado; solo Admin puede eliminar una ficha completa. La papelera permite restauración auditada.
- Las alertas de acceso se diseñan sin contenido clínico y registran profesional declarado, fecha y hora.

## 2. Mapa de pantallas

| ID | Pantalla | Objetivo y componentes | Acciones principales |
|---|---|---|---|
| P01 | Acceso profesional | Identificación declarativa de profesional; aviso claro de que no verifica identidad; estado de sesión y acceso restringido. | Continuar a entorno demostrativo; salir. |
| P02 | Inicio / resumen | Buscador central; contadores explicables; pacientes activos/archivados; actividad reciente y tareas pendientes. Todo indicador debe derivarse de datos disponibles, no ser decorativo. | Buscar paciente; abrir ficha; revisar pendientes. |
| P03 | Búsqueda e identificación | Búsqueda por HC/fecha de nacimiento y nombre; resultados agrupados por coincidencia; estado activo/archivado; desambiguación de gemelos y homónimos. | Seleccionar ficha inequívoca; refinar búsqueda. |
| P04 | Ficha longitudinal | Cabecera fija con nombre, HC, UUID abreviado solo para soporte, edad, estado y alertas; resumen clínico; estado de integridad de secciones. | Consultar secciones; iniciar actualización; ver ingresos. |
| P05 | Antecedentes | Perinatales, patológicos personales y familiares, alergias/reacciones adversas, cirugías/procedimientos y secuelas. Cada dato con procedencia HPJRM, fecha y autor. | Añadir/editar mediante formulario; revisar historial. |
| P06 | Crecimiento y desarrollo | Medidas seriadas disponibles, nutrición, alimentación y neurodesarrollo; fecha y unidad explícitas; sin inferir valores faltantes. | Registrar observación; consultar evolución. |
| P07 | Sistemas clínicos | Respiratorio, cardiovascular, neurológico, digestivo, renal/urológico, endocrino-metabólico, hematológico/inmunológico e infecciones. | Consultar/actualizar cada sección; marcar pendiente. |
| P08 | Episodios de hospitalización | Línea temporal cronológica; cada ingreso en tarjeta independiente con fechas, motivo, evolución resumida y vínculo a documentos/observaciones de HPJRM. | Abrir episodio; crear nuevo episodio; corregir con trazabilidad. |
| P09 | Formulario de actualización | Formularios por sección, validación inmediata, campos obligatorios mínimos, estado de guardado y confirmación del servidor. | Guardar; cancelar; revisar cambios. |
| P10 | Informes de jefatura | Resúmenes agregados y auditables, sin exposición innecesaria de identificadores; filtros por periodo y estado. | Consultar y exportar solo si se autoriza y se registra. |
| P11 | Administración | Panel separado para Admin: profesionales, permisos, estado de cuentas, configuración y revisión de auditoría. | Crear/desactivar usuario; asignar permisos; revisar actividad. |
| P12 | Papelera | Fichas eliminadas por Admin, motivo, autor y fecha; restauración explícita; eliminación definitiva sujeta a política institucional. | Restaurar; solicitar/ejecutar eliminación definitiva autorizada. |
| P13 | Auditoría | Eventos de autenticación, acceso, consulta, alta, edición, eliminación, restauración y cambio de permisos; fecha/hora común, actor y resultado. | Filtrar y revisar; exportación controlada. |
| P14 | Estado del sistema | Conectividad API, última sincronización, disponibilidad de base de datos y alertas técnicas; nunca mostrar “guardado” sin confirmación del servidor. | Reintentar; consultar incidencia. |

## 3. Navegación propuesta

**Escritorio:** barra lateral persistente con Inicio, Pacientes, Ficha clínica (contextual), Informes y, para Admin, Administración/Auditoría/Papelera. Cabecera superior con ruta, estado de conexión y profesional autenticado una vez que exista autenticación real.

**Móvil/tableta:** cabecera compacta y menú plegable; acciones clínicas primarias accesibles sin desplazamiento horizontal. Las tablas se convierten en tarjetas legibles. No se elimina contenido clínico por adaptar el diseño.

**Flujo principal:** Acceso → Inicio → Búsqueda → Desambiguación → Ficha longitudinal → Sección/Episodio → Formulario → Confirmación → Auditoría.

## 4. Dirección visual propuesta

### Identidad
- Azul marino institucional aproximado: `#102D43`.
- Azul secundario: `#173E56`.
- Teal de acción: `#2D8C86`.
- Fondo frío claro: `#F3F6F8`.
- Superficie blanca: `#FFFFFF`.
- Texto principal: `#193342`.
- Estados semánticos: verde para confirmado, ámbar para pendiente/precaución y rojo para riesgo/error; siempre acompañados de texto e icono.

La paleta parte de la identidad que ya utiliza el prototipo, para mantener continuidad, pero deberá contrastarse con WCAG antes de considerarse validada.

### Jerarquía
1. Identidad inequívoca del paciente y estado de la ficha.
2. Alertas clínicas activas, con fecha de revisión.
3. Resumen y cronología de ingresos.
4. Antecedentes y sistemas.
5. Metadatos y acciones administrativas secundarias.

### Componentes
- Tarjetas de resumen compactas, con números solo cuando exista fuente de datos.
- Línea temporal para ingresos, no una lista mezclada con antecedentes.
- Formularios por bloques clínicos, guardado explícito y mensajes de error junto al campo.
- Etiquetas de completitud por sección.
- Diálogos de confirmación para acciones destructivas.
- Skeletons y mensajes de reintento ante conexiones lentas; no simular éxito offline.
- Iconografía consistente y discreta; sin estética infantil ni ilustraciones decorativas.

### Tipografía y accesibilidad
- Sistema tipográfico nativo para reducir descargas y mejorar rendimiento.
- Texto base de 14–16 px según densidad; etiquetas nunca por debajo de 12 px.
- Contraste mínimo objetivo WCAG AA; foco de teclado visible; controles táctiles de al menos 44 px en móvil.
- Etiquetas persistentes, no depender solo de placeholders ni del color.

## 5. Criterios de interacción y estados

- **Vacío:** explicar qué falta y permitir completar; no mostrar “sin antecedentes” salvo que exista una declaración clínica explícita.
- **Carga:** indicar qué sección se está consultando; evitar bloquear toda la aplicación.
- **Error:** explicar si falló validación, conexión o autorización; conservar borrador local temporal solo si se diseña y prueba de forma segura.
- **Guardado:** mostrar confirmado únicamente tras respuesta exitosa del servidor; incluir fecha/hora y autor.
- **Conflicto de edición:** advertir y ofrecer recarga/comparación; no sobrescribir silenciosamente.
- **Archivado:** distintivo persistente, lectura según permisos y prohibición de reactivar sin regla explícita.
- **Homónimo ambiguo:** bloquear la selección hasta disponer de discriminador institucional fiable; no resolver por intuición.

## 6. Arquitectura de navegación y límites de seguridad

La interfaz no es una frontera de seguridad. Los permisos deben comprobarse en servidor para cada operación. La selección de nombre no prueba identidad. La autenticación institucional adicional, la gobernanza de datos y la autorización formal son bloqueos para cualquier uso clínico real.

Arquitectura de referencia del plan: frontend independiente; API de servidor; base de datos exclusiva; secretos solo en entorno protegido del servidor; auditoría inmutable o protegida contra modificación ordinaria; copias y restauración verificadas. No se conectará a la base de datos del Portal de Pacientes.

## 7. Priorización de implementación

**P0 — imprescindibles para el primer prototipo rediseñado:** P02, P03, P04, P05, P06, P07, P08, P09 y estados de error/guardado.

**P1 — administración y trazabilidad:** P11, P12, P13, una vez definido el modelo de permisos y la API.

**P2 — informes y operación:** P10 y P14, con métricas verificables y sin exposición innecesaria.

P01 se puede representar en demo como flujo declarativo, pero no debe confundirse con autenticación real.

## 8. Recomendaciones concretas

1. Conservar la paleta y la estructura general del prototipo como punto de partida, pero reducir el panel inicial a indicadores verificables y búsqueda prioritaria.
2. Hacer que la ficha longitudinal sea el centro del producto: cabecera de identidad, alertas, resumen y pestañas clínicas.
3. Separar visualmente antecedentes longitudinales de episodios de hospitalización.
4. Incorporar estados de completitud por sección para evitar falsos negativos.
5. Diseñar primero escritorio y móvil en paralelo, manteniendo el mismo modelo de navegación.
6. No implementar aún autenticación clínica ni almacenar información real; preparar interfaces y contratos para una futura autenticación institucional aprobada.
7. Mantener Memoria Clínica separada del Portal de Pacientes y Familias, con base de datos y despliegue independientes.

## 9. Referencias de seguridad y pediatría añadidas

- ONC, *2026 Pediatric Health Information Technology: Developer Informational Resource* (marzo de 2026): https://healthit.gov/wp-content/uploads/2026/03/2026-Pediatric-Health-Information-Technology-Developer-Informational-Resource.pdf
- AAP, *Special Requirements of Electronic Health Record Systems in Pediatrics* (2024): https://publications.aap.org/pediatrics/article/154/4/e2024068509/199440/Special-Requirements-of-Electronic-Health-Record
- AAP, *Web Services and Cloud Computing in Pediatric Care*: https://publications.aap.org/pediatrics/article/148/1/e2021052048/179924/Web-Services-and-Cloud-Computing-in-Pediatric-Care

Estas referencias respaldan la necesidad de autenticación y autorización apropiadas, auditoría, protección de transmisión y requisitos pediátricos. No sustituyen la evaluación de las normas cubanas aplicables ni una aprobación institucional local.

## 10. Estado y siguiente paso

**Hecho:** mapa de 14 pantallas, navegación, dirección visual, estados y prioridades documentados.  
**Recomendación:** iniciar el rediseño visual de P02–P04 y P08, conservando las funciones existentes y usando datos ficticios.  
**Pendiente de aprobación del usuario:** lenguaje visual final; no bloquea la construcción de un preview demostrativo.  
**Bloqueado para uso real:** autenticación institucional, privacidad/gobernanza, autorización clínica y validación de seguridad.

Siguiente entregable técnico: rediseño visual navegable con P02, P03, P04 y P08, revisión responsive y pruebas funcionales del prototipo.
