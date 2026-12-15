# Simuladores de Física y Química · JMB

Aplicaciones educativas de JMB para 3.º de ESO. El [portal](./index.html) reúne dos laboratorios autónomos.

| Aplicación | Ruta en GitHub Pages | Versión incluida |
| --- | --- | --- |
| [Laboratorio atómico](./laboratorio-atomico/index.html) | `./laboratorio-atomico/` | 5.3 |
| [Laboratorio de enlaces](./laboratorio-enlaces/index.html) | `./laboratorio-enlaces/` | 2.6 |

## Uso local

Desde la raíz del repositorio ejecuta `python3 -m http.server 8000 --bind 127.0.0.1` y abre `http://127.0.0.1:8000/`. No se necesita compilación. Para usar un laboratorio sin servidor, abre directamente el archivo index.html de su carpeta. El portal y las redirecciones usan rutas de directorio y requieren un servidor que resuelva index.html.

## Publicación y mantenimiento

GitHub Pages está configurado para servir la raíz de main. Revisa los cambios en una rama independiente antes de fusionarlos. Para compartir una aplicación usa la ruta de su carpeta bajo `/simuladores-fisica-quimica/`. Los dos HTML antiguos de la raíz conservan los enlaces históricos mediante redirecciones y un enlace manual.

Cada aplicación conserva sus recursos, créditos y avisos de licencia dentro del HTML. Mantén su dirección al actualizar la versión. Consulta las [instrucciones de mantenimiento](AGENTS.md), el [plan de evolución](ROADMAP.md) y el [historial](CHANGELOG.md).
