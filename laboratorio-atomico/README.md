# Laboratorio atómico 5.4 — JMB
Recurso docente de Física y Química. Desarrollo asistido por ChatGPT.

## GitHub Pages
1. Crea un repositorio y sube **el contenido** de esta carpeta, incluidos los archivos ocultos.
2. En Settings → Pages → Build and deployment, selecciona Deploy from a branch, rama main y /(root). Guarda.
3. Abre la URL que aparece en Pages. No es una web privada por defecto; no publiques escudos sin permiso.

## GitLab Pages
Sube el contenido al repositorio, incluido `.gitlab-ci.yml`. La pipeline de la rama por defecto publica la web; consulta Deploy → Pages. Requiere un runner habilitado.

## Uso local
Abre index.html o ejecuta `python -m http.server 8000` desde esta carpeta. También puedes abrir el HTML portátil. No hay dependencias JS externas.

## Personalización
Ajustes permite cambiar estilo clásico/interactivo, tema, nombre, subtítulo y logotipo. Se guarda localmente. Para establecer valores comunes edita `config/defaults.js` y añade una imagen autorizada a assets. La autoría es independiente de las preferencias.

## Mantenimiento
- `data/`: datos RDKit y selección nuclear local; no incluye NUBASE completo.
- `js/model.js`: estado, límites, configuraciones electrónicas.
- `js/graphics.js`: gráficos y manipulación.
- `js/builder.js`: constructor, tabla y retos.
- `js/isotopes.js`: atlas, abundancias e importación.
- `js/games.js`: juegos.
- `js/navigation.js`, `js/settings.js`: interfaz y preferencias.
- `css/`: estilos base, clásico y temas.
Los scripts clásicos comparten el ámbito global por compatibilidad con el HTML portátil; mantener el orden de carga. Es una modularización por responsabilidades, no una migración completa a ES modules.
Para generar el HTML portátil: `python tools/build_portable.py`. No editar el portátil directamente.

## Ciencia y licencias
La selección nuclear es parcial, los datos no constituyen una evaluación nuclear completa y las configuraciones complejas son aproximadas. No se supone radiactividad por ausencia de un dato. Véase THIRD_PARTY_NOTICES.md y LICENSE-RDKIT.txt. Código propio: derechos reservados, no MIT.

Pruebas básicas sin dependencias: `node tests/model.test.cjs` (Node.js).

## Novedades 5.2
- Ajustes: modo básico/completo y selección isotópica para juegos y fichas.
- `js/learning.js`: familias, ayuda de llenado, trazas documentadas y generación compartida de preguntas.
- `js/worksheets.js`: fichas y solucionarios imprimibles (guardar como PDF desde el navegador).
- `css/learning.css`: visualización didáctica e impresión.
- La selección de isótopos naturales usa abundancias positivas y trazas documentadas; no es un catálogo exhaustivo de presencia natural. El catálogo de masas puede incluir estimaciones.

### Panel de descubrimiento
Dos pestañas locales: Estructura atómica y En la naturaleza. Ambas pestañas están disponibles en los modos básico y completo. El básico simplifica los datos naturales (oculta masa isotópica y semivida). Los ejemplos rápidos genéricos se han eliminado: en En la naturaleza se pueden seleccionar los isótopos naturales documentados del elemento actual, incluidas las trazas. El selector completo de isótopos sigue en Estructura atómica.

## Novedades 5.4
- Eliminado el bloque introductorio «Tu misión» del constructor.
- Alcance del catálogo trasladado al desplegable «Acerca de» del pie de página.
- Espaciado vertical más compacto, sin cambios en el motor científico ni en los juegos.
