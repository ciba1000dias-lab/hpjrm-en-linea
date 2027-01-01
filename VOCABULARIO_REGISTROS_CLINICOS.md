# Vocabulario controlado de registros clínicos · Memoria Clínica HPJRM

**Estado:** contrato de interfaz para entorno de desarrollo. No constituye autorización de uso clínico.
**Fecha:** 31 de diciembre de 2026.

## 1. Principios

- Una ficha longitudinal por paciente; cada ingreso HPJRM es un evento independiente.
- Los antecedentes se registran como hechos longitudinales y los ingresos/complicaciones/alertas/observaciones como eventos.
- La procedencia no se elige en el navegador: el servidor asigna `source = "HPJRM"`.
- La autoría no se escribe libremente: el servidor toma `author_id` del actor autenticado.
- Una sección vacía significa que no hay información registrada; nunca equivale a un antecedente negativo.
- Las correcciones deben ser nuevas entradas enlazadas al registro previo mediante `supersedes_id`; no se sobrescribe ni elimina silenciosamente el dato original.

## 2. Secciones clínicas admitidas por la interfaz

Los valores se envían literalmente en el campo `section`:

1. `Antecedentes perinatales`
2. `Antecedentes patológicos personales`
3. `Antecedentes familiares relevantes`
4. `Nutrición, alimentación y crecimiento`
5. `Desarrollo psicomotor y neurodesarrollo`
6. `Antecedentes respiratorios`
7. `Antecedentes cardiovasculares`
8. `Antecedentes neurológicos`
9. `Antecedentes digestivos`
10. `Antecedentes renales y urológicos`
11. `Antecedentes endocrino-metabólicos`
12. `Antecedentes hematológicos e inmunológicos`
13. `Infecciones relevantes`
14. `Alergias y reacciones adversas`
15. `Cirugías y procedimientos`
16. `Complicaciones y secuelas`
17. `Hospitalización en HPJRM`
18. `Alertas y observaciones clínicas`

## 3. Hechos longitudinales: `patient_facts`

Endpoint: `POST /api/patients/{UUID}/facts`

Campos enviados por la interfaz:

- `section`: uno de los valores del apartado 2.
- `fact_key`: nombre breve del dato o campo clínico; obligatorio.
- `fact_value`: contenido del dato; obligatorio.
- `recorded_at`: fecha del registro en formato `YYYY-MM-DD`.

El servidor genera el UUID del hecho, asigna el paciente, el profesional autenticado, la procedencia HPJRM y la fecha técnica de creación; registra auditoría. El cliente no envía ni puede suplantar `author_id` o `source`.

## 4. Eventos clínicos: `clinical_events`

Endpoint: `POST /api/patients/{UUID}/events`

Vocabulario exacto para `event_type`:

| Código | Uso | Sección |
|---|---|---|
| `ingreso` | Nuevo episodio de hospitalización en HPJRM | Se fija en `Hospitalización en HPJRM` |
| `complicacion` | Complicación o secuela documentada | Sección clínica correspondiente |
| `alerta_clinica` | Alerta clínica documentada | Sección clínica correspondiente |
| `observacion` | Observación clínica no clasificada en los tipos anteriores | Sección clínica correspondiente |

Campos enviados:

- `event_type`: uno de los cuatro códigos anteriores.
- `section`: sección del apartado 2; para `ingreso`, se fija en `Hospitalización en HPJRM`.
- `occurred_at`: fecha del acontecimiento en formato `YYYY-MM-DD`.
- `title`: título breve; obligatorio.
- `diagnosis`: diagnóstico/motivo cuando conste; opcional.
- `description`: descripción; obligatoria.

El servidor genera el UUID del evento, asigna el profesional y la procedencia HPJRM y registra auditoría. Cada ingreso se conserva como evento separado.

## 5. Correcciones y trazabilidad

El contrato de API contempla `supersedes_id` para enlazar un nuevo hecho o evento con la entrada anterior que corrige. La interfaz de esta iteración solo habilita altas append-only y no presenta una opción de corrección hasta implementar la selección inequívoca del registro anterior y verificar la respuesta del servidor.

## 6. Brecha de validación pendiente

**Implementado en el Worker de desarrollo (31/12/2026):**
- `section` se valida contra las 18 opciones exactas del formulario.
- `event_type` solo admite `ingreso`, `complicacion`, `alerta_clinica` y `observacion`.
- Los hechos no pueden usar la sección de hospitalización; los ingresos deben usar exactamente `Hospitalización en HPJRM`; los demás eventos no pueden usar esa sección.
- Una corrección debe conservar paciente, tipo de registro y sección/campo del original.
- Un registro original no puede recibir dos correcciones activas en paralelo. El servidor rechaza la segunda con HTTP 409 `record_already_superseded`.
- Los registros continúan siendo append-only; no se modifica ni elimina físicamente el original.

**Verificación realizada:** sintaxis del módulo comprobada mediante evaluación de módulo adaptada; pruebas directas de las funciones puras confirmaron las 18 secciones, los cuatro tipos de evento y los casos de compatibilidad/rechazo descritos. No se ejecutó una petición clínica autenticada ni una prueba D1 de extremo a extremo.

**Bloqueo:** no habilitar datos reales hasta completar control de acceso institucional adicional, privacidad/gobernanza, revisión de seguridad y aprobación formal.

