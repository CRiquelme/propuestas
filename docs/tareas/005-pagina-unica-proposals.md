# 005 · Página única /proposals

Estado: en curso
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

