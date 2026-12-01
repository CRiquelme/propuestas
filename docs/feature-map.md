# Mapa de funcionalidades (UI)

Verificación: `pnpm --dir web test` incluye `web/src/feature-map.test.ts` (vía `scripts/check-feature-map.mjs`). E2E: `pnpm e2e` o filtro `-g`.

## Auth - login
- Ruta app: `/login` · Desde cero: abrir `/login`, o sin sesión ir a `/` o `/proposals` (redirige).
- Front: `web/src/app/login/page.tsx`, `web/src/features/auth/components/auth-form.tsx`, `web/src/features/auth/api/index.ts`
- API: `api/routes/api.php`, `api/app/Http/Controllers/AuthController.php` · POST /api/login, GET /sanctum/csrf-cookie
- E2E: `pnpm --dir web run e2e -g "permite registrarse"` · `web/e2e/home.spec.ts`; también `web/e2e/encabezados.spec.ts`, `web/e2e/a11y.spec.ts`, `web/e2e/visual.spec.ts`

## Auth - registro
- Ruta app: `/register` · Desde cero: `/register` o enlace desde login.
- Front: `web/src/app/register/page.tsx`, `web/src/features/auth/components/auth-form.tsx`
- API: POST /api/register · `api/app/Http/Controllers/AuthController.php`
- E2E: `pnpm --dir web run e2e -g "permite registrarse"` · `web/e2e/home.spec.ts`

## Auth - logout y sesión
- Ruta app: `/proposals` (botón) -> `/login` · Desde cero: login -> workspace -> Cerrar sesión.
- Front: `web/src/features/proposals/components/sidebar/proposal-sidebar-logout.tsx`, `web/src/features/auth/api/index.ts`
- API: POST /api/logout, GET /api/me
- E2E: `pnpm --dir web run e2e -g "permite registrarse"` · `web/e2e/home.spec.ts`

## Home redirect
- Ruta app: `/` · Desde cero: abrir `/` (logueado -> `/proposals`; sin sesión -> `/login`).
- Front: `web/src/app/page.tsx`, `web/src/features/proposals/components/workspace/home-redirect.tsx`, `web/src/features/proposals/hooks/use-home-redirect.ts`
- E2E: `pnpm --dir web run e2e -g "sin sesión las páginas"` · `web/e2e/home.spec.ts`

## Workspace / listado
- Ruta app: `/proposals` · Desde cero: login -> `/proposals`. Vacío / última abierta / sin recuerdo según estado.
- Front: `web/src/app/proposals/page.tsx`, `web/src/features/proposals/components/workspace/proposals-workspace.tsx`, `web/src/features/proposals/components/workspace/workspace-empty.tsx`, `web/src/features/proposals/components/sidebar/sidebar.tsx`
- API: GET /api/proposals, GET /api/me · `api/app/Http/Controllers/ProposalController.php`
- E2E: `pnpm --dir web run e2e -g "la página única muestra"` · `web/e2e/home.spec.ts`

## Crear / abrir / ordenar propuestas
- Ruta app: `/proposals` (SPA; legacy `/proposals/:id` redirige vía `web/src/proxy.ts`)
- Front: `web/src/features/proposals/hooks/use-proposals-workspace-actions.ts`, `web/src/features/proposals/lib/session/last-opened.ts`, `web/src/features/proposals/stores/selection-store.ts`
- API: POST /api/proposals, GET/PATCH /api/proposals/{id}
- E2E: `pnpm --dir web run e2e -g "el listado ordena"` · `web/e2e/home.spec.ts`

## Editor - título y datos
- Ruta app: `/proposals` con propuesta seleccionada · Desde cero: crear o abrir -> Editar título / Datos de la propuesta.
- Front: `web/src/features/proposals/components/editor/editor.tsx`, `web/src/features/proposals/components/editor/proposal-title.tsx`, `web/src/features/proposals/components/editor/proposal-data-sheet.tsx`, `web/src/features/proposals/hooks/use-autosave.ts`
- API: PATCH /api/proposals/{id}
- E2E: `pnpm --dir web run e2e -g "edita cabecera e ítems"` · `web/e2e/home.spec.ts`

## Ítems
- Ruta app: `/proposals` (tabla del editor) · Desde cero: propuesta abierta -> Trabajo/Horas/Valor hora; Añadir ítem / Quitar ítem.
- Front: `web/src/features/proposals/components/items/items-table.tsx`, `web/src/features/proposals/lib/items/item-mutations.ts`
- API: PATCH /api/proposals/{id} · también rutas items en `api/routes/api.php`
- E2E: `pnpm --dir web run e2e -g "edita cabecera e ítems"` · `web/e2e/home.spec.ts`

## Totales (factura / boleta)
- Ruta app: `/proposals` región Totales · Desde cero: ítems con montos -> Tipo de documento / Base del monto / Año de tasas.
- Front: `web/src/features/proposals/components/totals/totals-panel.tsx`, `web/src/features/proposals/lib/totals/totals.ts`, `api/app/Domain/ProposalTotals.php`
- API: GET /api/tax-rates · `api/app/Http/Controllers/TaxRateController.php`
- E2E: `pnpm --dir web run e2e -g "calcula Boleta bruta"` · `web/e2e/home.spec.ts`

## Autoguardado / error de guardado
- Ruta app: `/proposals` · Desde cero: editar campo -> status Guardado/Error; borrador no se pierde.
- Front: `web/src/features/proposals/components/editor/save-status.tsx`, `web/src/features/proposals/lib/save/save-queue.ts`, `web/src/features/proposals/stores/editor-store.ts`
- API: PATCH /api/proposals/{id}
- E2E: `pnpm --dir web run e2e -g "muestra error de guardado"` · `web/e2e/home.spec.ts`

## Eliminar propuesta
- Ruta app: `/proposals` · Desde cero: propuesta abierta -> Eliminar propuesta -> alertdialog.
- Front: `web/src/features/proposals/components/editor/proposal-header.tsx`, `web/src/components/confirm-dialog.tsx`
- API: DELETE /api/proposals/{id}
- E2E: `pnpm --dir web run e2e -g "edita cabecera e ítems"` · `web/e2e/home.spec.ts`

## Sidebar (desktop / móvil)
- Ruta app: `/proposals` · Desktop: Mostrar u ocultar barra lateral. Móvil: Abrir propuestas.
- Front: `web/src/features/proposals/components/sidebar/sidebar.tsx`, `web/src/features/proposals/components/sidebar/sidebar-sections.tsx`
- E2E: `pnpm --dir web run e2e -g "barra lateral móvil"` · `web/e2e/home.spec.ts`

## Modo prueba
- Ruta app: `/prueba` · Desde cero: `/login` -> Probar sin cuenta, o ir a `/prueba`. Nada se persiste.
- Front: `web/src/app/prueba/page.tsx`, `web/src/features/proposals/components/trial/trial-banner.tsx`, `web/src/features/proposals/api/trial-data-source.ts`
- API: ninguna
- E2E: `pnpm --dir web run e2e -g "el modo prueba se crea"` · `web/e2e/trial.spec.ts`

## Capturas visuales / a11y / encabezados
- Rutas: `/login`, `/register`, `/proposals`, `/prueba`
- E2E: `pnpm --dir web run e2e -g "capturas visuales"` · `web/e2e/visual.spec.ts`; a11y `web/e2e/a11y.spec.ts`; encabezados `web/e2e/encabezados.spec.ts`; helpers `web/e2e/helpers.ts`
