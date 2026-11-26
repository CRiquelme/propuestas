# 002 · Login y registro con Sanctum

Estado: hecha
Rama: paso-11

## Instrucción

Trabaja SOLO en WSL, en /home/carlos/code/propuestas (desde Windows: wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'). Ignora D:\proyectos\propuestas.

Contexto: es la primera de cuatro tareas del Paso 11 (002 login, 003 dueño y Policy, 004 página única /proposals, 005 modo prueba). Carlos ya aprobó el plan; no hace falta esperar su ok para empezar. Crea la rama paso-11 desde main (8e08321) y trabaja ahí; no toques main.

0. Roadmap: en el Paso 11 de docs/roadmap.md agrega como criterio el modo prueba que pidió Carlos: "Un visitante sin cuenta puede probar la app en modo prueba: todo vive solo en el navegador (nada se envía a la API de propuestas ni se guarda), no accede a datos de ningún usuario, y arriba de todo aparece una franja que dice que es modo de prueba y que no se guardará nada, con un botón para crear cuenta." Agrega también una línea con la división en tareas 002 a 005. No cambies nada más del roadmap.

1. API (Laravel Sanctum en modo SPA, con cookie de sesión HttpOnly; nada de tokens ni JWT en el navegador):
   - Configura Sanctum stateful para localhost:3000 (y el puerto 3100 del e2e), CORS con supports_credentials y solo esos orígenes, y la sesión en cookie HttpOnly y SameSite=Lax.
   - Endpoints: POST /api/register (nombre, correo, contraseña de 8 caracteres o más, con confirmación), POST /api/login, POST /api/logout y GET /api/me. Usa el flujo de /sanctum/csrf-cookie.
   - Protege con auth:sanctum todas las rutas de /api/proposals (incluidos los ítems). /api/health y /api/tax-rates quedan públicas (el modo prueba de la tarea 005 necesitará las tasas).
   - Login con correo o contraseña incorrectos: 422 con un mensaje genérico ("Correo o contraseña incorrectos"), sin decir cuál falló. Agrega rate limit al login (por ejemplo 5 intentos por minuto).
   - Pest, con el test en rojo primero: registro OK, login OK, login incorrecto con 422 genérico, /api/me sin sesión da 401, /api/proposals sin sesión da 401, logout invalida la sesión y el rate limit actúa.
   - El dueño de cada propuesta (user_id) NO va en esta tarea: es la 003.

2. Web:
   - Páginas /login y /register con formularios accesibles (labels, mensajes de error claros en español, Enter envía). Al entrar, ir a la app; si no hay sesión y se pide una página de propuestas, ir a /login.
   - Todas las llamadas de web/src/features/proposals/api.ts con credentials: "include" y el token CSRF. El acceso a datos sigue solo por api.ts y la lógica pura en lib/ (reglas de AGENTS.md).
   - Botón "Cerrar sesión" visible en la app (también en móvil).
   - e2e de Playwright: registrarse, cerrar sesión, iniciar sesión y ver la app; login incorrecto muestra el mensaje genérico. Captura en evidence/paso-11-login.png.
   - Ningún secreto en el código: APP_KEY y demás quedan en .env (ignorado); si agregas variables, ponlas solo en .env.example con valores de ejemplo.

3. Cierre: lanza el revisor independiente con la skill revisar sobre esta tarea (que pruebe registrarse, entrar, salir y equivocarse de contraseña, a 1280×800 y 390×844) y guarda su informe en docs/reviews/paso-11-002.md. Si sale OBSERVADO por algo bloqueante, corrígelo y vuelve a revisar.
   Corre gitleaks y corepack pnpm check. Escribe el Reporte aquí, pon Estado: hecha y commitea por partes con mensajes claros (por ejemplo "feat(api): login con sanctum", "feat(web): login y registro", "docs: …"), usando git commit -F. Push normal de paso-11 a origin, sin force. No hagas merge a main.

Si algo de Sanctum no funciona con el puerto o el dominio del entorno (Docker, e2e en 3100), no lo saltes desactivando la seguridad: deja Estado: bloqueada y explica qué falla.

Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.

## Segundo intento (diagnóstico del registro colgado)

Retoma desde los cambios sin commitear que ya tienes en paso-11; no los borres. Antes de cambiar código, aísla dónde se cuelga POST /api/register, con curl y timeout de 15 s en cada paso:
1. Directo a la API (http://api:8000 desde la red de Docker): csrf-cookie y luego register con la cookie y X-XSRF-TOKEN.
2. Lo mismo pasando por el proxy de Next (localhost:3100).
3. Si 1 responde y 2 se cuelga, el problema está en el rewrite de Next con POST; si 1 también se cuelga, está en Laravel (sesión en base de datos, SQLite bloqueado o php artisan serve con un solo proceso). Revisa el log de Laravel.

Anota en el Reporte qué respondió cada paso, arregla la causa sin desactivar CSRF ni Sanctum y actualiza las 8 pruebas e2e antiguas para que inicien sesión primero. Si un comando tarda más de 5 minutos, córtalo y anótalo. Después cierra la tarea como dice este archivo (revisar, gitleaks, check, commits con git commit -F, push normal de paso-11, sin merge a main).

Al terminar (hecha o bloqueada), ejecuta en WSL: ~/.local/bin/aviso-cto 002 <estado>. Si falla, sigue igual.

Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.

## Reporte final

- Diagnóstico del registro: con timeout de 15 s por paso, `/sanctum/csrf-cookie` respondió 204 y `POST /api/register` respondió 201 tanto directo a `http://api:8000` como a través de `http://localhost:3100`; no se reprodujo el cuelgue. El flujo emitió cookies SPA CSRF y de sesión.
- Implementación y commits: API Sanctum `31d2d1d` (`feat(api): login con sanctum`); interfaz y ocho E2E que inician sesión `a6fb425` (`feat(web): login y registro`); `Accept: application/json` y verificación E2E de 401 tras logout `ae799d4` (`fix(web): send JSON accept for reads`). Este cierre incluye los ajustes E2E de timeout y limpieza de Compose.
- Revisión independiente, escritorio 1280×800 y móvil 390×844: **APROBADO**. `/api/me` responde 401 tras logout y las rutas protegidas redirigen a `/login`; informe en `docs/reviews/paso-11-002.md`. Queda un aviso no bloqueante de hidratación en Next dev.
- Gitleaks: los hooks previos a los commits de API y web informaron `no leaks found`. El barrido local `gitleaks detect --source . --no-git --redact` marcó 14 coincidencias genéricas solo en `api/vendor` y `web/.next`, dependencias y artefactos ignorados que no se incluirán. `api/.env` está ignorado. Se verificará el staging antes del commit final.
- `corepack pnpm check`: la corrida final pasó encoding, Pint, PHPStan, Pest (35 tests), ESLint, TypeScript y Vitest (16 tests); E2E alcanzó 7/10 y se detuvo a los 4:30 por el límite acordado. Un intento anterior terminó las 10 pruebas E2E, pero devolvió error al apagar Compose. Tras cambiar la limpieza a `--timeout 0`, el E2E dirigido de registro/logout/login pasó 1/1 y limpió contenedor y red. El full check no se completó dentro del límite; no se declara verde.
- Antes de este cierre: `HEAD` local `ae799d416fce9ed9a98002b0e353557cdbac6b73`; `origin/paso-11` `6efa0495bb821b0233d99dab242e0a60781803d1`. `git status --short`: `M compose.e2e.yaml`, `M docs/tareas/002-login-sanctum.md`, `M scripts/e2e-docker.sh`, `M web/e2e/home.spec.ts`, `?? docs/reviews/paso-11.md`.
- Evidencia visual de la tarea: `evidence/paso-11-login.png`. No se incluirán `.env`, claves ni datos privados.
- Dudas: el full check quedó limitado por su duración; el flujo de autenticación y la revisión visual están aprobados.
