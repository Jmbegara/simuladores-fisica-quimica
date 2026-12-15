# Mantenimiento de los simuladores de JMB

- Trabaja en una rama independiente y solicita revisión mediante pull request. La raíz de main alimenta GitHub Pages.
- Conserva a JMB como autor, así como las fuentes, créditos, licencias y versiones internas. Evita cambios científicos o en los juegos durante tareas de estructura.
- Usa rutas relativas. Mantén cada entrada en laboratorio-*/index.html y conserva los dos archivos de redirección. Guarda futuros módulos y recursos específicos dentro de la carpeta de su aplicación.
- No incluyas datos identificativos de alumnos, tampoco en pruebas ni ejemplos. Mantén Modo aula en modo-aula/modo-aula.js. Regenera los portátiles con `python3 tools/build_portables.py` y ejecuta las pruebas indicadas en modo-aula/README.md.

## Validación antes de entregar

Sirve el directorio padre del repositorio con el comando del README y entra por /simuladores-fisica-quimica/. Comprueba las dos tarjetas y la vuelta con el navegador. Abre ambos enlaces históricos y verifica el destino y el título. En Isótopos selecciona Oxígeno y en el otro laboratorio selecciona Covalente. Revisa errores de consola y de red. Comprueba en móvil y escritorio que las tarjetas no se solapan y que no hay desplazamiento horizontal.
