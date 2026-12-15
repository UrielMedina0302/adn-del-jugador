# CI/CD y flujo de promoción

El workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) valida cambios antes de integrarlos. La promoción sigue Git Flow: los cambios de `feature/*` a `develop` siguen siendo revisables y manuales; después de cada push exitoso a `develop`, GitHub Actions abre o actualiza el PR `develop` → `main` y activa auto-merge. El merge solo ocurre cuando pasan los checks requeridos y se cumplen las protecciones de `main`. El despliegue de Netlify es independiente.

## Qué ejecuta GitHub Actions

El job requerido se llama **`validate`** y corre en `ubuntu-latest` con Node.js 22. En cada evento:

1. Instala/selecciona Node.js con `actions/setup-node`.
2. Ejecuta `npm test` (unidad, servicio mock, integración, smoke local, benchmark y seguridad estática).
3. Ejecuta `node --check` sobre cada archivo JavaScript de `js/` y `tests/`.
4. Ejecuta `git diff --check` sobre los cambios del PR o del push (cuando existe commit base).
5. Si el destino es `main`, exige que la rama origen del PR sea `develop`.

Se dispara con PRs hacia `develop` o `main`, pushes a `develop`, `main` y `feature/**`, y también permite ejecución manual desde Actions. El job `promote` solo corre después de que `validate` pase en un push a `develop`; no se ejecuta en PRs de features ni en ejecuciones manuales. Espera a que el PR `develop` → `main` esté mergeable antes de activar auto-merge. `validate` conserva únicamente `contents: read`; `promote` usa un `GITHUB_TOKEN` limitado a `contents: write` y `pull-requests: write` para crear el PR y activar auto-merge mediante la API de GitHub. No requiere secretos propios.

## Ruta para integrar un cambio

1. Abrir PR `feature/*` → `develop`. Revisar que el job **`validate`** termine en verde y completar la revisión.
2. Fusionar manualmente el PR a `develop` cuando esté aprobado. El push resultante vuelve a ejecutar CI.
3. Si CI pasa, la automatización abre o actualiza el PR `develop` → `main` y activa auto-merge.
4. GitHub fusiona el PR cuando el check requerido **`validate`** esté en verde y las reglas de `main` lo permitan. Si un check falla, el PR queda abierto hasta que la rama vuelva a pasar las validaciones.
5. El push a `main` vuelve a ejecutar CI. Netlify puede desplegar desde `main` si su integración está configurada por separado.

Los PRs desde una rama distinta de `develop` hacia `main` fallan el job de CI para impedir saltarse el flujo de release.

## Protección de ramas en GitHub

Se configuraron reglas de protección para `develop` y `main` en **Settings → Branches**:

- Requerir PR y el check **`validate`** antes de fusionar.
- No permitir bypass, incluso para administradores.
- No permitir force-push ni borrado de las ramas protegidas.
- No se exige aprobación adicional, para que el flujo funcione con una sola persona mantenedora.
- El workflow exige además que los PRs hacia `main` provengan de `develop`.
- En **Settings → General → Pull Requests**, habilitar **Allow auto-merge**.
- En **Settings → Actions → General → Workflow permissions**, habilitar **Allow GitHub Actions to create and approve pull requests**. `validate` mantiene permisos de solo lectura; únicamente `promote` recibe los permisos de escritura mínimos para la API de PR/auto-merge y no envía aprobaciones.

Las reglas de protección viven en la configuración del repositorio GitHub y no en el árbol Git. Si se recrea el repositorio, deben volver a configurarse. La rama debe tener un PR/check de GitHub Actions ejecutado para que `validate` aparezca como check seleccionable.

## Límites

- CI valida el comportamiento automatizado del repo; no ejecuta auditorías visuales, Lighthouse, carga/estrés, caos o pentest.
- Los checks de seguridad actuales inspeccionan configuración estática, no certifican la API ni el despliegue.
- La automatización no crea ni fusiona PRs `feature/*` → `develop`; esa revisión sigue siendo manual. El merge automático de `develop` → `main` siempre queda sujeto a `validate` y a las reglas de protección.
- El despliegue de Netlify es independiente y debe configurarse para desplegar únicamente la rama de producción deseada.
