# AGENTS.md

Propuestas: cotizador por horas (Laravel API + Next.js). Antes de nombrar algo, lee CONTEXT.md.
Si existe `AGENTS.local.md` (ignorado por git), léelo: trae reglas del entorno local.

## Cómo trabajamos
1. Antes de programar, explica en tus palabras qué entendiste de la issue y espera el ok.
2. Una issue = un corte vertical chico (API + UI + test). Lógica de dominio: test primero.
3. "Listo" solo con evidencia: `pnpm check` en verde y la captura en `evidence/<issue>.png` (siempre `evidence/`, nunca otra carpeta).
4. Copia el patrón más cercano. Si el patrón está mal, avisa; no lo copies.
5. No silencies errores: arregla la causa o pregunta.
6. Nunca escribas secretos en el repo. Van en `api/.env` o `web/.env.local` (ignorados).
7. Un refactor o tooling sin cambio visual no lleva revisor: basta `pnpm check` con E2E y, si es barata, una comparación de capturas. Un cambio de UI lleva un revisor solo sobre esa pantalla, con tope de 15 minutos. La revisión completa de la app queda para el cierre de cada Paso.
8. Nunca uses git push --force ni --force-with-lease ni reescribas commits ya publicados sin el OK explícito de Carlos.
9. Todo coordinador, al cerrar con push validado y local == remoto, limpia worktrees limpios cuyo HEAD sea ancestro de origin/main o de la rama del paso, y ejecuta `git worktree prune`; borra con `git branch -d` (nunca `-D` ni `--force`) las ramas locales cuyo último commit sea ancestro de origin/main o de la rama del paso, salvo main, la rama actual, las de worktree vivo y las que tengan homónima en origin y aún no estén integradas en origin/main (ramas de revisión pendientes); si `-d` se niega porque el upstream es otra rama, hace `git branch --unset-upstream <rama>` y repite `-d`; nunca borra ramas remotas.

## Mapa
- CONTEXT.md: glosario del dominio
- docs/prd/: PRD corto e issues
- docs/adr/: decisiones y su porqué
- api/: Laravel (`app/Domain`, `Http`, `Models`, `Services`, `routes/api.php`, `tests/` con Pest)
- web/: Next.js (`src/app/` con rutas, `src/features/<feature>/` con `api/`, `types.ts`, `components/<área>/`, `hooks/`, `stores/` y `lib/`; `e2e/` con Playwright)
- web/src/providers/: proveedores de cliente, incluido el QueryClient
- Los tests de lógica pura viven junto a sus módulos en `features/<feature>/lib/`
- web/src/components/: compuestos propios con tests (`FormField`, `DataTable`, `ConfirmDialog`, `StateView`)
- web/src/features/*/lib/copy/ y web/src/lib/copy.ts: copy por área; lo repetido entre archivos va en `commonCopy`
- docs/design-system.md: catálogo y reglas de UI; léelo antes de tocar UI
- web/src/components/ui/: componentes shadcn generados con `pnpm dlx shadcn@4.23.0 add`; no se editan a mano
- .agents/skills/verificar/: cómo levantar, recorrer y dejar evidencia

## Estructura del front
- `web/src/features/<feature>/`: `components/<área>/` solo pinta; `hooks/` conecta datos y acciones; `stores/` se crea cuando la feature lo use; `lib/` guarda lógica pura con tests; `api/` contiene llamadas HTTP y data sources; los contratos van en `types.ts`; los textos viven en `lib/copy/` y lo compartido en `web/src/lib/copy.ts`.
- El estado del cliente vive en `stores/` con Zustand; los datos del servidor siguen en React Query; los componentes leen todo vía hooks.
- `web/src/components/ui/**` y `web/src/hooks/use-mobile.ts` son de shadcn: no se editan a mano.
- `web/src/structure.test.ts` falla si un archivo de feature queda fuera de esas carpetas o si un `*.tsx` no está en `components/` (salvo tests).
- ESLint prohíbe en `web/src/features/*/components/**` importar react-query, `api/`, `stores/` o `lib/last-opened`, y usar almacenamiento o cookies; límite de 120 líneas útiles. Ambos candados corren en `pnpm check`.
- La regla `apiLocal/no-raw-fetch` limita `fetch` y `XMLHttpRequest` a `features/*/api/` y `src/lib/api-request.ts` (tests en `web/eslint/api-rules.test.mjs`).

## Código del frontend
- Un componente o hook propio apunta a quedarse cerca de 120 líneas. Si las supera o mezcla layout con orquestación de mutaciones o navegación, se parte: acciones en un hook, diálogos en un componente chico, el contenedor solo compone. La lógica pura sigue en `lib/` con tests. No se parte un archivo solo para bajar líneas. No se edita `web/src/components/ui/`.
- Acceso a datos solo por `api/` (`features/<f>/api/` y `web/src/lib/api-request.ts`), nunca `fetch` suelto en componentes.
- Lecturas remotas con `useQuery` y escrituras con `useMutation`, con claves estables y actualizaciones de caché tras respuestas confirmadas.
- Contratos del API de la feature en `types.ts`; evita duplicar formatos, cálculos, tipos y validaciones.
- El autoguardado mantiene `SerializedSaveQueue` y la revisión en `useEditorStore`. El borrador vive en el store; una respuesta vieja no lo reemplaza.
- Sin lógica de dominio en la UI ni identificadores en español: revisión del PR (no automatizable).
- Nombres en inglés en el código y textos visibles en español.
- Sin `useEffect` ni `eslint-disable`.
- Títulos sin eyebrow ni subtítulo de relleno: solo el título en los encabezados de página; lo impone el selector ESLint de `Text variant="eyebrow"` y el e2e `encabezados.spec.ts`.
- Estados vacíos y de error sin Card ni borde: se renderizan directo en el área de contenido; lo impone `web/src/features/proposals/components/workspace/workspace-empty.test.ts`.
- Jerarquía del sidebar: el título usa variante de `Text` con fuente de títulos, por encima de los ítems de cuerpo; lo impone `web/src/features/proposals/components/sidebar/sidebar.test.ts`.
- Capturas E2E: esperar a que termine la animación del diálogo con `waitForDialogSettled` (`web/e2e/helpers.ts`) y capturar con `animations: "disabled"`.
- Evidencia visual: `pnpm --dir web run e2e -g "capturas visuales"` guarda las capturas en `web/test-results/visual/`; `python3 scripts/compare-captures.py antes despues` las compara.
- Tema: preset shadcn b5utENHtc8 (ver docs/design-system.md → Tema y tokens).

## Reglas y quién las impone
| Regla | Lo impone |
|---|---|
| Estilo PHP, `declare(strict_types=1)`, clases `final` | Pint (`api/pint.json`) |
| Tipos PHP estrictos | PHPStan + Larastan nivel max (`api/phpstan.neon`) |
| Tipos TS estrictos | `tsc` con strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes |
| Sin `any`, sin promesas sueltas | typescript-eslint `strictTypeChecked` |
| Sin `useEffect` | ESLint `no-restricted-imports` / `no-restricted-properties` |
| shadcn en `src/components/ui/` queda fuera de `strictTypeChecked` y del veto a `useEffect`; el resto del código no | override en `web/eslint.config.mjs` (`ignores: src/components/ui/**`) + revisión del PR: esa carpeta solo cambia con `shadcn add` |
| Sin `eslint-disable` | ESLint `noInlineConfig` + `--max-warnings=0` |
| Sin `<button>` crudo ni `className` en `<Button>`: usa variantes y tamaños | ESLint de 012a/013a |
| 1. Destructuración de hooks y props; máx. 3 lecturas `obj.x` por scope | `react/destructuring-assignment` + selector de hooks + `local/no-repeated-member-access` (tests: `web/eslint/design-rules.test.mjs`) |
| Defaults en props: nada de `*Defaults` ni `?? defaults.x`; usa defaults en la desestructuración | Selectores `no-restricted-syntax` en `web/eslint/design-rules.mjs` + tests en `web/eslint/design-rules.test.mjs` |
| 2. Nada de html crudo si hay shadcn (`select`, `option`, `label`, `input`, `textarea`, `button`) | Selector de esos elementos en `design-rules.mjs` (tests: `design-rules.test.mjs`) |
| 3. Sin ternarios que pinten JSX ni anidados | Selector de ternario JSX + `no-nested-ternary` (tests: `design-rules.test.mjs`) |
| 4. Sin lógica en `className` ni dentro de `cn()` | Selectores de lógica en `className` y en `cn()` (tests: `design-rules.test.mjs`) |
| 5. Componentes de features solo pintan | `complexity` 5 en `src/features/*/components/**` (tests: `design-rules.test.mjs`) |
| 6. Tipografía solo con `<Text variant as>` | Selector de `className` en `p/h*/span/dt/dd` (tests: `design-rules.test.mjs`) |
| 7. Tipos y helpers fuera del componente; solo `Props` local no exportada | `typesHelpersSyntax` + `web/eslint/feature-rules.test.mjs` |
| 8. Textos en copy por área; duplicado entre archivos va a `src/lib/copy.ts` | `copySyntax` + `web/src/lib/copy.test.ts` |
| 9. Componentes solo pintan: sin if/ternarios/`||`/`??`; vía `StateView` y mapa en `lib/` | `viewStateSyntax` + `web/eslint/feature-rules.test.mjs` |
| 10. Carga con `*Skeleton`; nunca «Cargando…» ni `animate-pulse` a mano | `skeletonSyntax` + `web/eslint/feature-rules.test.mjs` |
| 11. `components/<área>/`, alias `@/`, sin `../` en producción ni barriles | `structure.test.ts` + `noParentImportsPattern` |
| Formato Prettier (printWidth 100) | `pnpm format:check` dentro de `check` (012a) |
| Tablas solo con `DataTable`, confirmaciones solo con `ConfirmDialog` | Veto de imports en `web/eslint.config.mjs` (`@/components/ui/table`, `@/components/ui/alert-dialog`) + tests en `web/eslint/design-rules.test.mjs` |
| `fetch` y `XMLHttpRequest` solo en `features/*/api/` y `src/lib/api-request.ts` | `apiLocal/no-raw-fetch` (`web/eslint/api-rules.mjs`) + `web/eslint/api-rules.test.mjs` |
| Sin lógica de dominio ni nombres en español en el código | Revisión del PR (no automatizable) |
| Nada del entorno local de un desarrollador en archivos versionados; índice sin notas locales, enlaces y rutas citadas válidos | `web/src/repo-hygiene.test.ts` |
| Lecturas con `useQuery`, escrituras con `useMutation`, claves estables y caché coherente | Hooks de la feature + Vitest en `features/proposals/hooks/use-queries.test.ts` y `features/proposals/lib/proposal-cache.test.ts` |
| Comportamiento y carreras | Pest (api) + Vitest (web), `SerializedSaveQueue` en `features/proposals/lib/save-queue.test.ts`, mutaciones de ítems en `features/proposals/lib/item-mutations.test.ts` y Playwright |
| Tests con datos sembrados preparan su fixture en el caso; los casos de configuración ausente siguen sin seeder | Pest + TaxRateSeeder explícito en los Feature tests |
| E2E rutinario escribe capturas en `web/test-results/`; solo `pnpm evidence` actualiza `evidence/` | Playwright, `scripts/evidence.sh` y .gitignore |
| La versión activa de pnpm debe coincidir con `packageManager` del repo | `scripts/check-pnpm-version.mjs` al inicio de check; Corepack en scripts y pre-push |
| Sin secretos | gitleaks en pre-commit, pre-push y CI |
| Todo verde antes del PR | `corepack pnpm check` en pre-push; `pnpm check` en CI |
| Componentes y hooks mantienen una responsabilidad acotada, con lógica pura en `lib/` y sin tocar shadcn a mano | Revisión del PR y skill `revisar` |
| Orígenes y puertos leídos de `.env`; ningún origen local hardcodeado en código o configuración | `web/src/lib/origins.test.ts` (`corepack pnpm --dir web test`) |
| Los pares de tokens del tema deben tener contraste ≥ 4,5:1 (candado `theme-contrast`) | `web/src/lib/theme-contrast.test.ts` |
| Accesibilidad: `a11y.spec.ts` (axe) falla con cualquier violación wcag2a/aa y 2.1 salvo color-contrast (diferido al tema) | `web/e2e/a11y.spec.ts` dentro de `pnpm e2e` |

Cómo corregir accesibilidad:

- Si axe reporta `image-alt`/`button-name`, agrega `alt` decorativo (`alt=""`) o `aria-label` desde el copy de la feature; no cambies clases ni textos visibles.
- Para `label`/`form-field-multiple-labels`, une `FormField` con `id`/`htmlFor` del control y evita `aria-label` duplicado.
- Para `aria-dialog-name` o foco fuera, usa Radix (`ConfirmDialog`/`Sheet`) con título y descripción, y espera `waitForDialogSettled` antes de auditar.

## Skills

| Skill | Cuándo usarla |
| --- | --- |
| `agent-browser` | Revisor de navegador local sobre las pantallas que cambian (tope 15 min); nunca en CI ni con credenciales reales. |
| `web-design-guidelines` | Al revisar una pantalla nueva o cambiada (accesibilidad/UX); no sustituye el design system. |
| `tdd` | Al agregar lógica de dominio (`lib/`, `api/app/Domain`): escribe primero el test que falla. |
| `retro` | Al cerrar cada Paso: lo corregido dos veces se convierte en check. |
| `writing-for-agents` | Al escribir o editar `AGENTS.md`, skills o prompts de tareas. |
| `vercel-composition-patterns` | Bajo demanda, al refactorizar la API de un componente (props booleanas, componentes compuestos, estado). |
| `vercel-react-best-practices` | Bajo demanda, al optimizar rendimiento React; este proyecto usa React Query, no SWR, y prohíbe `useEffect`. |
| `infer-conventions` | Solo si se pide explícitamente: detecta y documenta convenciones reales de Laravel en `api/`. |
| `laravel-best-practices` | Al escribir o revisar código Laravel en `api/`. |
| `testing-best-practices` | Al elegir, nombrar o revisar tests Pest en `api/`. |

AGENTS.md y los candados (ESLint, tests) mandan sobre cualquier skill externa.
