# ADN del Jugador

Experiencia web de autodescubrimiento inspirada en los seis arquetipos de jugador de Grupo Codex. Está construida con HTML, CSS y módulos JavaScript nativos: no necesita frameworks, compilación ni dependencias. El modo **mock/offline** viene activado.

## Ejecutar localmente

Sirve la carpeta desde un servidor HTTP local; los módulos ES no funcionan de forma fiable al abrir `index.html` con `file://`.

```bash
cd adn-del-jugador
python -m http.server 8000
```

Abre `http://localhost:8000`. También puedes publicar directamente la carpeta en Netlify; `netlify.toml` define la carpeta pública y cabeceras estáticas.

## Estructura

- `index.html`: punto de entrada y estructura accesible.
- `css/`: tokens, estilos de presentación y animaciones independientes.
- `js/data/quizData.js`: preguntas, escala y arquetipos editables.
- `js/core/scoringEngine.js`: cálculo puro, sin DOM ni red.
- `js/services/apiService.js`: adaptador mock/API y punto de integración backend.
- `js/main.js`: ciclo de pantallas, captura de respuestas y renderizado.
- `tests/`: pruebas automáticas sin librerías y checklist de QA.
- `docs/`: requisitos funcionales/no funcionales, arquitectura, contrato API y [flujo CI/CD](./docs/CI_CD.md).

Consulta los README de cada carpeta para convenciones y flujos locales.

La evaluación de seguridad, CSP recomendada y controles para la futura API están en [`security/README.md`](./security/README.md).

## Flujo de trabajo sugerido

Se recomienda Git Flow: `main` para producción, `develop` para integración y ramas `feature/*`, `release/*` y `hotfix/*`. Crea ramas desde `develop`, ejecuta las pruebas y abre un PR hacia `develop`; los releases se integran en `main`. Este directorio se entrega sin remoto Git configurado: añade el remoto de tu equipo antes de publicar ramas.

## Conectar una API

El backend puede integrarse sin modificar la UI ni el motor de puntuación. Edita únicamente `js/services/apiService.js`: establece `API_CONFIG.mode` en `api`, configura `baseUrl` y decide si permites fallback. Los endpoints y esquemas JSON están descritos en `js/services/README.md` y `docs/API_CONTRACT.md`.

La API debe habilitar CORS para el dominio de Netlify. No incluyas secretos en este cliente: cualquier variable enviada al navegador es pública. La validación de sesión y las credenciales privadas deben resolverse del lado servidor.

## Pruebas

En Node.js con soporte para módulos ES:

```bash
npm test
```

Las pruebas automatizadas se ejecutan con Node.js; las verificaciones manuales de UI y despliegue están en `tests/QA_CHECKLIST.md`. Consulta `tests/README.md` y `tests/PLAN_DE_PRUEBAS.md`.
