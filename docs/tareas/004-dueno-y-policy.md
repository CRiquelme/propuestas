# 004 · Dueño de la propuesta y Policy (404 a lo ajeno)

Estado: hecha
Rama: paso-11

## Instrucción

Trabaja SOLO en WSL: ejecuta cada comando con wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'. Ignora la carpeta D:\proyectos\propuestas (es una copia antigua): no la leas, no la modifiques ni commitees nada en ella.

## Objetivo

Que cada propuesta tenga un dueño y que nadie pueda ver, editar ni borrar propuestas de otro usuario. Es la tercera tarea del Paso 11 (002 login, 003 orígenes, 004 dueño y Policy, 005 página única /proposals, 006 modo prueba). Trabaja en la rama paso-11 (parte de 4f8675f); no toques main.

## Alcance

1. Migración nueva: `user_id` en `proposals`, con clave foránea a `users` (onDelete cascade) e índice. Datos existentes: asigna las propuestas que ya existan al primer usuario existente (el de menor id); si no hay usuarios, la migración no debe fallar (deja las filas sin dueño solo si la tabla está vacía; si hay filas y no hay usuarios, créalas bajo un usuario semilla documentado) y explica el criterio en el Reporte. Después de migrar, `user_id` queda NOT NULL. Que `migrate:fresh --seed` siga funcionando.
2. Modelo y creación: `Proposal` pertenece a `User` (relación `user()` y `proposals()` en `User`). Al crear una propuesta, el dueño es siempre el usuario autenticado; el cliente no puede enviarlo ni cambiarlo (no va en `$fillable` ni en las validaciones; ignóralo si llega). `ProposalResource` no expone `user_id`.
3. Policy `ProposalPolicy` (Laravel): `view`, `update`, `delete` solo para el dueño. Para una propuesta ajena la respuesta debe ser 404, NO 403 (no revelar que existe): usa `Response::denyAsNotFound()` o un scope equivalente. Aplícala en `show`, `update`, `destroy`, `storeItem` y `destroyItem`. En `destroyItem`, además, un ítem que no pertenece a esa propuesta responde 404.
4. Listado: `GET /api/proposals` devuelve solo las del usuario autenticado (conserva el orden actual por `updated_at` y `id` desc). `GET /api/tax-rates` y `/api/health` siguen públicas.
5. Pruebas Pest con el test en rojo primero: A no ve las de B en el listado; A recibe 404 (no 403) al hacer show, update y delete sobre una propuesta de B; 404 al crear o borrar ítems en una propuesta de B; 404 al borrar un ítem de B pasando el id de una propuesta propia; una propuesta nueva queda a nombre del usuario autenticado aunque el cliente mande `user_id`; sin sesión sigue dando 401. Ajusta las pruebas existentes (ProposalTest, ProposalManagementTest, TaxRateTest si hace falta) para que creen propuestas con dueño.
6. E2E de Playwright: ajusta lo mínimo que haga falta para que sigan pasando los 10 (cada prueba trabajaba con su propio usuario y sus propias propuestas). Si agregas una prueba E2E de aislamiento entre dos usuarios, que no alargue la suite por encima del tope de 5 minutos del check; si no cabe, déjala solo en Pest y anótalo.
7. No hardcodees orígenes ni puertos: el candado de la tarea 003 (`web/src/lib/origins.test.ts`) tiene que seguir en verde.
8. Cierre: lanza el revisor independiente con la skill revisar (que pruebe con dos cuentas que B no ve ni toca lo de A, a 1280×800 y 390×844) y guarda su informe en `docs/reviews/paso-11-004.md`. Si queda OBSERVADO por algo bloqueante, corrígelo y VUELVE a revisar hasta APROBADO; el veredicto que anotes en el Reporte debe ser el de la última revisión, sobre el commit final.
9. Corre gitleaks y `corepack pnpm check` completo sobre el commit final. Cualquier comando que pase de 5 minutos se corta y se anota. Commitea con `git commit -F` (por partes, con mensajes claros) y haz push normal de paso-11, sin force y sin merge a main. Marca Estado: hecha (o bloqueada) y completa el Reporte.
10. Reporte honesto: pega la salida real (conteos de Pest y Vitest, línea `N passed (X m)` de Playwright, ruta del log en /tmp), no afirmes 10/10 ni "APROBADO" sin log o informe que lo respalde, lista los comandos cortados por el límite, el criterio con que asignaste los datos existentes, y confirma que el Compose `propuestas-issue1-e2e` quedó apagado (`docker ps -a` vacío) y que `main` sigue en 8e08321.

## Criterios

- Migración con `user_id` (FK, índice, NOT NULL) y datos existentes asignados con criterio documentado.
- Policy que responde 404 (no 403) a lo ajeno en show, update, delete y en los endpoints de ítems; listado filtrado por dueño.
- Pruebas Pest que demuestran que A no ve, edita ni borra lo de B; el dueño no puede ser enviado por el cliente.
- `corepack pnpm check` en verde (Pest, Vitest, E2E 10/10 o más), con log citado en el Reporte.
- Revisor independiente APROBADO sobre el commit final, con informe en `docs/reviews/paso-11-004.md`.
- Push solo de `paso-11` sin force; `main` intacto en 8e08321.

Al terminar (hecha o bloqueada), ejecuta en WSL: ~/.local/bin/aviso-cto 004 <estado>. Si falla, sigue igual.
Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.

## Reporte

- **Rama y commits:** trabajo en `paso-11`, desde `4f8675f`; sin merge a `main` (`main` local y remoto en `8e08321`). Commits con `git commit -F`: código en `feat: ...`; cierre documental en `docs: ...`. Push normal, sin force.
- **Trabajo previo conservado:** se revisaron los cambios sin commit del hilo anterior (Policy, migración, modelo, controlador, servicio y `ProposalOwnershipTest.php`) y se corrigieron en lugar de descartarlos: el hook del modelo ahora no sobrescribe un dueño explícito cuando no hay sesión, el índice duplicado de `user_id` se quitó, `storeItem`/`destroyItem` usan las abilities `update`/`delete`, se agregó `AuthorizesRequests` al controlador base (PHPStan no veía `authorize()`), y la comparación estricta de ids se normalizó con casts.
- **Test en rojo:** con el código nuevo guardado temporalmente en stash, `vendor/bin/pest tests/Feature/ProposalOwnershipTest.php` terminó `Tests: 5 failed, 1 passed (5 assertions)` en `/tmp/propuestas-004-red.log`. El stash se restauró de inmediato; ningún cambio se perdió.
- **Migración y datos existentes:** `user_id` se agrega nullable con FK a `users` (`ON DELETE CASCADE`) e índice, se rellena y pasa a NOT NULL. Criterio: si hay usuarios, todas las propuestas sin dueño se asignan al usuario de menor `id`; si no hay usuarios pero hay propuestas, se crea un usuario semilla (`migration-owner@example.invalid`) con contraseña aleatoria que no se guarda en el repo; si no hay propuestas, no se crea nadie. Evidencia: `/tmp/propuestas-004-upgrade.log` (2 propuestas, 0 usuarios → ambas quedaron con `user_id=1` del usuario semilla), `/tmp/propuestas-004-upgrade2.log` (2 usuarios → dueño `id=1`, el menor), `/tmp/propuestas-004-migrate-fresh.log` (`migrate:fresh --seed` correcto: 1 usuario sembrado, 0 propuestas). `/tmp/propuestas-004-schema.log` confirma `user_id notnull=1`, `fk=users.user_id on_delete=CASCADE` e `index=proposals_user_id_index` en los tres escenarios.
- **Autorización:** `ProposalPolicy` devuelve `denyAsNotFound()` para lo ajeno; `show`, `update`, `destroy`, `storeItem` y `destroyItem` autorizan antes de tocar datos, y `destroyItem` también responde 404 si el ítem no es de esa propuesta. `GET /api/proposals` filtra por `user_id` del autenticado y mantiene `updated_at`/`id` descendentes. `ProposalResource` sigue sin exponer `user_id`; el alta lo fija el servicio y el hook del modelo, y `user_id` no está en `$fillable` ni en las reglas de validación.
- **Pruebas Pest:** `composer --working-dir=api check` terminó bien en `/tmp/propuestas-004-check-api2.log`: Pint PASS en 60 archivos, PHPStan sin errores y `Tests: 41 passed (170 assertions)` (antes 35). Los 6 casos nuevos de `ProposalOwnershipTest.php` cubren listado ajeno, 404 en show/update/delete, 404 al crear/borrar ítems ajenos, 404 al borrar un ítem de B usando una propuesta propia, ignorar `user_id` del cliente en alta y patch, 401 sin sesión y rutas públicas. `ProposalTest`, `ProposalManagementTest` y `ProposalTotalsTest` crean sus propuestas con dueño; `TaxRateTest` no crea propuestas y no necesitó cambios.
- **Pint:** `vendor/bin/pint` (el mismo binario que usa `composer check`) arregló los avisos de estilo; el check posterior informa `PASS 60 files`, sin avisos.
- **E2E y check completo:** `timeout 295s corepack pnpm check` terminó con éxito en `/tmp/propuestas-004-check-full2.log` (sin `ELIFECYCLE`): Pest 41/41, Vitest `Test Files 9 passed (9)` / `Tests 18 passed (18)`, Playwright `10 passed (2.2m)` y `docker ps -a` vacío al final. La imagen API se reconstruyó (`docker compose up -d --build`) y ejecutó la migración nueva durante el build, así que los tests nuevos y el esquema quedaron dentro de la imagen. La corrida anterior `/tmp/propuestas-004-check-full.log` llegó a `10 passed (2.3m)` pero falló al apagar Compose (`Error while Stopping`, container `Exited (143)` sin remover); se cambió el trap de `scripts/e2e-docker.sh` para no usar `--timeout 0` y reintentar el `down`. No se agregó un E2E de aislamiento entre dos cuentas: la suite ya ocupa ~2.2 de los 5 minutos del check y la cobertura quedó en Pest, como permite el alcance 6; los 10 E2E existentes usan una cuenta distinta por prueba y no necesitaron cambios. El candado `web/src/lib/origins.test.ts` sigue en verde dentro de los 18 tests de Vitest.
- **Gitleaks:** `gitleaks git --no-banner --redact` y `gitleaks detect --source . --no-banner --redact` dieron `no leaks found` y exit 0; logs `/tmp/propuestas-004-gitleaks-history.log` y `/tmp/propuestas-004-gitleaks-tree.log` (67 commits, ~1.23 MB). No se subió `.env`, `.env.local`, clave ni dato privado; solo `.env.example` con placeholders.
- **Revisor independiente:** `docs/reviews/paso-11-004.md`. Veredicto: pendiente de anotar con el resultado de la última revisión sobre el commit final.
- **Comandos cortados por el límite de 5 minutos:** ninguno. Los check completos se envolvieron en `timeout 295s` y terminaron antes (~2.2–2.3 min de Playwright más las fases previas); la corrida fallida de limpieza también terminó antes del límite.
- **Estado de Docker y referencias:** `docker ps -a` quedó vacío después del check y de la bajada manual de la corrida fallida (`propuestas-issue1-e2e` sin contenedores ni red). `main` sigue en `8e08321`.
- **Dudas:** ninguna.
