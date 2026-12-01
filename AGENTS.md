# AGENTS.md

Propuestas: cotizador por horas (Laravel API + Next.js). Lee CONTEXT.md y, si existe, `AGENTS.local.md` (ignorado).
Código en inglés, textos visibles en español; sin identificadores en español.

## Flujo
1. Explica lo entendido de la issue y espera el ok; una issue = corte vertical chico (API + UI + test), TDD en dominio.
2. "Listo" = `pnpm check` verde (pre-push y CI) + captura en `evidence/<issue>.png` (nunca otra carpeta). Copia el patrón cercano; si está mal, avisa. No silencies errores.
3. Secretos solo en `api/.env` / `web/.env.local` (ignorados); nunca en el repo. Sin push `--force`, `--force-with-lease` ni reescrituras publicadas sin OK de Carlos; nunca `hooksPath=/dev/null`.
4. Refactor/tooling sin cambio visual: check con E2E y, si es barata, comparación de capturas; UI: revisor de esa pantalla (15 min); revisión completa al cierre de cada Paso.
5. Coordinador: tras push validado y local == remoto, limpia worktrees limpios cuyo HEAD sea ancestro y ramas locales ancestras (`git worktree prune`, `git branch -d`): nunca `-D`, `--force`, worktrees vivos ni ramas remotas; si upstream ajeno estorba, `git branch --unset-upstream`.

## Mapa
`CONTEXT.md` glosario; `docs/feature-map.md` UI+E2E; `docs/prd/` PRD/issues; `docs/adr/` decisiones; `docs/design-system.md` UI; `.agents/skills/verificar/` evidencia.
`api/`: Laravel (`app/Domain`, `Http`, `Models`, `Services`, `routes/api.php`, Pest). `web/`: Next (`src/app/`, `src/features/<f>/` con `api/`, `components/<área>/`, `hooks/`, `stores/`, `lib/`, `e2e/`; types en `web/src/types/index.ts`; textos en `web/src/i18n/es.ts`).
Cliente: `web/src/providers/`, `web/src/components/` (FormField, DataTable, ConfirmDialog, StateView); shadcn en `web/src/components/ui/` y `web/src/shared/hooks/use-mobile.ts`: solo `shadcn add` (exento de strictTypeChecked y veto de `useEffect`).

## Front (candados en `pnpm check`)
- Estructura: lógica pura/tests en `lib/`, contratos en `types.ts`, textos en `web/src/i18n/es.ts`, datos en `api/`, hooks conectan, componentes solo pintan; Zustand en `stores/`, React Query para servidor; sin `../` en producción ni barriles; ESLint veta en `features/*/components/**` imports de react-query, `api/`, `stores/` y `lib/last-opened`, además de almacenamiento/cookies; `web/src/structure.test.ts`.
- Sin `fetch`/XHR fuera de `features/*/api/` y `web/src/lib/api-request.ts` (`apiLocal/no-raw-fetch`); lecturas con `useQuery`, escrituras con `useMutation`, claves/caché coherentes; autoguardado con `SerializedSaveQueue` en `useEditorStore`: el borrador vive en el store y una respuesta vieja no lo reemplaza.
- Componentes/hooks ~120 líneas, una responsabilidad; sin lógica de dominio ni duplicar formatos/cálculos/tipos/validaciones; sin `if`/ternarios/`||`/`??` en JSX (usa `StateView` y mapa en `lib/`), `useEffect`, `eslint-disable`; tipos/helpers fuera (solo `Props` local); destructura props/hooks, máx. 3 lecturas `obj.x`, defaults en la desestructuración; `complexity` 5, selectores en `web/eslint/`.
- UI: sin html crudo ni `<button>` crudo ni `className` en `<Button>` (usa variantes/tamaños); tipografía solo `<Text variant as>` (sin eyebrow/subtítulo de relleno); lógica fuera de `className`/`cn()`; tablas con `DataTable`, confirmaciones con `ConfirmDialog`; carga con `*Skeleton` (nunca «Cargando…» ni `animate-pulse`); vacíos/errores sin Card ni borde; sidebar con `Text` de título; tema b5utENHtc8; `web/e2e/encabezados.spec.ts`, tests de `workspace-empty`/`sidebar`, `web/src/shared/format/theme-contrast.test.ts`.
- Textos centralizados sin «Cargando…» (`web/src/i18n/es.test.ts`); orígenes/puertos de `.env` sin hardcodear (`web/src/shared/http/origins.test.ts`); axe sin violaciones salvo color-contrast (`web/e2e/a11y.spec.ts`): alt decorativo desde i18n sin cambiar clases/textos, `aria-label` no duplicado con `FormField`/`id`/`htmlFor`, Radix (`ConfirmDialog`/`Sheet`) con título/descripción y `waitForDialogSettled`.
- Capturas: espera animaciones con `waitForDialogSettled` (`web/e2e/helpers.ts`) y `animations: "disabled"`; `pnpm --dir web run e2e -g "capturas visuales"` → `web/test-results/visual/`; `python3 scripts/compare-captures.py antes despues`; solo `pnpm evidence` actualiza `evidence/`.
- Estilo: Pint (`declare(strict_types=1)`, clases `final`), PHPStan/Larastan max, TS strict (`tsc`), sin `any`/promesas sueltas (typescript-eslint), Prettier 100, gitleaks, pnpm fijado por `packageManager`; Pest/Vitest/Playwright para comportamiento y carreras; Pest con fixture sembrada en cada caso (sin seeder si falta configuración).

## Skills
`writing-for-agents` (docs/prompts), `tdd` (dominio), `verificar` (evidencia), `revisar` (UI), `retro` (cierre de Paso), `agent-browser` (solo local, sin credenciales, 15 min), `web-design-guidelines`, `laravel-best-practices`, `testing-best-practices`, `vercel-composition-patterns` y `vercel-react-best-practices` (bajo demanda), `infer-conventions` (solo si se pide).
Los candados (ESLint, tests, `pnpm check`) mandan sobre cualquier skill externa.
