# AGENTS.md

Propuestas: cotizador por horas (Laravel API + Next.js). Antes de nombrar algo, lee CONTEXT.md.

## Cómo trabajamos
1. Antes de programar, explica en tus palabras qué entendiste de la issue y espera el ok.
2. Una issue = un corte vertical chico (API + UI + test). Lógica de dominio: test primero.
3. "Listo" solo con evidencia: `pnpm check` en verde y la captura en `evidence/<issue>.png` (siempre `evidence/`, nunca otra carpeta).
4. Copia el patrón más cercano. Si el patrón está mal, avisa; no lo copies.
5. No silencies errores: arregla la causa o pregunta.
6. Nunca escribas secretos en el repo. Van en `api/.env` o `web/.env.local` (ignorados).
7. Un refactor o tooling sin cambio visual no lleva revisor: basta `pnpm check` con E2E y, si es barata, una comparación de capturas. Un cambio de UI lleva un revisor solo sobre esa pantalla, con tope de 15 minutos. La revisión completa de la app queda para el cierre de cada Paso.
8. El repo vive en WSL en /home/carlos/code/propuestas. Si trabajas desde Windows, ejecuta cada comando con `wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'`. La carpeta D:\proyectos\propuestas es una copia antigua: no se usa.
9. Cuando Carlos diga "sigue la bandeja", toma la tarea con Estado: pendiente de número más bajo en docs/tareas/, cámbiala a en curso y sigue su Instrucción. Al terminar, escribe el Reporte y ponla en hecha o bloqueada: los archivos de docs/tareas/ son locales e ignorados por git, se actualizan pero no se commitean. En el chat responde solo con una línea: número de tarea, estado y hash final. Si no hay pendientes, dilo y no hagas nada.
10. Nunca uses git push --force ni --force-with-lease ni reescribas commits ya publicados sin el OK explícito de Carlos. Para mensajes de commit desde PowerShell, escribe el mensaje en un archivo temporal y usa git commit -F <archivo> para evitar problemas de comillas.
11. Todo coordinador, al cerrar con push validado y local == remoto, limpia worktrees limpios cuyo HEAD sea ancestro de origin/main o de la rama del paso, y borra con `git branch -d` (nunca `-D` ni `--force`) las ramas locales cuyo último commit sea ancestro de origin/main o de la rama del paso, salvo main, la rama actual, las de worktree vivo y las que tengan homónima en origin; si `-d` se niega porque el upstream es otra rama, hace `git branch --unset-upstream <rama>` y repite `-d`; nunca borra ramas remotas.

## Mapa
- CONTEXT.md: glosario del dominio
- docs/prd/: PRD corto e issues
- docs/adr/: decisiones y su porqué
- api/: Laravel (`app/Domain`, `Http`, `Models`, `Services`, `routes/api.php`, `tests/` con Pest)
- web/: Next.js (`src/app/` con rutas, `src/features/<feature>/` con `api.ts`, `types.ts`, `components/<área>/`, `hooks/` y `lib/`; `e2e/` con Playwright)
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

## Código del frontend
- Un componente o hook propio apunta a quedarse cerca de 120 líneas. Si las supera o mezcla layout con orquestación de mutaciones o navegación, se parte: acciones en un hook, diálogos en un componente chico, el contenedor solo compone. La lógica pura sigue en `lib/` con tests. No se parte un archivo solo para bajar líneas. No se edita `web/src/components/ui/`.
- Acceso a datos solo por `api.ts`, nunca fetch suelto en componentes.
- Lecturas remotas con `useQuery` y escrituras con `useMutation`, con claves estables y actualizaciones de caché tras respuestas confirmadas.
- Contratos del API de la feature en `types.ts`; evita duplicar formatos, cálculos, tipos y validaciones.
- El autoguardado mantiene `SerializedSaveQueue` y la revisión en `useEditorStore`. El borrador vive en el store; una respuesta vieja no lo reemplaza.
- Nombres en inglés en el código y textos visibles en español.
- Sin `useEffect` ni `eslint-disable`.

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
| Tablas solo con `DataTable`, confirmaciones solo con `ConfirmDialog` | ESLint de imports que suma la coordinadora |
| Lecturas con `useQuery`, escrituras con `useMutation`, claves estables y caché coherente | Hooks de la feature + Vitest en `hooks/use-queries.test.ts` y `lib/proposal-cache.test.ts` |
| Comportamiento y carreras | Pest (api) + Vitest (web), `SerializedSaveQueue` en `lib/save-queue.test.ts`, mutaciones de ítems en `lib/item-mutations.test.ts` y Playwright |
| Tests con datos sembrados preparan su fixture en el caso; los casos de configuración ausente siguen sin seeder | Pest + TaxRateSeeder explícito en los Feature tests |
| E2E rutinario escribe capturas en `web/test-results/`; solo `pnpm evidence` actualiza `evidence/` | Playwright, `scripts/evidence.sh` y .gitignore |
| La versión activa de pnpm debe coincidir con `packageManager` del repo | `scripts/check-pnpm-version.mjs` al inicio de check; Corepack en scripts y pre-push |
| Sin secretos | gitleaks en pre-commit, pre-push y CI |
| Todo verde antes del PR | `corepack pnpm check` en pre-push; `pnpm check` en CI |
| Componentes y hooks mantienen una responsabilidad acotada, con lógica pura en `lib/` y sin tocar shadcn a mano | Revisión del PR y skill `revisar` |
| Orígenes y puertos leídos de `.env`; ningún origen local hardcodeado en código o configuración | `web/src/lib/origins.test.ts` (`corepack pnpm --dir web test`) |
