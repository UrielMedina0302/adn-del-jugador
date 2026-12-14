# Pruebas

## Prueba automática del motor

No necesita dependencias ni DOM. Desde la raíz del proyecto:

```bash
npm test
```

El proceso termina con código distinto de cero cuando falla una aserción. En navegador, sirve la carpeta con HTTP, abre el test y revisa la consola.

## Prueba manual

Sigue `QA_CHECKLIST.md` para validar recorrido, teclado, móvil, errores de imágenes y modo sin API. Prueba también con `API_CONFIG.mode = "api"` solo cuando exista un backend de pruebas configurado.
