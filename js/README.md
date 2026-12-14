# Módulos JavaScript

El navegador carga `main.js` como módulo nativo. `data/quizData.js` aporta contenido inmutable; `core/scoringEngine.js` calcula el resultado como función pura; `services/apiService.js` presenta una interfaz asíncrona uniforme para mock y backend. El controlador coordina datos y vistas, y no contiene reglas de puntuación ni llamadas `fetch`.

Flujo: inicio → `createSession()` → respuestas locales → `calculateResult()` → pantalla de resultado → `saveResult()`. El servicio mantiene el modo offline por defecto. Los módulos no requieren bundler.
