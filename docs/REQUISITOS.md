# Requisitos funcionales y no funcionales

Este documento define los requisitos verificables de **ADN del Jugador**. Los requisitos describen la versión frontend actual y separan las capacidades implementadas de las dependientes de un backend o validación manual.

## Convenciones

- **RF:** requisito funcional, describe un servicio o comportamiento observable.
- **RNF:** requisito no funcional, describe calidad, seguridad, compatibilidad o restricción.
- **Prioridad:** `MUST` es necesario para el alcance actual; `SHOULD` es recomendado.
- **Estado:** `Implementado`, `Parcial` o `Pendiente`. La existencia de una prueba automatizada no reemplaza la verificación visual/manual que se indique.

## Requisitos funcionales (RF)

| ID | Prioridad | Requisito y criterio de aceptación | Estado |
|---|---|---|---|
| RF-01 | MUST | Al iniciar, mostrar la primera pregunta y crear una sesión a través del servicio desacoplado. Sin API, la sesión mock permite comenzar el test. | Implementado; UI manual pendiente |
| RF-02 | MUST | Presentar 18 preguntas con seis opciones de respuesta (0–5) y asociar tres preguntas a cada uno de los seis arquetipos. | Implementado; datos verificados por SC-06 |
| RF-03 | MUST | No permitir avanzar sin responder; permitir regresar sin perder respuestas anteriores. | Implementado; validar en checklist manual |
| RF-04 | MUST | Indicar número de pregunta y progreso del test, actualizados al avanzar y retroceder. | Implementado; validar en checklist manual |
| RF-05 | MUST | Calcular una afinidad normalizada de 0–100 por arquetipo, ordenar resultados de forma determinista, identificar empates y asignar un nivel. | Implementado; SC-01 a SC-05 |
| RF-06 | MUST | Al terminar, mostrar el arquetipo principal o una combinación empatada, su descripción, nivel y afinidad; incluir hasta dos arquetipos secundarios. | Implementado; UI manual pendiente |
| RF-07 | MUST | Mostrar la imagen correspondiente al arquetipo seleccionado; si el archivo falta o no carga, presentar el icono alternativo. | Implementado; validar ambos estados manualmente |
| RF-08 | MUST | Guardar el resultado mediante `apiService`, sin acoplar la UI a HTTP. El modo predeterminado debe funcionar sin backend y persistir el resultado agregado en `localStorage` cuando esté disponible, o conservarlo en memoria durante la sesión. | Implementado; API-01 a API-04 e INT-01 |
| RF-09 | SHOULD | Exponer desde el servicio una consulta de ranking con límite normalizado entre 1 y 100. El frontend actual no muestra una pantalla de ranking. | Servicio implementado; UI de ranking no incluida |
| RF-10 | SHOULD | Permitir compartir el resultado con Web Share; usar portapapeles o texto visible como alternativa cuando esa API no esté disponible. | Implementado; validar manualmente en los navegadores objetivo |
| RF-11 | MUST | Permitir reiniciar el test; una nueva sesión comienza sin respuestas del recorrido anterior. | Implementado; validar en checklist manual |

## Requisitos no funcionales (RNF)

| ID | Prioridad | Requisito y criterio verificable | Estado |
|---|---|---|---|
| RNF-01 Modularidad | MUST | Mantener UI, datos, motor puro y servicio en módulos separados. Cambiar configuración/endpoint de API no debe exigir cambios en renderizado o puntuación. | Implementado; integración INT-01 |
| RNF-02 Rendimiento de cálculo | MUST | En el entorno de referencia, el P95 de una llamada al motor debe ser ≤ 50 ms en una corrida de 1,000 resultados válidos. Informar P50, P95 y duración total. | Implementado; PERF-01 mide localmente |
| RNF-03 Rendimiento percibido | SHOULD | En una Preview medida con viewport y navegador registrados, objetivos iniciales: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. No inferir estas métricas del benchmark Node. | Pendiente de medición en navegador |
| RNF-04 Responsive | MUST | No producir scroll horizontal a 320, 375, 768 y 1280 px; los controles deben seguir operables en ambas orientaciones móviles. | CSS implementado; verificación manual pendiente |
| RNF-05 Accesibilidad | MUST | Operación por teclado, foco perceptible, controles etiquetados, anuncios del estado y respeto a `prefers-reduced-motion`. No se declara conformidad WCAG sin auditoría específica. | Soporte implementado; auditoría manual pendiente |
| RNF-06 Compatibilidad | MUST | Servir como sitio estático con módulos ES en navegadores modernos compatibles; no requerir framework, proceso de compilación o dependencia runtime. | Implementado; smoke local, navegadores manuales pendientes |
| RNF-07 Seguridad | MUST | No incluir secretos en el cliente; conservar cabeceras Netlify existentes y desactivar permisos del navegador no usados. Aplicar CSP solo tras validar fuentes, estilos y API. | Parcial; SEC-01 cubre configuración estática, CSP y pruebas dinámicas pendientes |
| RNF-08 Privacidad | MUST | No recopilar datos personales. Las respuestas individuales se mantienen en memoria; el mock guarda solo el resultado agregado en el almacenamiento local del navegador. | Implementado en cliente; el backend futuro deberá documentar retención |
| RNF-09 Resiliencia | MUST | El modo mock debe funcionar offline. Con fallback activo, un error de API permite usar mock; con fallback desactivado, el servicio rechaza la operación y la UI debe informar el fallo. | Parcial: el servicio propaga errores, pero `main.js` solo registra en consola el fallo al crear sesión y continúa el test; falta definir/mostrar el estado de error en UI |
| RNF-10 Interoperabilidad API | MUST para integrar backend | Usar HTTPS, CORS limitado a orígenes aprobados y contrato JSON documentado. El servidor valida sesiones, payloads y puntuaciones; nunca confía en el cálculo del navegador. | Contrato documentado; backend pendiente |
| RNF-11 Despliegue | MUST | Publicar la carpeta del proyecto en Netlify, servir por HTTPS y cargar HTML, CSS, módulos y recursos sin errores. | Configuración lista; Preview de despliegue pendiente |
| RNF-12 Mantenibilidad y pruebas | MUST | `npm test` debe terminar con código 0, todas las pruebas automatizadas aprobadas, cero errores de sintaxis y cero dependencias externas de prueba. | Implementado; métricas de referencia en `tests/PLAN_DE_PRUEBAS.md` |

## Trazabilidad requisito → prueba

| Requisitos | Verificación |
|---|---|
| RF-01, RF-03, RF-04, RF-06, RF-07, RF-10, RF-11 | `tests/QA_CHECKLIST.md` (pruebas manuales de interfaz) |
| RF-02 | SC-06 en `tests/scoringEngine.test.js` |
| RF-05 | SC-01 a SC-05 en `tests/scoringEngine.test.js` |
| RF-08 | API-01 a API-04 en `tests/apiService.test.js`; INT-01 en `tests/integration.test.js` |
| RF-09 | API-03 en `tests/apiService.test.js`; la vista de ranking está fuera del alcance actual |
| RNF-01 | INT-01 en `tests/integration.test.js` |
| RNF-02 | PERF-01 en `tests/performance.test.js` |
| RNF-03 a RNF-06, RNF-11 | `tests/QA_CHECKLIST.md` y smoke local SMK-01; la medición de Preview/navegadores sigue pendiente |
| RNF-07 | SEC-01 en `tests/security.test.js`; penetración y revisión de API están pendientes y limitadas a staging autorizado |
| RNF-08 a RNF-10 | `docs/API_CONTRACT.md`, `security/README.md` y pruebas de servicio; las garantías del backend no se consideran verificadas hasta su integración |
| RNF-12 | Suite `npm test`, `node --check` y métricas de `tests/PLAN_DE_PRUEBAS.md` |

## Fuera del alcance actual

- Registro/login de usuarios, autenticación, pagos y administración.
- Ranking visible dentro de la UI, aunque el adaptador define la operación de consulta.
- Backend real, validación de sesión en servidor, protección contra abuso y retención en base de datos.
- Certificación de accesibilidad, pruebas de carga/estrés/caos y pruebas de penetración; consultar el plan de pruebas y seguridad para sus límites y condiciones.
