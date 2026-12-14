# Checklist QA

## Funcional

- [ ] El botón de inicio crea una sesión mock y muestra la primera pregunta.
- [ ] El progreso aumenta hasta 100 % y el contador llega a 18/18.
- [ ] No se avanza sin seleccionar una respuesta; el mensaje de validación es visible.
- [ ] Anterior conserva la respuesta elegida y el avance no borra respuestas previas.
- [ ] Se puede completar el test y ver un resultado, nivel y afinidad válidos.
- [ ] Un empate muestra ADN híbrido y todos los arquetipos empatados.
- [ ] Reiniciar permite completar otro recorrido.
- [ ] Compartir utiliza Web Share o copia el texto cuando Clipboard API está disponible.
- [ ] Sin imágenes JPG, aparece el icono alternativo; con imágenes, se muestra el arte.
- [ ] Sin API conectada, inicio y guardado funcionan en modo mock sin errores de red.

## Accesibilidad y UX

- [ ] Se puede operar con teclado, con foco visible y opciones de escala etiquetadas.
- [ ] El lector de pantalla anuncia pregunta, progreso y resultado.
- [ ] El texto y los controles tienen contraste suficiente en ambas pantallas.
- [ ] `prefers-reduced-motion` reduce animaciones.
- [ ] Las imágenes incluyen texto alternativo descriptivo.

## Responsive

- [ ] Validar 320, 375, 768 y 1280 px de ancho, sin scroll horizontal.
- [ ] La escala cambia a dos filas en móvil y todos los controles siguen alcanzables.
- [ ] Validar orientación vertical y horizontal en móvil.

## Bordes / integración

- [ ] Se pueden responder todos los ítems con 0 y con 5; los resultados extremos son coherentes.
- [ ] Las seis preguntas asignadas a un arquetipo generan afinidad 100 % si se responde 5 y 0 en las demás.
- [ ] Los empates múltiples se presentan de manera estable.
- [ ] API apagada: el fallback está activo y el resultado se completa.
- [ ] API con fallback desactivado: el error se reporta explícitamente.
- [ ] Validar status no exitoso, timeout, CORS y payload inválido con un backend de pruebas.
- [ ] Publicar en preview de Netlify y confirmar que módulos, CSS y assets cargan por HTTPS.

## Smoke, seguridad y rendimiento

- [ ] `npm test` pasa incluyendo integración entre motor/servicio y smoke HTTP local.
- [ ] En Netlify Preview, comprobar manualmente HTTPS, recursos cargados y cabeceras de seguridad.
- [ ] Medir LCP, INP y CLS en móvil/escritorio; anotar navegador, viewport y commit.
- [ ] Carga, estrés, caos o pruebas de penetración: ejecutar únicamente en staging propio con autorización, límites y condición de aborto documentados.
- [ ] No registrar secretos, datos personales ni hallazgos sensibles en logs o evidencias compartidas.
