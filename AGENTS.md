# AGENTS.md

Propuestas: cotizador por horas (Laravel API + Next.js). Antes de nombrar algo, lee CONTEXT.md.

## Cómo trabajamos
1. Antes de programar, explica en tus palabras qué entendiste de la issue y espera el ok.
2. Una issue = un corte vertical chico (API + UI + test). Lógica de dominio: test primero.
3. "Listo" solo con evidencia: \`pnpm check\` en verde y la captura en \`evidence/<issue>.png\` (siempre \`evidence/\`, nunca otra carpeta).
4. Copia el patrón más cercano. Si el patrón está mal, avisa; no lo copies.
5. No silencies errores: arregla la causa o pregunta.
6. Nunca escribas secretos en el repo. Van en \`api/.env\` o \`web/.env.local\` (ignorados).

## Mapa
- CONTEXT.md: glosario del dominio
- docs/prd/: PRD corto e issues
- docs/adr/: decisiones y su porqué
- api/: Laravel (app/, routes/api.php, tests/ con Pest)
- web/: Next.js (src/features/<feature>/ con lógica, test y UI; e2e/ con Playwright)
- web/src/components/ui/: componentes shadcn generados con \`pnpm dlx shadcn@4.23.0 add\`; no se editan a mano
- .agents/skills/verificar/: cómo levantar, recorrer y dejar evidencia

## Código del frontend
- Una responsabilidad por archivo: lógica en hooks y vistas en componentes.
- Acceso a datos solo por api.ts, nunca fetch suelto en componentes.
- Utilidades puras en `web/src/lib/` con tests.
- Nombres en inglés en el código y textos visibles en español.
- No editar `web/src/components/ui/` (shadcn) a mano.
- Evitar duplicar formatos, cálculos, tipos del API y validaciones; extraerlos cuando se repitan.

## Reglas y quién las impone
| Regla | Lo impone |
|---|---|
| Estilo PHP, \`declare(strict_types=1)\`, clases \`final\` | Pint (\`api/pint.json\`) |
| Tipos PHP estrictos | PHPStan + Larastan nivel max (\`api/phpstan.neon\`) |
| Tipos TS estrictos | \`tsc\` con strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes |
| Sin \`any\`, sin promesas sueltas | typescript-eslint \`strictTypeChecked\` |
| Sin \`useEffect\` | ESLint \`no-restricted-imports\` / \`no-restricted-properties\` |
| shadcn en \`src/components/ui/\` queda fuera de \`strictTypeChecked\` y del veto a \`useEffect\`; el resto del código no | override en \`web/eslint.config.mjs\` (\`ignores: src/components/ui/**\`) + revisión del PR: esa carpeta solo cambia con \`shadcn add\` |
| Sin \`eslint-disable\` | ESLint \`noInlineConfig\` + \`--max-warnings=0\` |
| Comportamiento | Pest (api) + Vitest (web) + Playwright e2e con captura |
| Tests con datos sembrados preparan su fixture en el caso; los casos de configuración ausente siguen sin seeder | Pest + TaxRateSeeder explícito en los Feature tests |
| E2E rutinario escribe capturas en \`web/test-results/\`; solo \`pnpm evidence\` actualiza \`evidence/\` | Playwright, \`scripts/evidence.sh\` y .gitignore |
| La versión activa de pnpm debe coincidir con \`packageManager\` del repo | \`scripts/check-pnpm-version.mjs\` al inicio de check; Corepack en scripts y pre-push |
| Los guardados concurrentes se serializan y se prueban rechazo y mutación pendiente | \`SerializedSaveQueue\` + Vitest en \`proposal-save-queue.test.ts\` y \`proposal-item-mutations.test.ts\` |
| Sin secretos | gitleaks en pre-commit, pre-push y CI |
| Todo verde antes del PR | \`corepack pnpm check\` en pre-push; \`pnpm check\` en CI |
