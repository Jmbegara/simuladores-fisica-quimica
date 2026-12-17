# Historial de cambios

## Modo aula 1.3.1 · En revisión

- Las nuevas sesiones presentan cada pregunta antes del sorteo, tanto en el portal como en los laboratorios independientes y portátiles. El inicio automático sigue disponible en Gestionar aula.

## Modo aula 1.3.0

- Ruleta ampliada y nombres adaptados al espacio de proyección. La animación conserva las velocidades y el frenado.
- Atómico 5.7 y Enlaces 2.7 muestran el resultado y la explicación en una ventana ampliada solo durante las partidas de aula. Se puede cerrar o pasar al siguiente reto sin repetir la evaluación.
- Portátiles regenerados con el módulo común y los dos adaptadores.

## Atómico 5.6 y Enlaces 2.7 · Pendiente de publicación
- El importador admite tildes compuestas o separadas y CSV de Windows. Los errores de validación del listado señalan la celda.

- Ambos laboratorios incorporan la cabecera común con vuelta al índice y control de pantalla completa.

- Se incorpora una jornada opcional en memoria con grupos independientes, Excel maestro, alias, exclusiones temporales, parada manual, tres velocidades y asignación directa.
- Se externaliza Modo aula 1.2.0 con licencia MIT. Los dos adaptadores usan la misma coordinación de turnos, independiente del banco de preguntas.
- Se añade Modo aula a Jugar y se conserva la integración de Ponte a prueba. Se bloquean respuestas durante la ruleta y se invalidan los turnos de ausentes.
- Se generan ambos HTML portátiles desde las entradas web y se prueban los flujos de aula con identificadores ficticios.

## Portal inicial

- Se añade el portal adaptable de JMB con dos tarjetas e ilustraciones SVG integradas.
- Laboratorio atómico 5.3 y Laboratorio de enlaces 2.4 pasan a sus respectivas carpetas como index.html. Ambos coinciden byte a byte con los originales de `be39b6a`.
- Se conservan las direcciones históricas mediante redirecciones HTML relativas desde `Laboratorio_atomico_5_3_portatil.html` y `Laboratorio_enlaces_2_4_portatil.html`.
- Se reserva modo-aula y se documenta la futura modularización.

### Validación local

Chromium bajo la subruta del proyecto superó las pruebas de navegación de ida y vuelta, ambas redirecciones, títulos con versión, selección de Oxígeno en Isótopos y apertura de Enlace covalente. Se verificó la disposición del portal sin solapamiento de tarjetas ni desbordamiento horizontal a 320, 390, 700, 768, 1024 y 1440 píxeles.

No se probó el despliegue público, otros motores de navegador ni todos los juegos.
