---
name: verificar
description: Levantar Propuestas, recorrerla como usuario y dejar evidencia. Usar antes de decir que una issue está lista.
---

1. \`pnpm check\` desde la raíz. Si algo falla, arregla la causa; no sigas.
2. Levanta todo: \`docker compose up -d --build\`. Espera \`curl localhost:8000/api/health\` → \`{"status":"ok"}\`.
3. Abre http://localhost:3000 y recorre el criterio de la issue como usuario.
4. El e2e de la issue debe guardar su captura en \`evidence/<issue>.png\`.
5. En el PR: qué cambió, salida de \`pnpm check\` y la captura. Nada de "debería funcionar".
6. Al terminar: \`docker compose down\`.
