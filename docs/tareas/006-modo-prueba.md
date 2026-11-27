# 006 · Modo prueba sin cuenta

Estado: hecha
Rama: paso-11

## Instrucción

Trabaja SOLO en WSL: ejecuta cada comando con wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'. Ignora la carpeta D:\proyectos\propuestas (es una copia antigua): no la leas, no la modifiques ni commitees nada en ella.

Trabaja de corrido sin terminar el turno hasta cerrar; aviso-cto solo con hecha o bloqueada.

## Objetivo

Que un visitante sin cuenta pueda probar la app en modo prueba, como dice el Paso 11 de `docs/roadmap.md` (allí aparece como 005; no renumeres el roadmap). Todo vive solo en el navegador: nada se envía a la API de propuestas ni se guarda, no se accede a datos de ningún usuario, y arriba de todo hay una franja que dice que es modo de prueba y que no se guardará nada, con un botón para crear cuenta. Parte de `15f62b4` en `paso-11`. No toques `main`.

## Alcance

1. Entrada: en `/login` (y si cabe natural, en `/register`) un botón o enlace "Probar sin cuenta" que lleva a la ruta del modo prueba (por ejemplo `/prueba`). Esa ruta no exige sesión.
2. Modo prueba: reusa el mismo workspace y editor de `/proposals` (listado, crear, editar ítems, totales), pero con una fuente de datos en memoria del navegador detrás de una interfaz común con la fuente real. No dupliques el editor. No escribas en `localStorage` ni cookies de datos de propuestas: al recargar o salir se pierde todo, tal como dice la franja.
3. Cero red de propuestas: en modo prueba no se hace ninguna petición a `/api/proposals*`, `/api/items*` ni `/api/me`. No se muestra ni se cachea nada de un usuario real; si hay una sesión abierta en el mismo navegador, el modo prueba igual no la usa (usa otra clave de caché de React Query o un QueryClient aparte).
4. Franja: fija arriba de todo, visible a 1280×800 y 390×844 sin tapar el contenido ni la barra móvil, texto en español del tipo "Modo prueba: nada de lo que hagas se guardará." y botón "Crear cuenta" que lleva a `/register`. Contraste ≥ 4,5:1.
5. Seguridad del back: no relajes nada. La Policy 404 de la 004, Sanctum de la 002 y el candado de orígenes (`web/src/lib/origins.test.ts`) siguen igual y en verde. No hardcodees puertos ni orígenes. No toques `api` salvo que sea imprescindible, y si lo tocas, explícalo en el Reporte.
6. Arreglo chico que dejó la 005: `/proposals/0` y `/proposals/abc` hoy reabren el recuerdo; que muestren el listado, como un id ajeno. Con test.
7. Tests: Vitest para la fuente en memoria (crear, editar, borrar, totales). E2E de Playwright: entrar a modo prueba desde `/login`, ver la franja, crear una propuesta con un ítem, comprobar que no hubo ninguna petición a `/api/proposals*`, `/api/items*` ni `/api/me` (cuenta las peticiones y exige cero), recargar y ver que no quedó nada, y que "Crear cuenta" lleva a `/register`. Mantén la suite dentro de 5 minutos; si no cabe todo, prioriza el conteo de peticiones y anótalo.
8. Cierre: lanza el revisor independiente con la skill revisar (recorrido a 1280×800 y 390×844: modo prueba completo, franja, nada en red, recarga vacía, y que `/proposals` con sesión sigue igual). Guarda el informe en `docs/reviews/paso-11-006.md`. Si queda OBSERVADO por algo bloqueante, corrígelo y vuelve a revisar hasta APROBADO. El veredicto tiene que ser el de la última revisión, sobre el hash final de código; si después solo agregas docs, dilo.
9. Push y el hook de pre-push: el hook corre gitleaks y `corepack pnpm check` completo (más de 3 minutos). Primero corre tú `timeout 295s corepack pnpm check` con log en `/tmp/propuestas-006-*.log`. Después `timeout 295s git push origin paso-11` en un comando largo (no con una herramienta que corte a 180 s). Nunca `--no-verify`, nunca force, sin merge a `main`. Si un timeout mata el push a mitad del hook, baja el Compose residual (`propuestas-issue1-e2e`), reintenta con la espera larga y anótalo. Commits con `git commit -F`, por partes y con mensajes claros.
10. Reporte honesto: pega la salida real (conteos de Pest y Vitest, línea `N passed (X m)` de Playwright, rutas de los logs en `/tmp`), no afirmes verde ni APROBADO sin log o informe que lo respalde, lista los comandos cortados, confirma que `docker ps -a` quedó vacío y que `main` sigue en `8e08321`. Marca Estado: hecha (o bloqueada).

## Criterios

- Desde `/login` se entra a modo prueba sin cuenta; la franja con "Crear cuenta" se ve a 1280×800 y 390×844.
- En modo prueba se puede crear y editar una propuesta con ítems y totales, y E2E comprueba cero peticiones a la API de propuestas e ítems y a `/api/me`.
- Al recargar no queda nada; no se escriben datos de propuestas en el navegador.
- `/proposals` con sesión, el login, la Policy 404 y el candado de orígenes siguen igual y en verde.
- `/proposals/0` y `/proposals/abc` muestran el listado.
- `corepack pnpm check` verde con log citado; revisor APROBADO en `docs/reviews/paso-11-006.md`.
- Push solo de `paso-11` sin force ni `--no-verify`; `main` intacto en `8e08321`.

Al terminar (hecha o bloqueada), ejecuta en WSL: ~/.local/bin/aviso-cto 006 <estado>. Si falla, sigue igual.
Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.

## Reporte

## Reporte

- Estado: **hecha**. Código final revisado y pusheado en `cc01d27` (`cc01d271ec2a158dd1153fc7d284fcf65ba61d172`).
- Commits de código, por partes:
  - `f4012c3` `feat(web): modo prueba sin cuenta`: fuente común, fuente en memoria, franja, `/prueba`, separación de caché, E2E y arreglo de ids inválidos.
  - `9f982c1` `fix(web): ignora ítems incompletos en el modo prueba`: validación compartida en la fuente en memoria y test de regresión.
  - `cc01d27` `fix(web): valida ítems incompletos en el panel de totales`: el panel usa la misma regla que tabla, API y fuente; cobertura unitaria y E2E.
  - Los archivos de docs de esta tarea (`docs/tareas/006-modo-prueba.md` y `docs/reviews/paso-11-006.md`) se commitean y pushean aparte; no cambian el hash de código revisado.
- `corepack pnpm check` completo ejecutado por mí con log en `/tmp/propuestas-006-check-final.log` (`timeout 500s`, no `295s`): `Codificación UTF-8 y LF válida: 233 archivos revisados.`; gitleaks `no leaks found`; Pest `Tests: 41 passed (170 assertions)`; Vitest `Test Files 12 passed (12)` y `Tests 30 passed (30)`; Playwright `Running 19 tests using 2 workers` y `19 passed (2.9m)`.
- Otros logs: `/tmp/propuestas-006-check.log` (check previo), `/tmp/propuestas-006-e2e-final2.log` (`18 passed (3.0m)`), `/tmp/propuestas-006-e2e-horas.log` (regresión de horas negativas, `1 passed`), `/tmp/propuestas-006-push1.log` (intento cortado), `/tmp/propuestas-006-push-final.log` (`15f62b4..9f982c1  paso-11 -> paso-11`) y `/tmp/propuestas-006-push-final2.log` (`9f982c1..cc01d27  paso-11 -> paso-11`, hook con `19 passed (3.1m)`).
- Comandos cortados: el primer `timeout 295s git push origin paso-11` se cortó durante el hook de pre-push; se bajó el Compose residual `propuestas-issue1-e2e` y se reintentó con `timeout 580s` (éxito). También se usó `timeout 500s` para el check propio porque el hook completo supera 3 minutos. No se usó `--no-verify` ni force.
- Revisión independiente: veredicto **APROBADO** sobre `cc01d27` en `docs/reviews/paso-11-006.md`; 43 comprobaciones correctas, 0 fallos y 0 errores de consola a 1280×800 y 390×844, con 30 capturas en `web/test-results/review-*.png` (temporales, no commiteadas). Las revisiones anteriores sobre `f4012c3` y `9f982c1` fueron `OBSERVADO`; ambos hallazgos se corrigieron y se volvió a revisar hasta APROBADO sobre el hash final de código.
- Push: solo `paso-11`, sin force ni `--no-verify`; `git ls-remote origin refs/heads/paso-11` = `cc01d27ec2a158dd1153fc7d284fcf65ba61d172` antes de este commit de docs; `refs/heads/main` = `8e083212de05e3e7e36d42a52a5478934fd319f6`, intacto.
- Seguridad: no se leyó ni commiteó `.env`, clave, secreto ni dato privado; gitleaks corrió en pre-commit y pre-push sin hallazgos. El diff de código tocó solo `web/`, sin cambios en `api/`.
- Limpieza: `docker ps -a` quedó vacío tras `docker compose down`, verificado por el revisor y tras los hooks de push.
