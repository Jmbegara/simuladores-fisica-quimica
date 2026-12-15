# Laboratorio atómico 5.6 — JMB
Recurso docente de Física y Química. Desarrollo asistido por ChatGPT.

## Dirección y distribución

La entrada modular es [laboratorio-atomico/](https://jmbegara.github.io/simuladores-fisica-quimica/laboratorio-atomico/). Conserva la carpeta completa y su carpeta hermana modo-aula/ bajo la raíz del portal. En **Jugar** puedes activar [Modo aula](../modo-aula/README.md). Para distribuir un único archivo usa `Laboratorio_atomico_5_6_portatil.html`. La actualización de la web requiere revisión y fusión en la rama que sirve Pages.

## Lectura de la configuración electrónica

En modo completo abre Configuración electrónica. La tarjeta de nivel señala la última capa ocupada y el marcado de subniveles indica qué orbitales se consideran para la valencia del átomo neutro. En Sc se cuentan 4s y 3d (2 externos y 3 de valencia). En Ga se cuentan 4s y 4p (3 y 3). En Pd el nivel ocupado más alto es 4 y el período es 5. Para los iones se conserva la posición del elemento.

## Comprobación desde esta carpeta

Con Node.js y Python 3 ejecuta:

```sh
node tests/model.test.cjs
node tests/position.test.cjs
python3 tools/build_portable.py
python3 -m http.server 8000 --bind 127.0.0.1
```

En otra terminal, desde la misma carpeta, ejecuta `python3 tests/ui.py http://127.0.0.1:8000/`. Esta prueba opcional requiere Playwright para Python y Chromium. Comprueba el sitio y entrega el portátil desde el disco con la red desactivada. La prueba de impresión inspecciona el contenido que recibe el navegador sin abrir el diálogo del sistema.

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
