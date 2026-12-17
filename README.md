# HAV Academy · Moodboard interactivo

[Abrir el moodboard](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/) · [Precisión industrial](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#precision-industrial) · [Órbita](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#orbita) · [Costillas](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#costillas) · [Tipo y color](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#tipo-y-color)

Estudio de dirección visual para la academia del Dr. Hugo Aguilar. La selección propone preguntas para espacios, web, presentaciones, comunicaciones y redes. La identidad sigue abierta.

## RIBOSS en 3D

- [Costillas](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#costillas) permite girar la androide y cambiar la transparencia de la carcasa.
- [Antes y después](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#riboss) sincroniza ambas cámaras. Arrastra sobre las figuras o enfoca el modelo y usa las flechas.
- [Cambio](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#cambio) muestra una transición controlada entre las dos formas.
- [Placas](https://yosoysamuelacuna.com/HAVACADEMY/MOODBOARD/#placas) amplía las dos placas de un lado, con cuatro fijaciones por placa y un orificio central abierto.

El modelo artístico ilustra una de las variantes descritas por [RIBOSS](https://riboss.com/) y por [Hugo Aguilar Villa y colaboradores](https://pmc.ncbi.nlm.nih.gov/articles/PMC11741130/). Los niveles tratados dependen de la anatomía. La deformación, las proporciones y los elementos mecánicos son ilustrativos. No reproduce una intervención individual ni predice resultados.

La geometría se genera en MOODBOARD/js/torso.js con Three.js r181 (MIT) y sombreadores GLSL. El comparador y los gestos están en js/riboss.js. Con WebGL 2 se renderiza en tiempo real. Los buffers se reutilizan al girar el torso. En equipos sin aceleración compatible se ofrecen vistas estáticas del mismo modelo.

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
- `art.js` alinea las capas de la cabeza. `planet.js` calcula las posiciones tridimensionales y proyecta las referencias en la esfera. `studio.js` administra letras, escalas de color y exportación.
- `css/`, `media/` y `fonts/` contienen los estilos, las piezas visuales y las tipografías con sus licencias.

Para crear un HTML portátil, abre la terminal en la carpeta del proyecto y ejecuta `node herramientas/empacar.cjs` con Node.js 18 o posterior. El archivo resultante incluye las fuentes, las imágenes y los 15 clips locales. Los dos videos externos de Adobe y los enlaces de origen requieren internet.

## Créditos

La referencia principal es [Robot Anatomy — By Human Hand, de Yauhen Kavaleu](https://www.behance.net/gallery/258223911/ROBOT-ANATOMY-BY-HUMAN-HAND-3D-series). El torso de la androide es un modelo 3D original. Los arcos abstractos son un estudio gráfico generado con IA. Las demás obras se acreditan en cada ficha y en [Referencias](REFERENCIAS.md). Esta recopilación no concede permisos de reutilización comercial de las obras de terceros.

