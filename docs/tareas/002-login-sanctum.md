# 002 · Login y registro con Sanctum

Estado: bloqueada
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

## Reporte

- Bloqueo: Playwright llega al formulario en localhost:3100 y `GET /sanctum/csrf-cookie` responde 204, pero `POST /api/register` queda pendiente; el navegador no recibe respuesta ni completa el registro. Se detuvo el cierre antes de revisar y publicar la implementación.
- Evidencia: `corepack pnpm check` pasó encoding, Pint, PHPStan, Pest (35 tests), ESLint, TypeScript y Vitest; E2E falló (8 pruebas antiguas requieren autenticación). El E2E enfocado de registro también falla por la solicitud pendiente.
- Gitleaks: 14 detecciones genéricas en `api/vendor` y `web/.next`; las rutas están excluidas por `.gitignore` y no se incluirán en el commit. No se mostraron valores por el uso de `--redact`.
- No se ejecutó la revisión visual independiente porque el flujo E2E de autenticación sigue bloqueado.
- No se ejecutó ningún comando durante más de 5 minutos.
- Los cambios de implementación y roadmap permanecen en el árbol de trabajo sin commitear; este cierre commitea solo este archivo de tarea.
