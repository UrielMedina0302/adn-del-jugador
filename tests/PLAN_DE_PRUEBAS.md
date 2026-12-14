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

### Herramientas utilizadas

- **Node.js v26.13.0** ejecuta las suites y `node --check` valida la sintaxis de JavaScript.
- **npm v12.2.2** ejecuta ambas suites mediante `npm test`.
- **Harness propio de Node.js**, con aserciones pequeñas dentro de los archivos de prueba; no se usa un framework ni dependencias de testing externas.
- **Git `diff --check`** detecta errores de whitespace en los cambios.
- Las pruebas de navegador y Netlify Preview están definidas como pasos manuales; no se ejecutaron en esta medición.

### Métricas de referencia

Medición local de referencia del 2026-12-14, sobre el commit `82276b1`:

| Métrica | Resultado observado | Criterio / interpretación |
|---|---:|---|
| Casos automatizados | 11 (7 unitarios + 4 de servicio mock) | Deben ejecutarse todos |
| Casos aprobados | 11/11 (100 %) | Criterio de salida: 100 % |
| Tiempo de `npm test` | 956 ms | Referencia local; registrar y revisar cambios significativos, no es SLA |
| Archivos JavaScript comprobados con `node --check` | 6/6 | Criterio de salida: sin errores de sintaxis |
| Dependencias externas de prueba | 0 | Mantener el conjunto ejecutable sin instalaciones adicionales |
| Herramientas de referencia | Node.js v26.13.0; npm 12.2.2 | Registrar versiones con cada medición |
| Pruebas UI manuales | Pendientes | No se incluyen en el 100 % automatizado |
| Pruebas contra API real | Pendientes | No hay backend conectado/configurado |
| Cobertura de líneas/rama | No medida | El porcentaje de tests aprobados no equivale a cobertura de código |

Para registrar nuevas ejecuciones, anotar fecha, commit, versiones de Node/npm, total y fallos, duración y resultado manual por viewport. Mantener como gates 100 % de pruebas automáticas aprobadas, cero errores de sintaxis y cero defectos críticos abiertos; no reportar métricas manuales como aprobadas hasta ejecutar el checklist.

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
