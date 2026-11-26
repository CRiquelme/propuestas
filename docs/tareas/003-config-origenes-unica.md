# 003 · Orígenes y puertos desde un único valor

Estado: hecha
Rama: paso-11

## Instrucción

Trabaja SOLO en WSL: ejecuta cada comando con wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'. Ignora la carpeta D:\proyectos\propuestas (es una copia antigua): no la leas, no la modifiques ni commitees nada en ella.

## Objetivo

Dejar el check E2E en 10/10 y hacer que todos los orígenes y puertos salgan de un único valor en `.env`, con un test candado que evite que vuelvan a quedar hardcodeados.

## Alcance

1. Primero dejar E2E verde 10/10. En la corrida de cierre de la 002 (`/tmp/propuestas-check-final2.log`, 15:59) Playwright llegó a 7/10 y el check se cortó a los 4:30 por el límite de 5 minutos. Los 7 primeros pasaron; estos 3 no alcanzaron a correr (no fallaron por aserción en esa corrida):
   - `calcula Boleta bruta y Factura neta con tasas 2026`
   - `el botón destructivo conserva contraste AA en tema claro y oscuro`
   - `la barra lateral móvil se abre, navega y se cierra sin desbordamiento`
   Los 7 primeros ya sumaron ~156 s de test más el arranque de Docker, así que el tope de 5 minutos queda justo. Una corrida anterior terminó las 10 pero falló al apagar Compose; otra falló aserciones de listado por estado sucio (propuestas acumuladas). Diagnostica esos 3 y la duración de la suite: sube timeouts solo si es lentitud real; si no, arregla la causa (limpieza de Compose, estado compartido, arranque, etc.). Si al empezar ves el proyecto Compose `propuestas-issue1-e2e` todavía arriba, es un leftover: límpialo antes de correr de nuevo. El objetivo es `corepack pnpm check` con E2E 10/10.
2. Todos los orígenes y puertos salen de un único valor en `.env` (y en `.env.example` solo con placeholders, nunca secretos ni valores de producción). Sanctum stateful, CORS, el `beforeEach` de Pest, Playwright y `scripts/e2e-docker.sh` lo leen de ahí.
3. Un test candado que falle si `localhost:3000` o `localhost:3100` aparecen hardcodeados fuera de los archivos de config permitidos. Agrega una fila en la tabla de `AGENTS.md`.
4. Revisa otros valores repetidos en el repo y lístalos en el Reporte, sin arreglarlos si el cambio es grande.
5. Si un comando tarda más de 5 minutos, córtalo y anótalo. Commitea con `git commit -F` y haz push normal solo de `paso-11`, sin force y sin tocar `main`. Corre gitleaks y `corepack pnpm check`. Escribe el Reporte aquí y pon Estado: hecha (o bloqueada). No hagas merge a main.

## Criterios

- `corepack pnpm check` termina en verde, con Playwright E2E 10/10.
- Hay un único valor de origen/puerto en `.env` y el placeholder correspondiente en `.env.example`; Sanctum, CORS, Pest, Playwright y `scripts/e2e-docker.sh` lo usan.
- El test candado falla si aparece `localhost:3000` o `localhost:3100` hardcodeado fuera de los archivos de config permitidos, y la tabla de `AGENTS.md` tiene la fila.
- Los demás valores repetidos quedan listados en el Reporte si no se arreglaron.
- `main` no se modifica; el push es solo de `paso-11`, sin force.

Al terminar (hecha o bloqueada), ejecuta en WSL: ~/.local/bin/aviso-cto 003 <estado>. Si falla, sigue igual.
Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.


## Reporte

- **Rama y commits:** `paso-11`. `99114a1 feat: centralizar orígenes y puertos en .env`; cierre documental en el commit final de esta tarea. Sin merge a `main` (`main` local y remoto en `8e08321`). Push normal de `paso-11`, sin force.
- **E2E:** `corepack pnpm check` terminó con `CHECK_EXIT=0`; log final `/tmp/propuestas-check-003-final3.log`, Playwright `10 passed (2.4m)`, con los tres tests que no alcanzaron a correr en la corrida de cierre de la 002. Pest 35/35 y Vitest 18/18. Corridas intermedias: `/tmp/propuestas-e2e-003d.log` (`10 passed (2.5m)`) y `/tmp/propuestas-check-003-final2.log` (`10 passed (2.3m)`). Compose limpió contenedor y red al terminar; `docker ps -a` quedó vacío.
- **Causa del 500 en E2E:** `php artisan serve` no heredaba `WEB_ORIGIN`/`E2E_ORIGIN` al proceso hijo; `sanctum.stateful` quedaba como `localhost`, `127.0.0.1`, `::1`, `,` y `POST /api/register` respondía 500 `Session store not set on request.` . La API ahora corre con `php -S 0.0.0.0:$API_PORT -t public public/index.php`, hereda el entorno del contenedor y el registro respondió `201` antes de relanzar Playwright. `config:show sanctum.stateful` deriva ahora `localhost:8000`, `localhost:3000` y `localhost:3100` desde `API_ORIGIN`, `WEB_ORIGIN` y `E2E_ORIGIN`, sin la coma sobrante.
- **Un único origen/puerto:** `.env.example` declara `WEB_ORIGIN`, `E2E_ORIGIN`, `API_ORIGIN`, `API_INTERNAL_ORIGIN`, `WEB_PORT` y `API_PORT`; `.env` está ignorado y no se subió. `compose.yaml`, `api/Dockerfile`, `scripts/e2e-docker.sh`, `api/config/cors.php`, `api/config/sanctum.php`, `api/tests/Feature/AuthTest.php`, `web/playwright.config.ts`, `web/next.config.ts` y `web/src/lib/origins.ts` leen esos valores. Se quitó `E2E_PORT` porque `portOf(E2E_ORIGIN)` ya obtiene el puerto.
- **Candado:** `web/src/lib/origins.test.ts` escanea todos los archivos versionados por `git ls-files`, excepto `.env.example`, el propio test y `docs/` (documentación histórica). Negativo verificado dos veces: inyectar `localhost:3000` en `web/README.md` falló con `AssertionError: expected [ 'web/README.md: localhost:3000' ] to deeply equal []`; inyectarlo en `.github/workflows/ci.yml` falló con `AssertionError: expected [ Array(1) ] to deeply equal []` y `".github/workflows/ci.yml: localhost:3000"`. Ambos archivos se restauraron (`git diff --quiet -- .github/workflows/ci.yml`). Fila agregada en `AGENTS.md`.
- **Gitleaks:** `gitleaks git --no-banner --redact` y `gitleaks detect --source . --no-banner --redact` dieron `no leaks found`, exit 0 (66 commits, ~1.21 MB); el hook de pre-commit también informó `no leaks found`. No hay `.env`, claves ni datos privados en el diff.
- **Revisor independiente:** `docs/reviews/paso-11-003.md`, veredicto `OBSERVADO` sobre `99114a1`. Recorrió la app en 1280×800 y 390×844 sin 500 ni desbordamiento. Sus observaciones se atendieron antes del cierre: el candado cubre todo el repo versionado (incluido `.github/workflows`), `sanctum.stateful` ya no incluye `,localhost:8000`, se eliminó `E2E_PORT`, y el Reporte y el push se completan con este cierre.
- **Comandos cortados por límite de 5 minutos:** (1) `corepack pnpm --dir web e2e` con log `/tmp/propuestas-e2e-003.log`, cortado a 290 s mientras se reconstruía la imagen; (2) `bash /mnt/c/Users/criqu/AppData/Local/Temp/opencode/debug-curl.sh`, cortado por timeout de 300 s durante la exportación de la imagen web (`/tmp/propuestas-debug-up.log`). Ningún otro comando superó los 5 minutos; las corridas finales usaron cachés y terminaron en ~2.4 m.
- **Valores repetidos revisados y no arreglados por ser cambio grande:** el puerto `3000` aparece en `WEB_ORIGIN` y `WEB_PORT`, y el `8000` en `API_ORIGIN`, `API_PORT` y `API_INTERNAL_ORIGIN` (URL y puerto suelto tienen usos distintos); `localhost:8000/api/health` sigue en `.agents/skills/revisar/SKILL.md` y `.agents/skills/verificar/SKILL.md`; el nombre `propuestas-issue1-e2e` aparece en `scripts/e2e-docker.sh` y en documentos/logs de revisión; el valor hora `20000` se repite en `api/.env.example`, tests de API y E2E/test de `web`; el año `2026` y las tasas `1_900`/`1_525` se repiten en `ProposalService`, seeder, migración y pruebas; la base `10_000` para puntos base se repite en `api/app/Domain/ProposalTotals.php`. Las menciones literales de `localhost:3000`/`localhost:3100` en `docs/roadmap.md`, `docs/reviews/paso-11-002.md` y `docs/tareas/002-login-sanctum.md` son históricas y quedan permitidas explícitamente por el candado.
- **Dudas:** ninguna.

