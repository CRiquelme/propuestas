---
name: verificar
description: Levantar Propuestas, recorrerla como usuario y dejar evidencia. Usar antes de decir que una issue está lista.
---

1. \`pnpm check\` desde la raíz. Si algo falla, arregla la causa; no sigas.
2. Levanta todo: \`docker compose up -d --build\`. Carga los orígenes sin abrir secretos: \`set -a; . ./.env.example; set +a\` y espera \`curl "$API_ORIGIN/api/health"\` → \`{"status":"ok"}\`.
3. El recorrido de la app como usuario lo hace la skill `revisar`.
4. El e2e de la issue debe guardar su captura en \`evidence/<issue>.png\`.
5. En el PR: qué cambió, salida de \`pnpm check\` y la captura. Nada de "debería funcionar".
6. Al terminar: \`docker compose down\`.
