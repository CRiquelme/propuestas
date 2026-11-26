# 001 · Enlaces del índice del roadmap

Estado: hecha
Rama: main

## Instrucción

Trabaja SOLO en WSL, en /home/carlos/code/propuestas (desde Windows: wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'). Ignora D:\proyectos\propuestas.

1. En docs/roadmap.md, los enlaces del índice a los Pasos 11, 12 y 13 (líneas ~36-38) no coinciden con los títulos reales de esas secciones (~884, 893, 899), que son más largos. Corrige solo esos tres enlaces para que apunten al ancla que genera GitHub para cada título. Comprueba que cada ancla calce con el título (mismo criterio que usan los otros pasos del índice). No cambies nada más del roadmap.
2. Agrega a AGENTS.md esta regla: "Nunca uses git push --force ni --force-with-lease ni reescribas commits ya publicados sin el OK explícito de Carlos. Para mensajes de commit desde PowerShell, escribe el mensaje en un archivo temporal y usa git commit -F <archivo> para evitar problemas de comillas."
3. Corre gitleaks y corepack pnpm check. Escribe el Reporte en este archivo, ponlo en Estado: hecha y commitea todo junto con el mensaje "docs: enlaces del índice y regla de push" (usa git commit -F). Push normal a origin/main, sin force.

Que ningún .env, clave, secreto o dato privado se suba. Si encuentras algo dudoso, no subas y reporta.

## Reporte

Qué hizo:
- Corregí solo los tres enlaces del índice en `docs/roadmap.md` para que apunten al ancla que genera GitHub para cada título:
  - Paso 11 → `#paso-11--seguridad-página-única-proposals-sanctum-y-policy-de-dueño`
  - Paso 12 → `#paso-12--refactor-de-archivos-grandes-editor-y-hooks`
  - Paso 13 → `#paso-13--dirección-visual-y-estilo-gráfico-impeccable`
- Verifiqué los anclas con el mismo criterio de los otros pasos (minúsculas, se quita puntuación `· : / , ( )`, espacios a `-`, acentos preservados).
- Agregué la regla 10 a `AGENTS.md` sobre no usar `--force`/`--force-with-lease` ni reescribir commits publicados sin OK, y usar `git commit -F` desde PowerShell.
- No toqué nada más del roadmap ni código de la app.

Commits:
- `docs: enlaces del índice y regla de push` (este commit; hash final en el chat).

Evidencia:
- gitleaks: `59 commits scanned` / `no leaks found` (exit 0).
- `corepack pnpm check`: exit 0 — PHPStan sin errores, 27 tests API, 16 Vitest, 9 E2E en verde.
- Hash base local/remoto: `66f60e7dcf898d19161e8e88258abb1730a77251` (antes de este commit).
- `git status --short`: solo los archivos de la tarea sin seguimiento antes de commitear.

Veredicto del revisor: no aplica revisión independiente (cambio solo de docs); anclas verificadas a mano contra los títulos.

Dudas: ninguna.

