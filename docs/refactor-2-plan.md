# Plan del refactor 2

Estado: implementación completada en refactor-2, pendiente de aprobación para merge. Base inspeccionada: main en 1210818. La propuesta se ejecutó en seis commits separados; se instaló únicamente @tanstack/react-query@5.108.4 como dependencia directa.

## Evidencia revisada

El inventario se obtuvo de git ls-files para web/src, api/app, api/routes y api/tests. Se revisaron AGENTS.md, docs/mejoras-frontend.md, docs/retro/retro-1.md, docs/adr/0001-stack.md y los componentes, hooks, tipos, API, lógica y pruebas relevantes.

Hallazgos que guían el plan:

- web/src/features/proposals/api.ts ya concentra las solicitudes fetch y sus tipos de respuesta. Se mantiene en la raíz de la feature y seguirá siendo la única capa de acceso HTTP del frontend.
- proposal-editor.tsx ya es principalmente composición, pero también coordina creación, borrado y mutaciones de ítems. use-proposal-autosave.ts conserva el borrador actual en proposalRef, valida tarifas y escribe mediante SerializedSaveQueue.
- La lógica pura está cerca, pero sus nombres repiten proposal-: proposal-items.ts, proposal-item-mutations.ts, proposal-save-queue.ts, proposal-totals.ts y proposal-types.ts. Los tests de cada lógica ya están junto a esos módulos.
- app/Proposal pages cargan datos en servidor con api.ts y pasan propuestas y tasas como props. El cambio a Query debe conservar esa carga inicial y evitar una pantalla vacía o una petición duplicada al montar.
- components/ui contiene componentes shadcn generados; se dejan intactos. app/ sigue siendo la capa de rutas Next.js.
- En api/app están Domain/ProposalTotals.php, Http/{Controllers,Requests,Resources}, Models y Providers. Es una distribución Laravel coherente. No existe Services actualmente.
- ProposalTotals es cálculo puro con prueba unitaria. Los Form Requests, Resources, Models y rutas tienen responsabilidades y ubicaciones claras. Se conservan.
- ProposalController concentra creación y actualización, snapshot de tasas y transacciones de ítems. La actualización combina coordinación HTTP con una secuencia de persistencia. Conviene extraer esa orquestación a un servicio pequeño, usando las pruebas Feature existentes como caracterización y sin trasladar cálculos puros desde Domain.
- docs/retro/retro-1.md recomienda TanStack Query primero por las carreras y la coordinación de estado, pero también exige conservar la cola serial, el ref actual y las pruebas de concurrencia.

## Estructura actual

### web/src

~~~text
app/
  favicon.ico
  globals.css
  layout.tsx
  page.tsx
  proposals/[proposalId]/page.tsx
components/ui/
  alert-dialog.tsx, button.tsx, card.tsx, collapsible.tsx
  input.tsx, label.tsx, separator.tsx, sheet.tsx
  sidebar.tsx, skeleton.tsx, table.tsx, tooltip.tsx
features/proposals/
  api.ts
  proposal-dashboard.tsx
  proposal-editor.tsx
  proposal-header.tsx
  proposal-item-mutations.ts
  proposal-item-mutations.test.ts
  proposal-items-table.tsx
  proposal-items.ts
  proposal-items.test.ts
  proposal-save-queue.ts
  proposal-save-queue.test.ts
  proposal-sidebar.tsx
  proposal-totals-panel.tsx
  proposal-totals.ts
  proposal-totals.test.ts
  proposal-types.ts
  save-status.tsx
  use-proposal-autosave.ts
features/salud/
  saludo.ts
  saludo.test.ts
hooks/use-mobile.ts
lib/format.ts
lib/format.test.ts
lib/utils.ts
~~~

### api

~~~text
app/
  Domain/ProposalTotals.php
  Http/Controllers/{Controller,ProposalController,TaxRateController}.php
  Http/Requests/{StoreProposalItemRequest,UpdateProposalRequest}.php
  Http/Resources/{ProposalItemResource,ProposalResource}.php
  Models/{Proposal,ProposalItem,TaxRate,User}.php
  Providers/AppServiceProvider.php
routes/{api,console,web}.php
tests/
  Feature/{Example,ProposalManagement,Proposal,ProposalTotals,TaxRate}Test.php
  Unit/.gitkeep
  Unit/ProposalTotalsTest.php
  Pest.php
  TestCase.php
~~~

## Estructura propuesta

### web/src

~~~text
app/
  # Rutas de servidor y estilos globales; layout incorpora el proveedor de Query.
components/ui/
  # Sin cambios manuales: solo generación con shadcn.
providers/query-provider.tsx
features/proposals/
  api.ts
  types.ts
  components/
    dashboard.tsx
    editor.tsx
    header.tsx
    items-table.tsx
    save-status.tsx
    sidebar.tsx
    totals-panel.tsx
  hooks/
    use-autosave.ts
    use-queries.ts
  lib/
    item-mutations.ts
    item-mutations.test.ts
    items.ts
    items.test.ts
    query-keys.ts
    save-queue.ts
    save-queue.test.ts
    totals.ts
    totals.test.ts
features/salud/
  saludo.ts
  saludo.test.ts
hooks/use-mobile.ts
lib/format.ts
lib/format.test.ts
lib/utils.ts
~~~

Los tests de los módulos puros permanecen junto a ellos dentro de la feature. query-keys.ts contiene únicamente claves estables de caché; no será una segunda capa HTTP.

| Ubicación actual | Destino | Criterio |
|---|---|---|
| features/proposals/proposal-editor.tsx | components/editor.tsx | Nombre corto, vista de composición. |
| proposal-dashboard.tsx, proposal-header.tsx, proposal-sidebar.tsx | components/dashboard.tsx, header.tsx, sidebar.tsx | Agrupar vistas en components y quitar el prefijo de dominio repetido. |
| proposal-items-table.tsx, proposal-totals-panel.tsx, save-status.tsx | components/items-table.tsx, totals-panel.tsx, save-status.tsx | Presentación sin lógica de dominio duplicada. |
| proposal-items.ts y su test | lib/items.ts y lib/items.test.ts | Cálculo y validación puros con tests al lado. |
| proposal-item-mutations.ts y su test | lib/item-mutations.ts y lib/item-mutations.test.ts | Transformaciones testables; el acceso HTTP sigue en api.ts. |
| proposal-save-queue.ts y su test | lib/save-queue.ts y lib/save-queue.test.ts | Primitiva serial pura y tests juntos. |
| proposal-totals.ts y su test | lib/totals.ts y lib/totals.test.ts | Cálculo puro y tests juntos. |
| proposal-types.ts | types.ts | Contratos de la feature, reutilizables por api.ts y componentes. |
| use-proposal-autosave.ts | hooks/use-autosave.ts | Estado local y coordinación de guardado. |
| hooks/use-mobile.ts | Se queda donde está | Hook compartido, sin prefijo redundante y con un alcance claro. |
| app/, components/ui/, lib/, features/salud/ | Se quedan donde están | Rutas, UI generada, utilidades compartidas y ejemplo independiente ya tienen alcance claro. |

No se moverán los componentes shadcn, ni se creará una carpeta genérica para una sola función compartida. La carpeta raíz features/proposals seguirá agrupando la feature y api.ts seguirá en esa raíz.

### api

~~~text
app/
  Domain/ProposalTotals.php
  Http/Controllers/{Controller,ProposalController,TaxRateController}.php
  Http/Requests/{StoreProposalItemRequest,UpdateProposalRequest}.php
  Http/Resources/{ProposalItemResource,ProposalResource}.php
  Models/{Proposal,ProposalItem,TaxRate,User}.php
  Providers/AppServiceProvider.php
  Services/ProposalService.php  # nueva frontera de orquestación
routes/{api,console,web}.php
tests/
  Feature/...
  Unit/...
~~~

Se conserva Domain/ProposalTotals como lógica pura; Form Requests como validación de entrada; Resources como forma de salida; Models como persistencia; y rutas como declaraciones HTTP. ProposalService asumirá la creación/actualización transaccional y la coordinación del snapshot de tasas e ítems que hoy vive en ProposalController. El controlador queda como adaptador HTTP delgado. TaxRateController, que solo lista tasas, no requiere servicio. No se agrega repository ni se trasladan Requests, Resources o Models: no hay evidencia de que esas abstracciones aporten valor al alcance actual. Feature tests de creación, actualización, tasas y persistencia cubrirán el mismo contrato HTTP antes y después.

## TanStack Query

- Añadir un QueryClientProvider cliente en providers/query-provider.tsx y conectarlo desde app/layout.tsx sin convertir el layout completo en cliente.
- Mantener los fetch tipados y serialización de payloads exclusivamente en api.ts. Componentes no llaman fetch.
- Definir claves estables para lista, detalle y tasas: propuestas, propuesta por id y tasas. useQuery leerá esos recursos en hooks de la feature.
- Las páginas de servidor conservan su carga inicial actual y pasan los datos como initialData a las queries. Configurar staleTime para que el montaje no repita inmediatamente la misma petición; al cambiar una propuesta, las query keys separan su caché.
- useMutation coordina crear, editar, añadir/quitar ítems y eliminar. Las respuestas confirmadas actualizan la caché de detalle y el listado ordenado; los errores conservan el borrador y el estado Error.
- El editor mantiene un draft local inmediato en proposalRef y revisión creciente. La caché de Query no se usa como campo editable por cada tecla.
- La cola SerializedSaveQueue se conserva dentro del hook de autoguardado. Su save ejecutará mutateAsync para PATCH; la cola serializa escrituras, colapsa valores pendientes al más reciente y vuelve a drenar tras un rechazo.
- Solo una respuesta cuya revisión siga vigente puede reemplazar el draft, limpiar rateDrafts o marcar Guardado. Respuestas viejas no pisan la referencia ni la caché visible.
- Añadir/quitar ítems aplicará su respuesta sobre getCurrentProposal() después del await, no sobre un snapshot del render. La mutación se prueba durante una edición pendiente.

## Pruebas de carreras y regresiones

Se mantienen los tests actuales, moviéndolos junto con sus módulos:

- proposal-save-queue.test.ts verifica que solo se persista el último valor pendiente y que una escritura siguiente corre después de un rechazo.
- proposal-item-mutations.test.ts deja el alta del segundo ítem pendiente, edita el primero y comprueba que trabajo, horas, tarifa y costo sobrevivan.
- proposal-totals.test.ts mantiene los casos de cambio de tipo/base/año y cálculo.
- Los tests Feature de Laravel caracterizan CRUD, snapshot de tasas y persistencia durante la extracción a ProposalService.
- use-queries.test.ts verifica initialData, claves separadas de detalle y que la carga inicial no duplique el fetch. save-queue.test.ts y item-mutations.test.ts cubren escrituras seriales, rechazo y edición durante el alta de otro ítem. Playwright cubre la conservación del borrador ante error.
- Playwright sigue cubriendo navegación, autoguardado, error sin pérdida de texto y cálculos; la captura se actualiza solo mediante corepack pnpm evidence.

## Riesgos y límites

- Dos estados pueden divergir si Query se usa como borrador editable; el ref y la revisión siguen siendo la autoridad de las ediciones sin guardar.
- Mutaciones de ítem y PATCH de propuesta pueden competir; se verificará que cada respuesta se aplique al estado actual y que no quite ítems recién creados.
- La hidratación del App Router puede provocar una petición duplicada si initialData o staleTime se configuran mal.
- El cambio de rutas de importación es amplio; la etapa estructural será mecánica y terminará con corepack pnpm check.
- No se rediseñaron pantallas ni cambió el contrato HTTP, las tasas, cálculos, validaciones o persistencia. Se añadió solo @tanstack/react-query@5.108.4 en web y no se requirió una dependencia de pruebas adicional. No se añadió autenticación, Zod, Impeccable ni otra abstracción general; tampoco se editaron a mano componentes shadcn.

## Commits ejecutados

Cada commit pasó `corepack pnpm check` y terminó con el árbol limpio. La rama se subió en cada parada solicitada.

1. `0f5f64d refactor(web): mover logica pura a lib`: movimientos y cambios de imports sin alterar implementaciones.
2. `465455b refactor(web): organizar componentes y hooks de propuestas`: movimientos mecánicos a components/ y hooks/.
3. `23e6966 refactor(api): extraer orquestacion a ProposalService`: movimiento de creación y actualización transaccional fuera del controlador.
4. `e7e2d73 refactor(web): adoptar TanStack Query para consultas`: proveedor, consultas inicializadas con datos del servidor, mutaciones CRUD y tests de caché.
5. `c90d660 refactor(web): integrar autoguardado serial con mutaciones`: mutateAsync dentro de SerializedSaveQueue y protección por revisión.
6. `docs: actualizar mapa y reglas frontend`: este cierre documental; registra estructura, criterios y dependencia exacta.

La interfaz mantiene los datos iniciales renderizados por servidor. Los tests existentes de cola, mutaciones de ítems, errores de guardado y cálculos permanecen activos.

## Cambios aplicados a AGENTS.md

La tabla de mapa ahora describe features con api.ts, types.ts, components/, hooks/ y lib/, los tests puros junto al módulo, providers/ y app/Services/ProposalService.php. Las reglas de frontend especifican useQuery/useMutation, claves y caché estables, acceso de red por api.ts, y la autoridad del draft en proposalRef con SerializedSaveQueue y revisión.

- Mapa: documentar features/<feature>/{api.ts,components/,hooks/,lib/}; indicar que los tests puros viven junto al módulo; incluir providers/ para el QueryClient.
- Mapa API: añadir app/Services/ProposalService.php, manteniendo Domain, Http, Models, routes y tests en la estructura Laravel actual.
- Código frontend: componentes visuales en components/, estado y efectos de datos en hooks/, lógica pura con tests al lado en lib/, api.ts como único acceso de red y types.ts con contratos de la feature.
- Reglas de datos: lecturas por useQuery y escrituras por useMutation, con claves estables y actualizaciones de caché tras respuestas confirmadas.
- Regla de autoguardado: mantener SerializedSaveQueue, proposalRef y control de revisión; no aplicar respuestas viejas. Cubrir escritura serial, rechazo y cambio durante alta de ítem con Vitest.
- Mantener las reglas existentes de español, shadcn, no-useEffect, no-eslint-disable y check completo.
