# Servicio de API

`apiService.js` es el único punto de integración HTTP. La UI utiliza las funciones `createSession()`, `saveResult(result)` y `getRanking(limit)`, todas asíncronas. La configuración inicial está en el propio archivo:

```js
export const API_CONFIG = {
  mode: "mock",
  baseUrl: "",
  timeoutMs: 8000,
  allowMockFallback: true
};
```

Para conectar el backend: asigna `mode: "api"`, configura `baseUrl` con la URL HTTPS del servicio y acuerda el contrato en `../../docs/API_CONTRACT.md`. No agregues claves secretas al frontend. Si el servidor falla y el fallback está activo, el servicio registra una advertencia en consola y continúa en modo local. Con fallback desactivado, los errores se propagan para que la interfaz pueda mostrarlos.

El mock almacena resultados en `localStorage` del navegador actual; no se comparten entre dispositivos ni usuarios.
