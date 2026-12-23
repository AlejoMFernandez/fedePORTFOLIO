# Portfolio · Federico Fernández

Sitio estático (HTML, CSS y JS, sin build). Se publica en Vercel desde GitHub.

## Estructura
- `index.html`: contenido (en español; el inglés está en los atributos `data-en`).
- `css/styles.css`: estilos y temas (oscuro por defecto, claro opcional).
- `js/data.js`: **los trabajos**. Para agregar, quitar o editar un trabajo, se toca solo este archivo.
- `js/main.js`: intro, idioma, tema, lista de cues, reproductor y animaciones.
- `img/`: fotos del hero en WebP, logos, póster del video y espectrogramas (`img/spec/`).
- `video/monitor-redesign.mp4`: rediseño sonoro de *Monitor* (720p, H.264 + AAC 192k).
- `media/trabajos/`: videos (MP4 + portada JPG) y fotos de cada trabajo, y las dos fotos de "En el estudio". Se cargan en `js/data.js` con el campo `media` de cada trabajo.
- `tools/muestras.py`: genera los archivos de una muestra antes/después (no se publica en Vercel).
- `audio/`: muestras de audio (ver `audio/LEEME.txt`).
- `cv/federico-fernandez-cv.pdf`: CV comprimido.

## Agregar audios
1. Copiar el MP3 a `audio/` (128–192 kbps, idealmente menos de 1 MB).
2. En `js/data.js`, completar `audio: 'audio/archivo.mp3'` en el trabajo correspondiente.
La onda se calcula sola a partir del audio real.

## Muestras antes / después
Cada muestra son dos audios del MISMO fragmento (original y limpio), alineados y de la misma duración.
1. `python tools/muestras.py 03 "original.wav" "limpio.wav"` (necesita Python con numpy y Pillow, y ffmpeg).
2. Copiar a `window.FF_SAMPLES` en `js/data.js` una entrada nueva con las rutas y el piso de ruido que imprime el script.

## Dominio
Hoy está puesto `federicofernandez.com.ar`. Si el dominio es otro, hay que reemplazarlo en
`index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt` y `sitemap.xml`.

## Probar en local
Con XAMPP, abrir la carpeta desde `http://localhost/...`, o correr `python -m http.server` dentro de esta carpeta.
Las rutas son relativas, así que funciona tanto en la raíz como en una subcarpeta de XAMPP.
La intro se muestra una vez por sesión; para volver a verla, abrir una pestaña nueva.
