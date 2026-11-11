# HIERRO — Hamburguesas a la plancha

Web one-page con scroll cinematográfico: el video de la hamburguesa se reproduce
**fotograma a fotograma con el scroll**, dibujado en `<canvas>` desde una secuencia de imágenes.
Vite + GSAP (ScrollTrigger, SplitText) + Lenis. Sin Three.js ni `<video>` con `currentTime`.

```bash
npm install
npm run dev      # http://localhost:5191
npm run build    # genera /dist
npm run preview  # sirve /dist
```

## Mapa de capítulos (medido sobre el video)

| Frames | Escena | Título |
|---|---|---|
| 1–28 | 1 · Armado | SALSA DE LA CASA (al principio, el hero con el claim) |
| 29–50 | 1 | FRESCA |
| 51–72 | 1 | A LA PLANCHA |
| 73–96 | 1 | SE FUNDE |
| 97–120 | 1 | CAPA POR CAPA |
| 121–144 | 1 | LISTA + botón "Ver el menú" |
| — | 2 · Info | Nosotros (pin), marquee, Menú (scroll horizontal), Combos, Opiniones apiladas, Dónde estamos |
| 145–192 | 3 · Caja | DE LA PLANCHA A TUS MANOS → sello + CTA en el último frame |

Cada capítulo arranca en el frame donde el ingrediente **empieza a caer**.

## Cambiar textos, precios y rangos → `src/content.js`

Todo está en un solo objeto: capítulos (con `from`/`to` de frames), menú, precios,
combos, opiniones, dirección, horarios, WhatsApp y el link de PedidosYa (hoy `#`).
`vite.config.js` vuelca ese contenido **dentro del HTML**: se lee sin JS y lo indexa Google
(incluye el JSON-LD `Restaurant` con dirección, horarios y menú). Al guardar, Vite reinicia solo.

Antes de publicar, cambiá `site.url` por el dominio real (lo usan Open Graph y JSON-LD).

## Escena 2: qué hace cada sección (`src/scenes/info.js`)

- **Nosotros**: se pinea; la historia se enciende palabra por palabra, el video se abre desde un círculo
  y el contador sube a +180.000. En mobile es la misma animación sin pin.
- **Marquee**: dos franjas en sentidos opuestos; aceleran y se inclinan con la velocidad del scroll.
- **Menú**: scroll horizontal pineado. Cada burger es una ilustración SVG armada desde `layers`
  en `content.js` (capas de abajo hacia arriba): las capas caen cuando la card entra. Tilt 3D con el mouse.
  Sin JS es un carrusel nativo con scroll-snap. Para agregar una burger, sumá un item con sus `layers`
  (las capas disponibles están listadas en `content.js` y se dibujan en `src/burger-svg.js`).
- **Combos**: anillo de texto que gira con el scroll alrededor del video del cheddar + ticket del martes.
- **Opiniones**: tarjetas que se apilan (sticky); la de atrás se achica al llegar la nueva.
- **Dónde estamos**: dirección gigante que se revela y badge "Abierto ahora / Cerrado" con la hora de Rosario.

## Cambiar las fotos del menú

1. Poné la foto en `media/burgers/` con el nombre de la burger (`clasica.jpg`, `doble-hierro.jpg`, `brasa.jpg`,
   `ahumada.jpg`, `verde.jpg`, `triple-amenaza.jpg`; `portada.jpg` es la foto de la entrada del menú y la imagen al compartir).
2. `npm run burgers` → las convierte a `public/burgers/*.webp` (1200 px).
3. Si agregás una burger nueva, en `content.js` poné `image: 'nombre-del-archivo'` y un `alt` que la describa.
   Si un item no tiene `image`, se dibuja la ilustración con `layers`.

En la card, la foto se abre desde abajo con un zoom al entrar y se desliza un poco (parallax) mientras pasa el carrusel.

## Cambiar colores → `src/styles/tokens.css`

`--crema`, `--hueso`, `--carbon`, `--mostaza`, `--ketchup`, `--kraft`, `--gris`.
`--video-bg` es el degradé que imita el fondo del video (tiene que coincidir con el borde del video).
`--gris-texto` es una versión un poco más oscura de `--gris` para texto chico (pasa AA).

## Cambiar el video

1. Reemplazá `media/armado.mp4`.
2. `npm run frames` → regenera `/public/frames/0001.webp …` (1280 px, lanczos + unsharp, webp 75).
   No hace falta instalar ffmpeg: si no está en el sistema, usa el de `ffmpeg-static`.
   Variables opcionales: `WIDTH=1600 QUALITY=80 npm run frames`.
3. En `src/content.js` actualizá `frames.count`, los rangos `from`/`to` de cada capítulo
   y `box.from`/`box.to`. Si la hamburguesa no está centrada en el nuevo video, ajustá
   `frames.focus` (dónde está y qué ancho ocupa, de 0 a 1; se usa para encuadrar en mobile).

Los loops decorativos (pan con humo en Nosotros, cheddar en Combos, burger con panceta en la card Ahumada)
salen de `media/*.mp4` con `npm run loops`.

## Cómo funciona

- `src/frames.js`: baja todos los frames comprimidos (~17 KB c/u) pero mantiene **decodificados**
  (`ImageBitmap`) solo los cercanos al scroll: 192 frames decodificados serían ~700 MB.
  Si un frame no está listo, dibuja el más cercano que sí lo esté: el canvas nunca queda vacío.
- `src/sequence.js`: `createSequence({ section, canvas, from, to, pinLength, onProgress })`.
  Pin + `scrub: 0.6`, dibujo "cover" respetando `devicePixelRatio` (máx. 2). En pantallas
  verticales la hamburguesa ocupa ~90% del ancho y los bordes del video se funden con el fondo.
- Carga: el preloader espera los primeros 48 frames; el resto del armado baja en segundo plano;
  los frames de la caja se precargan cuando llegás al Menú.
- `prefers-reduced-motion` (y sin JS): sin pin ni scrub, se ven los frames 144 y 192 como
  imágenes fijas con todos los textos.

## Estructura

```
media/                 videos y fotos originales (solo local, no se versiona)
scripts/               extract-frames.sh · encode-loops.sh
public/frames/         secuencia webp (generada)
public/loops/          loops mp4 + pósters (generados)
src/content.js         todos los textos, precios y rangos
src/render-html.js     content.js → HTML + SEO (corre en Node)
src/frames.js          caché de frames
src/sequence.js        motor de secuencia
src/scenes/            build.js (Escena 1) · info.js (Escena 2) · box.js (Escena 3)
src/styles/            tokens.css · base.css · sections.css
```

## Publicar (GitHub + Vercel)

El código está en un repositorio de GitHub y Vercel publica el sitio cada vez que subís cambios a `main`:

```bash
git add -A
git commit -m "Describí el cambio"
git push
```

Vercel detecta Vite solo (`vercel.json` fija `npm run build` → `dist` y cachea frames, fotos y videos por un año).
Si cambiás una foto o un frame, cambiale también el nombre al archivo, porque los navegadores la guardan cacheada.
