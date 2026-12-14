# Contrato HTTP de API

El servicio cliente está definido en `js/services/apiService.js`. La configuración debe usar una URL base HTTPS y el servidor debe permitir CORS desde el dominio de Netlify.

## Crear sesión

`POST /api/sessions`

Request:

```json
{ "client": "adn-del-jugador" }
```

Response `201`:

```json
{
  "sessionId": "uuid",
  "mode": "api",
  "createdAt": "2026-01-15T12:00:00.000Z"
}
```

## Guardar resultado

`POST /api/results`

Request:

```json
{
  "sessionId": "uuid",
  "primaryArchetypes": ["explorador"],
  "level": "dominante",
  "scores": [
    { "id": "explorador", "rawScore": 13, "maxScore": 15, "score": 87 }
  ]
}
```

`scores` contiene los seis arquetipos. En caso de empate, `primaryArchetypes` contiene más de un identificador. El servidor debe validar IDs, números, sesión y máximos; no confíe en puntuaciones calculadas por el cliente.

Response `201`:

```json
{
  "id": "uuid",
  "sessionId": "uuid",
  "primaryArchetypes": ["explorador"],
  "level": "dominante",
  "scores": [],
  "createdAt": "2026-01-15T12:00:00.000Z"
}
```

## Consultar ranking

`GET /api/rankings?limit=10`

`limit` es un entero entre 1 y 100. Response `200`:

```json
{
  "items": [
    {
      "id": "uuid",
      "primaryArchetypes": ["explorador"],
      "level": "dominante",
      "scores": [],
      "createdAt": "2026-01-15T12:00:00.000Z"
    }
  ]
}
```

## Errores, sesión y seguridad

- Errores HTTP deben responder JSON `{ "error": { "code": "INVALID_REQUEST", "message": "..." } }` con un status 4xx/5xx apropiado. El adaptador detecta cualquier status no exitoso y usa fallback mock si está habilitado.
- La interfaz actualmente crea una sesión anónima para correlacionar el envío; la validación real y cualquier token de sesión pertenecen al backend. No se envían datos personales.
- No guardar secretos en el bundle frontend. Limitar tamaño, validar esquema y aplicar rate limit en el servidor.
- Para respuestas exitosas se espera JSON, excepto `204 No Content`.
