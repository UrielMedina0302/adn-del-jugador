# Arquitectura

Los requisitos funcionales y no funcionales que guían esta arquitectura están en [`REQUISITOS.md`](./REQUISITOS.md).

## Responsabilidades

```text
index.html + css/
       │ eventos y estado de vista
       ▼
js/main.js ────────► js/data/quizData.js
       │ respuestas       │ preguntas, escala, arquetipos
       ▼                  │
js/core/scoringEngine.js  │ cálculo puro, ranking, empate y nivel
       │ resultado        │
       ▼                  ▼
js/services/apiService.js ──────► API externa (o mock local)
```

`main.js` se limita a coordinar DOM, estado de sesión y llamadas al servicio. Las reglas de puntuación no acceden al DOM ni a la red. El servicio ofrece la misma interfaz para el mock y el backend; por ello conectar la API no requiere cambios en el renderizador.

## Recorrido

1. La persona inicia el test y el controlador solicita una sesión al adaptador.
2. Las respuestas se mantienen en memoria y la barra de progreso refleja la pregunta actual.
3. Al completar las 18 preguntas, el motor normaliza cada arquetipo a 0–100, ordena con un desempate determinista, detecta todos los máximos compartidos y asigna un nivel.
4. El controlador muestra el resultado híbrido o principal y envía el resultado al adaptador.
5. Si el adaptador está en `mock`, la sesión y el resultado se procesan localmente. En modo `api`, una falla puede usar el mismo fallback según configuración.

## Límites

El cliente no contiene autenticación privilegiada. Una API real debe validar sesiones, payloads, límites y origen CORS en el servidor. El mock es solo para demostración y no representa un ranking compartido.
