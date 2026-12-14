# Plan de pruebas — ADN del Jugador

La cobertura de requisitos funcionales (RF) y no funcionales (RNF) se mantiene en `docs/REQUISITOS.md`.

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
- Carga, estrés, caos y penetración contra servicios desplegados; solo se planifican para un entorno de staging autorizado.
- Compatibilidad exhaustiva de lectores de pantalla y dispositivos físicos.

Estos casos requieren navegador/backend de prueba y no se consideran aprobados por las pruebas unitarias o de mock.

## 3. Estrategia y capas

### Clasificación por visibilidad

- **Caja blanca:** usa conocimiento del código, estructuras internas o configuración. Aquí: motor de puntuación, benchmark del motor y revisión automatizada de configuración.
- **Caja negra:** comprueba entradas y resultados observables sin depender de la implementación. Aquí: smoke HTTP local y recorrido manual de la UI.
- **Caja gris:** conoce módulos/contrato o arquitectura, pero valida el comportamiento por interfaces. Aquí: integración motor-servicio, servicio mock e integración futura con API.

### Capas y clasificación

| Capa | Tipo | Caja | Qué verifica | Ejecución |
|---|---|---|---|---|
| Datos y motor | Unitaria | Blanca | Estructura, puntuaciones, empates, validación y niveles | `tests/scoringEngine.test.js` |
| Adaptador mock | Integración de componente | Gris | Sesión, guardado, orden y límite de ranking | `tests/apiService.test.js` |
| Flujo motor-servicio | Integración entre módulos | Gris | Calcular, crear sesión, guardar y recuperar el mismo resultado | `tests/integration.test.js` |
| Aplicación estática | Smoke HTTP local | Negra | Entrada, MIME, recursos esenciales y respuesta 404 | `tests/smoke.test.js` |
| Motor de puntuación | Rendimiento / microbenchmark | Blanca | P50/P95 del cálculo repetido, con umbral local | `tests/performance.test.js` |
| Configuración | Seguridad estática | Blanca | Cabeceras, permisos del navegador, exclusión de `.env` y modo offline | `tests/security.test.js` |
| UI y accesibilidad | Funcional manual | Negra | Recorrido, teclado, anuncios, movimiento reducido y responsive | `tests/QA_CHECKLIST.md` |
| Preview desplegado | Smoke de despliegue | Negra | HTTPS, recursos y cabeceras reales | Manual en Netlify Preview |
| API de staging | Integración/API | Gris | Contrato, CORS, validación, errores y fallback | Cuando exista backend de prueba |
| Carga, estrés y caos | No funcional | Gris | Capacidad y recuperación de API bajo límites autorizados | Plan manual; staging aislado solamente |
| Seguridad / penetración | Seguridad dinámica | Gris | Superficie aprobada y controles del despliegue/API | Plan manual autorizado; no ejecutado |

Las pruebas automáticas usan Node.js con ES modules, no requieren paquetes adicionales ni conexión externa. El smoke crea un servidor temporal en loopback y solo sirve una lista cerrada de archivos del proyecto; no prueba Netlify ni el backend real.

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
| INT-01 | Completar el recorrido entre módulos | El resultado calculado se guarda en mock y aparece primero en el ranking |
| SMK-01 | Servir la entrada estática en loopback | HTML, 7 recursos críticos y MIME correcto responden; ruta desconocida responde 404 |
| PERF-01 | Calcular 1,000 resultados consecutivos | Resultado válido en cada iteración y P95 por cálculo ≤ 50 ms en este benchmark local |
| SEC-01 | Verificar configuración estática | Cabeceras esperadas, permisos no usados desactivados, `.env` ignorado y modo mock |

### Pruebas no funcionales planificadas (no ejecutadas)

| ID | Tipo | Caja | Alcance / métrica a registrar | Estado y límites |
|---|---|---|---|---|
| LOAD-01 | Carga | Gris | Latencia P50/P95/P99, tasa de errores y recursos del backend frente a una carga nominal acordada | Pendiente de API. Solo staging propio, carga gradual y tope aprobado por el responsable |
| STRESS-01 | Estrés | Gris | Punto de degradación controlada, errores y recuperación tras retirar carga | Pendiente. Aislar staging, límite duro y criterio de parada previo; nunca producción ni servicios de terceros |
| CHAOS-01 | Caos / resiliencia | Gris | Respuesta y recuperación ante indisponibilidad o timeout de API simulado; comprobar fallback y mensajes | Pendiente. Inyección controlada/reversible en staging, una condición a la vez; restaurar y verificar al finalizar |
| PERF-02 | Performance web | Negra / gris | LCP ≤ 2.5 s, INP ≤ 200 ms y CLS ≤ 0.1 como objetivos iniciales; registrar viewport, navegador y entorno | Pendiente de navegador/preview; medir en condiciones repetibles, no inferirlo del microbenchmark |
| PEN-01 | Penetración autorizada | Gris | Hallazgos, severidad, evidencia mínima y remediación en hosts expresamente aprobados | No ejecutada. Requiere autorización escrita, alcance y ventana; solo staging, revisión pasiva/no destructiva |
| SEC-02 | Seguridad de aplicación | Blanca / gris | Revisar CSP/cabeceras, CORS, validación del servidor, exposición de secretos y manejo de sesión | Configuración cliente tiene checks básicos; revisión dinámica/API pendiente de backend |

**Seguridad de ejecución:** no correr pruebas de carga, estrés, caos o penetración en producción, contra un host sin autorización explícita ni contra servicios de terceros. Acordar límites y señales de aborto antes de comenzar. No se incluyen cargas de explotación, fuerza bruta ni acciones destructivas en este plan.

## 5. Ejecución

Desde la raíz del proyecto:

```bash
npm test
```

Para correr una capa por separado:

```bash
node tests/scoringEngine.test.js
node tests/apiService.test.js
node tests/integration.test.js
node tests/smoke.test.js
node tests/performance.test.js
node tests/security.test.js
```

Revisar el código de salida del proceso: debe ser cero. Cada caso aprobado aparece con `✓`; una aserción fallida produce `✗` y detiene la ejecución con error.

### Herramientas utilizadas

- **Node.js v26.13.0** ejecuta las suites y `node --check` valida la sintaxis de JavaScript.
- **npm v12.2.2** orquesta todas las suites mediante `npm test`.
- **Harness propio de Node.js**, con aserciones pequeñas dentro de los archivos de prueba; no se usa un framework ni dependencias de testing externas.
- **Node `http`, `fetch`, `fs` y `perf_hooks`** permiten ejecutar smoke loopback, leer configuración local y medir el motor sin dependencias externas.
- **Git `diff --check`** detecta errores de whitespace en los cambios.
- Lighthouse/DevTools, generadores de carga y escáneres de seguridad no forman parte del conjunto instalado ni se ejecutaron; su uso futuro requiere entorno/alcance autorizado.

### Métricas de referencia

Medición local de referencia del 2026-12-14, con Node.js v26.13.0 y npm 12.2.2:

| Métrica | Resultado observado | Criterio / interpretación |
|---|---:|---|
| Casos automatizados reportados | 15 (7 motor + 4 mock + 1 integración + 1 smoke + 1 performance + 1 seguridad) | Deben ejecutarse todos |
| Casos aprobados | 15/15 (100 %) | Criterio de salida: 100 % |
| Tiempo total de `npm test` | 1,522 ms | Referencia local; no es SLA |
| Benchmark motor (1,000 cálculos) | P50 0.009 ms; P95 0.026 ms; total 16.0 ms | P95 ≤ 50 ms por cálculo en el entorno de referencia |
| Smoke HTTP | Entrada 200, 7/7 recursos críticos 200 y ruta desconocida 404 | Correcto en servidor temporal loopback, no en Netlify |
| Aserciones de seguridad estática | 5 | Cabeceras, permisos, `.env` y configuración mock |
| Archivos JavaScript comprobados con `node --check` | 10/10 | Criterio de salida: sin errores de sintaxis |
| Dependencias externas de prueba | 0 | Mantener el conjunto ejecutable sin instalaciones adicionales |
| Herramientas de referencia | Node.js v26.13.0; npm 12.2.2 | Registrar versiones con cada medición |
| Smoke Netlify, UI manual, carga/estrés/caos y pruebas dinámicas de seguridad | Pendientes | No se incluyen en el porcentaje automatizado; requieren preview/backend autorizado |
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
9. En Preview, recoger Web Vitals con Lighthouse/DevTools en móvil y escritorio; registrar LCP, INP, CLS y condiciones de medición.
10. Solo con autorización, ejecutar carga, estrés o caos en staging aislado con límite y condición de aborto acordados; documentar recuperación y revertir la inyección.
11. Para evaluación de seguridad, acordar propietario, dominios y ventana; limitar la revisión a controles pasivos/no destructivos y documentar hallazgos sin datos sensibles.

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
