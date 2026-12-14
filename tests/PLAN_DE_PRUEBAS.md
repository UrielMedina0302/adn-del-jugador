# Plan de pruebas — ADN del Jugador

## 1. Objetivo

Verificar que el cálculo de resultados sea correcto y determinista, que el servicio mock permita completar el flujo sin backend y que la experiencia funcione con teclado, lectores de pantalla y tamaños de pantalla habituales. Las pruebas del cliente no sustituyen la validación del backend.

## 2. Alcance

### Incluido

- Integridad de los datos del test (18 preguntas, IDs únicos y tres preguntas por arquetipo).
- Normalización de puntuaciones, ranking, empates y fronteras de niveles.
- Rechazo de respuestas ausentes o inválidas.
- Creación de sesión, guardado y consulta de ranking en mock.
- Recorrido manual de UI, accesibilidad básica, responsividad y fallback de imágenes.

### Fuera del alcance automatizado actual

- Componentes DOM y flujo visual completo en navegador.
- Transporte real HTTP, CORS, timeout, headers de autenticación y fallback de API.
- Pruebas de carga, penetración, compatibilidad exhaustiva de lectores de pantalla y dispositivos físicos.

Estos casos requieren un navegador/backend de prueba y se ejecutan manualmente antes de habilitar una API real; no se consideran aprobados por las pruebas unitarias.

## 3. Estrategia y capas

| Capa | Tipo | Qué verifica | Ejecución |
|---|---|---|---|
| Datos y motor | Unitaria | Estructura, puntuaciones, empates, validación y niveles | `tests/scoringEngine.test.js` |
| Adaptador mock | Integración local | Sesión, guardado, orden y límite de ranking | `tests/apiService.test.js` |
| UI y accesibilidad | Manual | Recorrido, teclado, anuncios, movimiento reducido y responsive | `tests/QA_CHECKLIST.md` |
| Publicación | Smoke manual | Rutas, HTTPS, módulos, recursos y cabeceras en Netlify Preview | Checklist de despliegue más abajo |
| API real | Integración manual | Contrato, CORS, validación, timeout y errores del backend | Cuando el backend esté disponible |

Las pruebas automáticas usan Node.js con ES modules, no requieren paquetes adicionales y no necesitan DOM ni conexión a red.

## 4. Casos automatizados

| ID | Caso | Resultado esperado |
|---|---|---|
| SC-01 | Puntuación máxima de un arquetipo | Afinidad 100 %, arquetipo principal y nivel dominante correctos |
| SC-02 | Respuestas mínimas en todos los arquetipos | Empate múltiple estable y nivel latente |
| SC-03 | Afinidad del 40 % | Nivel emergente |
| SC-04 | Fronteras 39, 40, 69 y 70 | 39 latente; 40 y 69 emergente; 70 dominante |
| SC-05 | Empate parcial | Se enumeran los máximos y el orden sigue el orden de arquetipos declarado |
| SC-06 | Datos del cuestionario | 18 preguntas, IDs únicos, seis arquetipos y tres preguntas por arquetipo |
| SC-07 | Entrada inválida | Se rechazan respuestas ausentes, contenedores inválidos, valores fuera de escala y arquetipos desconocidos |
| API-01 | Crear sesión mock | ID y fecha válidos; modo `mock` |
| API-02 | Guardar resultado | ID nuevo y payload necesario conservado |
| API-03 | Consultar ranking | Resultados recientes primero y límite solicitado respetado |
| API-04 | Límite inválido | Cero y negativos se normalizan al mínimo; entradas no numéricas usan el predeterminado |

## 5. Ejecución

Desde la raíz del proyecto:

```bash
npm test
```

Para correr una capa por separado:

```bash
node tests/scoringEngine.test.js
node tests/apiService.test.js
```

Revisar el código de salida del proceso: debe ser cero. Cada caso aprobado aparece con `✓`; una aserción fallida produce `✗` y detiene la ejecución con error.

## 6. Pruebas manuales

1. Levantar un servidor estático local y abrir la aplicación en navegador moderno.
2. Completar un recorrido; probar validación sin respuesta, anterior/siguiente y reinicio.
3. Confirmar resultado, empate, progreso y comportamiento sin imágenes.
4. Repetir con teclado únicamente y revisar foco, labels y anuncios de lector de pantalla.
5. Revisar 320, 375, 768 y 1280 px, ambas orientaciones móviles y `prefers-reduced-motion`.
6. Desconectar la API (el modo por defecto es mock) y comprobar que el test termina sin solicitudes de red.
7. En una URL Preview de Netlify, verificar HTTPS, rutas de módulos, cabeceras y ausencia de errores en consola.
8. Cuando exista backend de prueba, verificar casos API de error, CORS, timeout, payload inválido y límites; cotejar con `docs/API_CONTRACT.md`.

Registrar navegador/versión, viewport, commit probado, pasos y resultado. Abrir un issue para cualquier defecto reproducible; repetir el caso fallido y las pruebas relacionadas después de corregirlo.

## 7. Criterios de entrada y salida

### Entrada

- Cambios integrados en una rama feature y dependencias disponibles (Node.js y npm).
- Para pruebas API, entorno backend de pruebas configurado sin secretos en el repositorio.

### Salida

- `npm test` finaliza con código 0 y todos los casos automatizados pasan.
- No hay errores de sintaxis en los módulos JavaScript.
- Los casos manuales funcionales y responsive relevantes están marcados en `QA_CHECKLIST.md`.
- Los defectos bloqueantes/críticos están corregidos o documentados y aceptados explícitamente.
- Una Preview de Netlify funciona antes de promover un release.

## 8. Riesgos y límites conocidos

- El ranking mock es local al navegador y no simula concurrencia ni persistencia compartida.
- El adaptador de API permanece configurado en mock; por ello estas pruebas no certifican endpoints reales.
- Los tests de negocio validan el motor frontend, no garantizan la integridad de datos que acepte un servidor.
- Repetir las pruebas manuales de API, CORS y cabeceras cuando cambien el dominio o la política CSP.
