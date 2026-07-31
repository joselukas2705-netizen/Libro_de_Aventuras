# Libro de Aventuras + Minijuego RPG

Sitio web estatico con intro de flores, libro 3D y un minijuego RPG 2D en Canvas integrado debajo del libro.

## Estructura principal

- `index.html`: pagina principal. El minijuego se inserta justo despues del progreso del libro 3D.
- `styles.css`: estilos originales de flores/libro/pagina.
- `script.js`: logica original de intro, musica y libro 3D.
- `flores/`: escena inicial de flores.
- `vendor/`: PageFlip local y licencia MIT.
- `game/css/game.css`: estilos responsive del minijuego.
- `game/js/`: motor modular del RPG.
- `game/index-game.html`: vista previa aislada del minijuego.
- `RESOURCES-LICENSES.md`: recursos y licencias.

## Vista previa local

Desde la carpeta del proyecto:

```bash
python -m http.server 5174 --bind 127.0.0.1
```

Abrir:

- Pagina completa: `http://127.0.0.1:5174/`
- Solo el minijuego: `http://127.0.0.1:5174/game/index-game.html`

No requiere base de datos ni servicios externos.

## Instalacion en Hostinger

1. Subir el contenido completo de esta carpeta al directorio publico del hosting, normalmente `public_html/`.
2. Mantener la estructura de carpetas:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `game/`
   - `flores/`
   - `vendor/`
   - `imagenes/`
   - `momentos/`
   - `musica/`
3. Verificar que el servidor sirva archivos `.js` como `text/javascript`.
4. Abrir el dominio y probar: intro de flores, boton de continuar, libro 3D y boton `Comenzar aventura`.

## Compatibilidad con Render.com

El sitio sigue siendo estatico. En Render puede publicarse como Static Site apuntando al root del repositorio. No necesita comando de build. El directorio de publicacion es la raiz del proyecto.

## Minijuego

El RPG carga de forma diferida: `game/js/engine.js` se importa solo al pulsar `Comenzar aventura` o `Continuar aventura`.

Incluye:

- Seleccion animada de tres gatitos.
- Protagonista pixel art con vestido rojo.
- Seguimiento suave del gatito.
- Canvas 2D con camara, colisiones y zonas conectadas.
- Dialogos progresivos en espanol.
- Misiones, inventario, guardado local y pantalla final.
- Controles de teclado y controles tactiles.
- Pausa, sonido, pantalla completa, reinicio y salida.
- Audio original generado por Web Audio despues de la primera interaccion.

## Reemplazar contenido despues

- Sprites: editar `game/js/player.js` y `game/js/cats.js`, o reemplazar las funciones de dibujo por sprites cargados desde `game/assets/sprites/`.
- Mapas: editar `game/js/scenes.js`. Cada zona usa `solids`, `items`, `npcs`, `exits`, `machines`, `gates` y `signs`.
- Dialogos: editar los textos en `game/js/engine.js` y los datos de NPC en `game/js/scenes.js`.
- Misiones: editar `game/js/missions.js` y conectar la logica en `game/js/engine.js`.
- Sonido: editar `game/js/audio.js` o cargar archivos libres desde `game/assets/audio/`.

## Limpieza

No hay rutas absolutas locales en el codigo del sitio. Las capturas de prueba y el zip de entrega se generan fuera del flujo de ejecucion de la web y no son requeridos por produccion.
