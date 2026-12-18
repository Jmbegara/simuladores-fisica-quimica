# Simuladores de Física y Química · JMB

Aplicaciones educativas de JMB para 3.º de ESO. El [portal](./index.html) reúne dos laboratorios.

| Aplicación | Ruta en GitHub Pages | Versión incluida |
| --- | --- | --- |
| [Laboratorio atómico](./laboratorio-atomico/index.html) | `./laboratorio-atomico/` | 5.7 |
| [Laboratorio de enlaces](./laboratorio-enlaces/index.html) | `./laboratorio-enlaces/` | 2.7 |

## Modo aula 1.3.1

Ambos simuladores comparten [Modo aula](modo-aula/README.md). Está desactivado por defecto en **Jugar** y **Ponte a prueba**. La gestión del alumnado y los resultados es local. Pulsa **Iniciar jornada de aula** en el portal para compartir los turnos entre laboratorios en esa pestaña. Las entradas directas y los portátiles mantienen sesiones independientes. [Plantilla Excel vacía](modo-aula/Plantilla_alumnado.xlsx).

## Uso local

La cabecera de ambos laboratorios comparte diseño y controles en `comunes/cabecera.css` y `comunes/cabecera.js`. «Volver al índice» conserva la jornada iniciada en el portal. Si abres una sesión independiente, guarda sus datos antes de salir. En un portátil separado del ZIP, el enlace al índice requiere que el portal siga en la carpeta superior.

Desde la raíz del repositorio ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` y abre `http://127.0.0.1:8000/`. No se necesita compilación. Para distribuir cada laboratorio en un archivo, ejecuta `python3 tools/build_portables.py` y utiliza el [portátil de Atómico](laboratorio-atomico/Laboratorio_atomico_5_7_portatil.html) o el [portátil de Enlaces](laboratorio-enlaces/Laboratorio_enlaces_2_7_portatil.html). Para el sitio web conserva la estructura de carpetas, incluida modo-aula/. También puedes descomprimir el ZIP completo y abrir index.html desde el disco. Las tarjetas y los dos enlaces históricos abren archivos explícitos. En modo local cada laboratorio tiene su propia sesión. La jornada compartida requiere HTTP o HTTPS.

## Publicación y mantenimiento

La rama de distribución `pages` reúne dos versiones. Su raíz contiene `main` y la carpeta `pruebas/` contiene la rama en revisión, con un aviso visible en el portal. Configura GitHub Pages para publicar desde `pages` y `/ (root)`. La dirección de pruebas es pública y solo debe usarse con datos ficticios.

Para actualizar ambas rutas, después de subir una rama revisada o fusionar cambios en main, ejecuta desde la raíz con Python 3 y Git:

```sh
python3 tools/publicar_pages.py modo-aula-compartido
python3 tools/publicar_pages.py modo-aula-compartido --publicar
```

El primer comando prepara el árbol local y muestra los commits. El segundo actualiza la rama de distribución. Sustituye el nombre por la rama remota que quieras probar. Usa `main` si ya no hay una revisión pendiente. Las rutas permanecen estables. Con esta configuración, los cambios en main necesitan este paso de publicación para llegar a la web. No edites la rama pages a mano.

Revisa los cambios en una rama independiente antes de fusionarlos. Para compartir una aplicación usa la ruta de su carpeta bajo `/simuladores-fisica-quimica/`. Los dos HTML antiguos de la raíz conservan los enlaces históricos mediante redirecciones y un enlace manual.

Conserva las licencias y créditos de cada aplicación y del módulo común. Mantén su dirección al actualizar la versión. Consulta las [instrucciones de mantenimiento](AGENTS.md), el [plan de evolución](ROADMAP.md) y el [historial](CHANGELOG.md).
