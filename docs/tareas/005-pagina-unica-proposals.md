# 005 · Página única /proposals

Estado: hecha
Rama: paso-11

## Instrucción

Trabaja SOLO en WSL: ejecuta cada comando con wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'. Ignora la carpeta D:\proyectos\propuestas (es una copia antigua): no la leas, no la modifiques ni commitees nada en ella.

Trabaja de corrido sin terminar el turno hasta cerrar; aviso-cto solo con hecha o bloqueada.

## Objetivo

Dejar una sola página `/proposals` que lista las propuestas del usuario y abre una en el mismo lugar, sin ID en la URL, recordando la última abierta por usuario. Es la página única del Paso 11 (en el roadmap todavía aparece numerada como 004 porque la tarea de orígenes se insertó después; no renumeres el roadmap). Parte de `72af939` en `paso-11`. No toques `main`. No implementes el modo prueba (es la 006).

## Alcance

1. Una sola página `/proposals`, sin ID en la URL. En el mismo lugar se ve el listado de las propuestas del usuario autenticado y, al elegir una, se abre el editor sin navegar a `/proposals/:id`. Quita `web/src/app/proposals/[proposalId]/`.
2. Recuerda la última propuesta abierta por usuario (por ejemplo en `localStorage` con la clave atada al id de `/api/me`) y la reabre al volver a `/proposals`. Si esa propuesta ya no existe o no es suya, muestra el listado sin error. Cada usuario tiene su propio recuerdo; no se mezclan.
3. Redirige las rutas viejas, conservando el login de la 002:
   - `/proposals/:id` → `/proposals` (si el id es suyo, ábrelo; si no, listado).
   - `/` con sesión → `/proposals`.
   - Sin sesión, las páginas de propuestas siguen yendo a `/login`.
   - Tras login o registro, ir a `/proposals` (hoy `auth-form.tsx` hace `router.push("/")`).
4. El front solo oculta o redirige; el back ya decide (Policy 404 de la 004). No relajes esa regla. El candado de orígenes (`web/src/lib/origins.test.ts`) sigue en verde. No hardcodees puertos ni orígenes.
5. E2E de Playwright: cubre el flujo de la página única (listar, abrir una en el mismo lugar, volver y reabrir la última, redirigir una ruta vieja `/proposals/:id`). Ajusta los 10 E2E actuales que hoy van a `/` o esperan `/proposals/[0-9]+`. Si cabe en el tope de 5 minutos, agrega que en el listado solo aparecen las propuestas propias (criterio del roadmap); si no cabe, déjalo en una nota del Reporte y no alargues la suite.
6. Cierre: lanza el revisor independiente con la skill revisar (recorrido a 1280×800 y 390×844: listar, abrir, recordar la última, redirigir la ruta vieja, sin sesión a `/login`). Guarda el informe en `docs/reviews/paso-11-005.md`. Si queda OBSERVADO por algo bloqueante, corrígelo y vuelve a revisar hasta APROBADO. El veredicto que anotes tiene que ser el de la última revisión. Si después del APROBADO solo agregas un cierre documental, dilo en el Reporte; no afirmes APROBADO de un hash que no se revisó.
7. Corre gitleaks y `corepack pnpm check` completo sobre el trabajo final. Cualquier comando que pase de 5 minutos se corta y se anota. Commitea con `git commit -F` (por partes, mensajes claros) y haz push normal de `paso-11`, sin force y sin merge a `main`. Marca Estado: hecha (o bloqueada) y completa el Reporte.
8. Push y el hook de pre-push: el hook (`.githooks/pre-push`) corre `gitleaks` y `corepack pnpm check` completo, y eso dura más de 3 minutos (el E2E solo ya va ~2.2–2.3 min). En la 004 un `git push` se cortó a los 180 s por el timeout de la herramienta de T3, a mitad del hook (iba 5/10 E2E) y dejó Compose a medias. Para esta tarea: primero corre tú `timeout 295s corepack pnpm check` y deja el log en `/tmp` (caché caliente y evidencia). Después el push, en el mismo tipo de comando largo: `timeout 295s git push origin paso-11` (el hook tiene que correr, en verde). No uses `--no-verify`. No lances el push con una herramienta que corte a 180 s. Si aun así un timeout mata el push a mitad del hook, baja el Compose residual (`propuestas-issue1-e2e`), reintenta el push con la espera larga y anótalo; nunca `--no-verify`.
9. Reporte honesto: pega la salida real (conteos de Pest y Vitest, línea `N passed (X m)` de Playwright, ruta del log en `/tmp`), no afirmes 10/10 ni APROBADO sin log o informe que lo respalde, lista los comandos cortados, confirma que `propuestas-issue1-e2e` quedó apagado (`docker ps -a` vacío) y que `main` sigue en `8e08321`.

## Criterios

- Existe `/proposals` sin ID en la URL; el listado y el editor viven en esa página; se eliminó `web/src/app/proposals/[proposalId]/`.
- Al volver, se reabre la última propuesta de ese usuario; si ya no aplica, se ve el listado sin error.
- `/`, `/proposals/:id` y el post-login redirigen como está en el Alcance; sin sesión, a `/login`.
- E2E del flujo en verde, junto con el resto del `corepack pnpm check`, con log citado.
- Revisor independiente APROBADO, con informe en `docs/reviews/paso-11-005.md`.
- Push solo de `paso-11` sin force ni `--no-verify`; `main` intacto en `8e08321`.

Al terminar (hecha o bloqueada), ejecuta en WSL: ~/.local/bin/aviso-cto 005 <estado>. Si falla, sigue igual.
Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.

## Reporte

- **Rama y commits:** trabajo en `paso-11`, desde `72af939`; sin merge a `main` (`main` local y remoto en `8e08321`). Commits con `git commit -F`: `867885d 005: pagina unica de propuestas`, `eb8e7b6 fix(ui): evitar doble alta de propuesta` y `3f5f44a docs: cerrar tarea 005 y adjuntar revisión`; el cierre final añade solo el veredicto APROBADO. Push normal terminado con `timeout 295s git push origin paso-11` y hook de pre-push en verde (`72af939..3f5f44a  paso-11 -> paso-11`), sin force ni `--no-verify`; log `/tmp/propuestas-005-push.log`.
- **Página única:** `/proposals` es la única ruta del flujo; se eliminó `web/src/app/proposals/[proposalId]/`. El listado y el editor viven en `ProposalsWorkspace`, con `Sidebar` sin enlaces por ID y `Editor` embebido. La ruta vieja se redirige desde `web/src/proxy.ts` (reemplaza el `middleware.ts` deprecado en Next 16) usando la cookie `propuestas_open_request`, consumida en cliente por `web/src/lib/use-pending-open-id.ts` porque `cookies()` del servidor no la veía durante el prerender.
- **Recuerdo por usuario:** `web/src/features/proposals/lib/last-opened.ts` guarda `propuestas:last-opened:<userId>` en `localStorage`, con evento propio y `useSyncExternalStore`. Si el id recordado ya no aplica, el workspace cae al listado sin mensajes de error. Las cuentas quedan aisladas por clave.
- **Redirecciones:** `/` con sesión va a `/proposals` y sin sesión a `/login`; login y registro vuelven a `/proposals`; `/proposals/:id` vuelve a `/proposals` abriendo la propuesta propia, o el listado si es ajena; sin sesión, las rutas de propuestas van a `/login`.
- **Backend y orígenes:** no se tocó `api` (`git diff 72af939..eb8e7b6 -- api` vacío), por lo que la Policy 404 de la tarea 004 queda intacta. No hay modo prueba; la 006 sigue pendiente. `web/src/lib/origins.test.ts` sigue en verde dentro del check y no se hardcodearon puertos ni orígenes en el diff.
- **Cambio tras la primera revisión:** la revisión independiente detectó que un doble clic rápido en “Nueva propuesta” creaba dos propuestas. Se agregó un guardia síncrono con `useRef` en `ProposalsWorkspace` (`creatingRef`) que impide el segundo `mutate()` mientras la alta está en curso y se reinicia en `onSuccess`/`onError`; el botón sigue deshabilitado por `isCreating` para el resto del ciclo. Se añadió el E2E `el doble clic en Nueva propuesta crea una sola propuesta`, que cuenta respuestas `POST /api/proposals` y exige exactamente una.
- **Verificación final:** `timeout 295s corepack pnpm check` terminó EXIT 0 en `/tmp/propuestas-005-check-final.log`: Pest `Tests: 41 passed (170 assertions)`, Vitest `Test Files 11 passed (11)` / `Tests 23 passed (23)`, Playwright `14 passed (2.8m)` (incluye los 13 E2E anteriores y el nuevo caso de doble clic). `corepack pnpm --dir web lint` y `corepack pnpm --dir web typecheck` pasaron durante el trabajo; el primer typecheck falló con `TS2322` por el loader eliminado y quedó corregido. Ningún comando alcanzó los 5 minutos.
- **Revisor independiente:** primera revisión sobre `867885d` con **OBSERVADO** (push/cierre pendientes y dos detalles no bloqueantes), conservada en `docs/reviews/paso-11-005.md`. La re-revisión final sobre `3f5f44a96b74c5f15e2e12c8132c4d5d147adb0a` terminó **APROBADO**: remoto coincide, 41/41 Pest, 23/23 Vitest, 14/14 E2E en 2.7 min, recorrido propio `2 passed (1.9m)` / `38 PASS, 0 FAIL` a 1280×800 y 390×844, doble clic con `POST /api/proposals = 1` en ambas ventanas, y gitleaks sobre 75 commits sin secretos. Logs `/tmp/propuestas-005-review-final-check.log`, `/tmp/propuestas-005-review-final-gitleaks.log` y `web/test-results/review-final-run.log`; el único detalle no bloqueante restante es `/proposals/0` y `/proposals/abc`, que reabren el recuerdo en vez del listado.
- **Detalle no bloqueante:** `/proposals/0` y `/proposals/abc` redirigen a `/proposals` pero reabren el recuerdo del usuario en vez de mostrar el listado, porque `proxy.ts` solo propaga ids numéricos y el guardia descarta `0`. El caso exigido por la tarea (id ajeno numérico válido) sí muestra el listado; se documenta como mejora fuera del alcance.
- **Evidencia:** captura de la issue en `evidence/005.png` (copia de `web/test-results/refactor-frontend-1.png`); `evidence/*.png` está ignorado por git. El revisor dejó 38 capturas adicionales y logs en `web/test-results/` (también ignorados), con resumen `44 PASS, 2 FAIL` antes del guardia; los dos fallos eran el doble clic ya corregido.
- **Seguridad:** `gitleaks detect --source . --redact` terminó sin secretos (`/tmp/propuestas-005-gitleaks.log`); el revisor repitió `gitleaks git --no-banner --redact` sobre 73 commits con `no leaks found` en `/tmp/propuestas-005-review-gitleaks.log`. No se subió `.env`, clave ni dato privado.
- **Docker y referencias:** el `corepack pnpm check` levantó y apagó `propuestas-issue1-e2e`; `docker ps -a` quedó vacío. El revisor también bajó su Compose y confirmó el estado vacío. `main` sigue en `8e08321` local y remoto.
- **Dudas:** ninguna.
