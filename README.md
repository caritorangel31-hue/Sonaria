# SONARIA — Tu identidad musical

Sitio web académico construido con HTML, CSS y JavaScript. Permite descubrir canciones a partir de la fecha de nacimiento, el signo zodiacal o el nombre del usuario.

## Archivos
- `index.html`: estructura y contenido.
- `css/styles.css`: identidad visual responsive.
- `js/app.js`: lógica de interacción, cálculo zodiacal y consultas a la API.
- `assets/fonts/comba-test-bold-ultrawide.otf`: archivo tipográfico Comba original proporcionado para el proyecto.

## API utilizada
**iTunes Search API**  
Endpoint: `https://itunes.apple.com/search`

La aplicación realiza solicitudes GET mediante `fetch()`, procesa JSON y presenta. Si el navegador bloquea `fetch()` por CORS o por un fallo temporal de red, utiliza JSONP como alternativa del mismo servicio:
- nombre de la canción (`trackName`)
- artista (`artistName`)
- álbum (`collectionName`)
- género (`primaryGenreName`)
- fecha de lanzamiento (`releaseDate`)
- portada (`artworkUrl100`)
- muestra de audio (`previewUrl`)
- enlace al catálogo (`trackViewUrl`)

No requiere API key. La selección por signo/fecha usa una asociación creativa de SONARIA para definir el término de búsqueda; no representa una relación científica entre astrología y música. La consulta por nombre busca coincidencias en el catálogo musical.

## Cómo ejecutar
1. Descomprime la carpeta.
2. Abre `index.html` con un servidor local (por ejemplo, Live Server en VS Code). Es recomendable usar servidor local para evitar restricciones del navegador al abrir archivos directamente.
3. Selecciona fecha, signo o nombre y presiona el botón de búsqueda.
4. Cambia el mood para probar las paletas alternativas.

## Publicar en GitHub Pages
1. Sube la carpeta y su estructura completa a un repositorio.
2. En GitHub abre **Settings → Pages**.
3. Selecciona la rama principal y la carpeta `/root`.
4. Guarda y espera la publicación.

## Consideraciones
- La API se consulta en tiempo real; si no hay conexión, la interfaz muestra un estado de error.
- Las muestras de audio dependen de su disponibilidad en iTunes.
- La API y sus resultados pertenecen a Apple/iTunes; SONARIA es un proyecto académico independiente.
- Comba se utiliza desde el archivo OTF original sin modificar sus caracteres ni contornos.
- Para Coolvetica, agrega el archivo de fuente autorizado a `assets/fonts` y declara su `@font-face` en `css/styles.css`; el diseño usa DM Sans como alternativa mientras no se proporcione ese archivo.
