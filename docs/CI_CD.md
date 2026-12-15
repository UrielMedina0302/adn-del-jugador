# CI/CD y flujo de promoción

El workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) valida cambios antes de integrarlos. La promoción sigue Git Flow y mantiene la aprobación de `main` manual: CI no fusiona ramas ni despliega automáticamente.

## Qué ejecuta GitHub Actions

El job requerido se llama **`validate`** y corre en `ubuntu-latest` con Node.js 22. En cada evento:

1. Instala/selecciona Node.js con `actions/setup-node`.
2. Ejecuta `npm test` (unidad, servicio mock, integración, smoke local, benchmark y seguridad estática).
3. Ejecuta `node --check` sobre cada archivo JavaScript de `js/` y `tests/`.
4. Ejecuta `git diff --check` sobre los cambios del PR o del push (cuando existe commit base).
5. Si el destino es `main`, exige que la rama origen del PR sea `develop`.

Se dispara con PRs hacia `develop` o `main`, pushes a `develop`, `main` y `feature/**`, y también permite ejecución manual desde Actions. No requiere secretos ni instalación de dependencias externas.

## Ruta para integrar un cambio

1. Abrir PR `feature/*` → `develop`. Revisar que el job **`validate`** termine en verde y solicitar revisión.
2. Fusionar manualmente el PR a `develop` cuando esté aprobado. El push resultante vuelve a ejecutar CI.
3. Abrir PR `develop` → `main` cuando el estado de `develop` esté verde y el cambio esté listo para release.
4. Esperar nuevamente **`validate`**, revisar/aprobar el PR y fusionarlo manualmente.
5. El push a `main` vuelve a ejecutar CI. Netlify puede desplegar desde `main` si su integración está configurada por separado.

Los PRs desde una rama distinta de `develop` hacia `main` fallan el job de CI para impedir saltarse el flujo de release.

## Protección de ramas en GitHub

Se configuraron reglas de protección para `develop` y `main` en **Settings → Branches**:

- Requerir PR y el check **`validate`** antes de fusionar.
- No permitir bypass, incluso para administradores.
- No permitir force-push ni borrado de las ramas protegidas.
- No se exige aprobación adicional, para que el flujo funcione con una sola persona mantenedora.
- El workflow exige además que los PRs hacia `main` provengan de `develop`.

Las reglas de protección viven en la configuración del repositorio GitHub y no en el árbol Git. Si se recrea el repositorio, deben volver a configurarse. La rama debe tener un PR/check de GitHub Actions ejecutado para que `validate` aparezca como check seleccionable.

## Límites

- CI valida el comportamiento automatizado del repo; no ejecuta auditorías visuales, Lighthouse, carga/estrés, caos o pentest.
- Los checks de seguridad actuales inspeccionan configuración estática, no certifican la API ni el despliegue.
- No se automatiza el merge a `main`. El release requiere un PR revisable `develop` → `main`.
- El despliegue de Netlify es independiente y debe configurarse para desplegar únicamente la rama de producción deseada.
