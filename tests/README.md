# Pruebas

## Pruebas automáticas

El conjunto incluye pruebas unitarias, del servicio mock, de integración entre módulos, smoke HTTP local, rendimiento del motor y configuración estática de seguridad. No necesita dependencias adicionales ni DOM. Desde la raíz del proyecto:

```bash
npm test
```

Para ejecutar una capa individual:

```bash
node tests/scoringEngine.test.js
node tests/apiService.test.js
node tests/integration.test.js
node tests/smoke.test.js
node tests/performance.test.js
node tests/security.test.js
```

El proceso termina con código distinto de cero cuando falla una aserción o el benchmark excede su umbral. El plan, clasificación de caja y pruebas aún no ejecutadas están en `PLAN_DE_PRUEBAS.md`.

## Prueba manual

Sigue `QA_CHECKLIST.md` para validar recorrido, teclado, móvil, errores de imágenes y modo sin API. Prueba la integración HTTP solo cuando exista un backend de pruebas configurado.
