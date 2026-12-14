# Pruebas

## Pruebas automáticas

El conjunto incluye las pruebas unitarias del motor y pruebas de integración local del servicio mock. No necesita dependencias adicionales ni DOM. Desde la raíz del proyecto:

```bash
npm test
```

Para ejecutar una capa individual:

```bash
node tests/scoringEngine.test.js
node tests/apiService.test.js
```

El proceso termina con código distinto de cero cuando falla una aserción. El plan completo y sus criterios están en `PLAN_DE_PRUEBAS.md`.

## Prueba manual

Sigue `QA_CHECKLIST.md` para validar recorrido, teclado, móvil, errores de imágenes y modo sin API. Prueba la integración HTTP solo cuando exista un backend de pruebas configurado.
