# HAV Academy · Moodboard interactivo

[Abrir el moodboard](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/) · [Precisión industrial](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#precision-industrial) · [Órbita](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#orbita) · [Costillas](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#costillas) · [Tipo y color](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#tipo-y-color)

Estudio de dirección visual para la academia del Dr. Hugo Aguilar. La selección propone preguntas para espacios, web, presentaciones, comunicaciones y redes. La identidad sigue abierta.

## Presentar

1. Abre el enlace en Chrome y activa la pantalla completa desde la esquina superior derecha.
2. Elige Titanio o Carbón desde Luz y color. Recorre el robot con el puntero. Cambia a Costillas y compara las dos capas. En una pantalla táctil, desliza el dedo sobre la figura.
3. Gira la esfera en Órbita. Puedes ponerla en pausa, usar las flechas y abrir la referencia seleccionada. La rotación automática respeta los ajustes de movimiento reducido.
4. En Tipo y color, escribe una palabra, elige una familia y una paleta. Usa Probar en portada o Exportar estudio.
5. Guarda referencias con el marcador. En Selección puedes añadir notas y exportarlas. Se guardan solo en el navegador de ese dispositivo.

## Descargar y editar

[Descargar el código y los medios en ZIP](https://github.com/Samuelacuna12/HAVACADEMY/archive/refs/heads/main.zip). Descomprime la carpeta y abre `MOODBOARD/index.html`. La versión web funciona como un sitio estático con rutas relativas. No requiere servidor de aplicaciones, cuentas ni claves.

- `MOODBOARD/js/data.js` contiene la selección, los territorios y los cruces. En `archivo.js` están las fuentes y los metadatos de cada medio.
- `app.js` maneja el archivo, las notas, las secuencias, el visor y los controles de iluminación.
- `art.js` alinea las capas de cada figura. `planet.js` calcula las posiciones tridimensionales y proyecta las referencias en la esfera. `studio.js` administra letras, escalas de color y exportación.
- `css/`, `media/` y `fonts/` contienen los estilos, las piezas visuales y las tipografías con sus licencias.

Para crear un HTML portátil, abre la terminal en la carpeta del proyecto y ejecuta `node herramientas/empacar.cjs` con Node.js 18 o posterior. El archivo resultante incluye las fuentes, las imágenes y los 15 clips locales. Los dos videos externos de Adobe y los enlaces de origen requieren internet.

## Créditos

La referencia principal es [Robot Anatomy — By Human Hand, de Yauhen Kavaleu](https://www.behance.net/gallery/258223911/ROBOT-ANATOMY-BY-HUMAN-HAND-3D-series). El estudio de costillas y los arcos abstractos son exploraciones generadas con IA, sin valor anatómico ni clínico. Las demás obras se acreditan en cada ficha y en [Referencias](REFERENCIAS.md). Esta recopilación no concede permisos de reutilización comercial de las obras de terceros.

