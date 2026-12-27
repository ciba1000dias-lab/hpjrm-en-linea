# HPJRM en línea · Memoria Clínica

Primera entrega: prototipo web móvil de Memoria Clínica HPJRM.

## Incluye
- Inicio y navegación entre secciones.
- Búsqueda en registros ficticios por código o historia de demostración.
- Ficha longitudinal con secuencia de ingresos, factores de riesgo, complicaciones y observaciones.
- Formulario de actualización clínica de demostración.
- Bandeja local de informes de modificación para Jefatura.

## Estado
Esta entrega es un **prototipo de interfaz**. No está conectada a una base de datos, autenticación, API ni Dashboard institucional. Los cambios se conservan solo durante la sesión abierta del navegador. No introducir datos reales ni identificables de pacientes.

## Requisitos antes del uso clínico
1. Alojamiento institucional autorizado y HTTPS.
2. Autenticación individual y control de roles.
3. Identificación inequívoca del paciente y prevención de homónimos.
4. API y base de datos central con cifrado, copias de seguridad y auditoría inmutable.
5. Control de concurrencia, validación y revisión de cambios.
6. Integración autenticada con el Dashboard HPJRM, mostrando informes solo cuando existan modificaciones.
7. Evaluación institucional de privacidad, seguridad y gobernanza de datos pediátricos.

## Publicación
El archivo `index.html` es una página estática. La publicación requiere configurar un alojamiento y un dominio institucional; este repositorio no tiene un despliegue activo confirmado.
