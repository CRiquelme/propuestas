# AGENTS.md

Propuestas: cotizador por horas (Laravel API + Next.js). Antes de nombrar algo, lee CONTEXT.md.

## Cómo trabajamos
1. Antes de programar, explica en tus palabras qué entendiste de la issue y espera el ok.
2. Una issue = un corte vertical chico (API + UI + test). Lógica de dominio: test primero.
3. "Listo" solo con evidencia: `pnpm check` en verde y la captura en `evidence/<issue>.png` (siempre `evidence/`, nunca otra carpeta).
4. Copia el patrón más cercano. Si el patrón está mal, avisa; no lo copies.
5. No silencies errores: arregla la causa o pregunta.
6. Nunca escribas secretos en el repo. Van en `api/.env` o `web/.env.local` (ignorados).
7. Al terminar una tarea, antes de reportar, lanza un revisor independiente con la skill revisar, pasándole la instrucción original. Si el veredicto es OBSERVADO por algo bloqueante, corrígelo y vuelve a revisar. Adjunta el reporte de docs/reviews/ al reportar.
8. El repo vive en WSL en /home/carlos/code/propuestas. Si trabajas desde Windows, ejecuta cada comando con `wsl.exe -d Ubuntu-20.04 -- bash -lc 'cd /home/carlos/code/propuestas && …'`. La carpeta D:\proyectos\propuestas es una copia antigua: no se usa.
9. Cuando Carlos diga "sigue la bandeja", toma la tarea con Estado: pendiente de número más bajo en docs/tareas/, cámbiala a en curso y sigue su Instrucción. Al terminar, escribe el Reporte y ponla en hecha o bloqueada: los archivos de docs/tareas/ son locales e ignorados por git, se actualizan pero no se commitean. En el chat responde solo con una línea: número de tarea, estado y hash final. Si no hay pendientes, dilo y no hagas nada.
10. Nunca uses git push --force ni --force-with-lease ni reescribas commits ya publicados sin el OK explícito de Carlos. Para mensajes de commit desde PowerShell, escribe el mensaje en un archivo temporal y usa git commit -F <archivo> para evitar problemas de comillas.

## Mapa
- CONTEXT.md: glosario del dominio
- docs/prd/: PRD corto e issues
- docs/adr/: decisiones y su porqué
- api/: Laravel (`app/Domain`, `Http`, `Models`, `Services`, `routes/api.php`, `tests/` con Pest)
- web/: Next.js (`src/app/` con rutas, `src/features/<feature>/` con `api.ts`, `types.ts`, `components/`, `hooks/` y `lib/`; `e2e/` con Playwright)
- web/src/providers/: proveedores de cliente, incluido el QueryClient
- Los tests de lógica pura viven junto a sus módulos en `features/<feature>/lib/`
- web/src/components/: compuestos propios con tests (`FormField`, `DataTable`, `ConfirmDialog`)
- docs/design-system.md: catálogo y reglas de UI; léelo antes de tocar UI
- web/src/components/ui/: componentes shadcn generados con `pnpm dlx shadcn@4.23.0 add`; no se editan a mano
- .agents/skills/verificar/: cómo levantar, recorrer y dejar evidencia

## Estructura del front
- `web/src/features/<feature>/`: `components/` solo pinta; `hooks/` conecta datos y acciones; `stores/` se crea cuando la feature lo use; `lib/` guarda lógica pura con tests; `api/` contiene llamadas HTTP y data sources; los contratos van en `types.ts`.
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
| Sin `<button>` crudo ni `className` en `<Button>`: usa variantes y tamaños | ESLint de 012a |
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
