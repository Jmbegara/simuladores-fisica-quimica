# Simuladores de Física y Química · JMB

Aplicaciones educativas de JMB para 3.º de ESO. El [portal](./index.html) reúne dos laboratorios.

| Aplicación | Ruta en GitHub Pages | Versión incluida |
| --- | --- | --- |
| [Laboratorio atómico](./laboratorio-atomico/index.html) | `./laboratorio-atomico/` | 5.6 |
| [Laboratorio de enlaces](./laboratorio-enlaces/index.html) | `./laboratorio-enlaces/` | 2.7 |

## Modo aula 1.2.0

Ambos simuladores comparten [Modo aula](modo-aula/README.md). Está desactivado por defecto en **Jugar** y **Ponte a prueba**. La gestión del alumnado y los resultados es local. Pulsa **Iniciar jornada de aula** en el portal para compartir los turnos entre laboratorios en esa pestaña. Las entradas directas y los portátiles mantienen sesiones independientes. [Plantilla Excel vacía](modo-aula/Plantilla_alumnado.xlsx).

## Uso local

Desde la raíz del repositorio ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` y abre `http://127.0.0.1:8000/`. No se necesita compilación. Para distribuir cada laboratorio en un archivo, ejecuta `python3 tools/build_portables.py` y utiliza el [portátil de Atómico](laboratorio-atomico/Laboratorio_atomico_5_6_portatil.html) o el [portátil de Enlaces](laboratorio-enlaces/Laboratorio_enlaces_2_7_portatil.html). Para el sitio web conserva la estructura de carpetas, incluida modo-aula/. El portal y las redirecciones usan rutas de directorio y requieren un servidor que resuelva index.html.

## Publicación y mantenimiento

GitHub Pages está configurado para servir la raíz de main. Revisa los cambios en una rama independiente antes de fusionarlos. Para compartir una aplicación usa la ruta de su carpeta bajo `/simuladores-fisica-quimica/`. Los dos HTML antiguos de la raíz conservan los enlaces históricos mediante redirecciones y un enlace manual.

Conserva las licencias y créditos de cada aplicación y del módulo común. Mantén su dirección al actualizar la versión. Consulta las [instrucciones de mantenimiento](AGENTS.md), el [plan de evolución](ROADMAP.md) y el [historial](CHANGELOG.md).
