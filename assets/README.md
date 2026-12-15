# Assets

Las imágenes de personajes se cargan desde `assets/images/characters/`. Mantén los nombres en minúsculas y sin espacios:

`explorador.jpg`, `pensador.jpg`, `triunfador.jpg`, `socializador.jpg`, `filantropo.jpg`, `revolucionario.jpg` y `hibrido.jpg` (para resultados empatados).

## Guía de exportación

- Formato recomendado: JPEG para ilustraciones opacas; WebP optimizado es válido si también se actualiza `image` en `js/data/quizData.js`.
- Lienzo sugerido: cuadrado, 1200 × 1200 px, sRGB.
- Mantén rostro/silueta dentro del 80 % central para que funcione el recorte `object-fit: cover`.
- Busca un peso inferior a 300 KB por imagen; evita datos personales y contenido sin licencia.
- Usa la misma dirección de arte e iluminación para los seis arquetipos.

El resultado conserva un recurso visual alternativo si la imagen todavía no existe.
