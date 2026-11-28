# Design system del front

Léelo antes de tocar UI. Sirve para que personas y agentes usen siempre los mismos componentes y variantes.

## Capas

- `web/src/components/ui/`: componentes generados con shadcn (`corepack pnpm dlx shadcn@4.23.0 add` desde `web/`). No se editan a mano.
- `web/src/components/`: compuestos propios del proyecto. Cada uno expone una API chica, se documenta aquí y lleva su test junto al archivo.
- `web/src/features/<feature>/components/`: solo pintan. Reciben props de los hooks; no importan react-query, `api/`, `stores/` ni `lib/last-opened`, y no leen almacenamiento ni cookies. ESLint lo impone.

## Catálogo

### Button (`components/ui/button.tsx`)

Acciones; para navegación usa `Link`. Variantes reales: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`. Tamaños reales: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`. Por defecto `variant="default"` y `size="default"`. Elige la variante según la jerarquía: `destructive` para borrar, `ghost`/`link` para acciones secundarias, `outline` para acciones alternativas. Tiene `asChild` para ajustes especiales; no lo uses para reemplazar `Link`.

### Card (`components/ui/card.tsx`)

Agrupa un bloque con encabezado y contenido: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardAction`, `CardFooter`. Úsalo para tarjetas y estados vacíos, no como simple contenedor de layout. Si el título debe ser encabezado, mete el `h2`/`h3` dentro de `CardTitle` para conservar el rol; usa `<Text as="h2" variant="heading">` dentro de `CardTitle`.

### Text (`components/text.tsx`)

Tipografía única del proyecto. Las features no ponen `className` en `p`, `h1`-`h6`, `span`, `dt` ni `dd`: usan `<Text variant as>`. Contrato:

```ts
Text({ as?: "p"|"span"|"h1"|"h2"|"h3"|"h4"|"dt"|"dd", variant?, id?, children }): JSX.Element
```

Por defecto `as="p"` y `variant="body"`. No acepta `className`. Variantes (una sola fuente en `textVariants`, con `cva`):

| Variante | Clases | Uso |
|---|---|---|
| `body` | sin clases | texto que hereda el estilo del contenedor |
| `eyebrow` | `text-sm font-medium text-muted-foreground` | rótulos cortos |
| `title` | `text-3xl font-semibold tracking-tight` | título principal |
| `heading` | `text-xl font-semibold` | encabezado de sección grande |
| `section` | `text-lg font-semibold` | título de bloque |
| `strong` | `text-sm font-semibold` | texto destacado |
| `muted` | `text-sm text-muted-foreground` | texto secundario |
| `value` | `font-semibold` | valores de un resumen (`dd`) |
| `error` | `text-sm text-destructive` | errores; añade `role="alert"` |

`as` cambia solo la etiqueta, sin cambiar el estilo: `as="h2"` para títulos, `as="dt"`/`as="dd"` para el resumen de totales. Las clases de layout (gap, margen, padding, `group-data-[collapsible=icon]:hidden`) van en un `div` contenedor, no en el elemento de texto. Si falta una variante, se reporta y la decide el CTO: no se inventa una clase ni se edita shadcn.

### FormField (`components/form-field.tsx`)

Campo reusable con etiqueta, control y error. Contrato:

```ts
FormField({ id, label, hideLabel?, error?, children }): JSX.Element
```

`id` es el del control hijo; `hideLabel` deja la etiqueta como `sr-only` (`labelVariants({ hidden })` con `cva`); `error` se pinta con `<Text variant="error">` bajo el control (ya incluye `role="alert"`). El wrapper `flex flex-col gap-2` vive dentro del compuesto, así que no lo repitas en la feature. Para texto de una sola línea usa `Input`; para texto largo usa `Textarea`; para listas desplegables usa `NativeSelect`.

### DataTable (`components/data-table.tsx`, 012b)

Tablas de datos, con celdas, alineación, pie y mensaje de vacío. Contrato:

```ts
DataTable<Row>({ columns: {id, header, cell(row), align?: "start"|"end"}[], rows, getRowKey, footer?: Partial<Record<id, ReactNode>>, emptyMessage? })
```

La alineación de celdas sale de `cellVariants({ align })` con `cva`; el estado vacío y el lleno viven en `DataTableBody`, que hace early return. La tabla de ítems de una propuesta ya usa este compuesto.

### ConfirmDialog (`components/confirm-dialog.tsx`, 012c)

Confirmaciones antes de acciones irreversibles. Contrato:

```ts
ConfirmDialog({ trigger, title, description, confirmLabel, cancelLabel = "Cancelar", variant?: "default"|"destructive", onConfirm })
```

El borrado de propuestas ya usa este compuesto en vez de `AlertDialog` a mano.

### StateView (`components/state-view.tsx`)

Compuesto genérico que elige una vista desde un estado, sin `if` ni ternarios en el componente. Contrato:

```ts
StateView<State, Props>({ state, views: Record<State, ComponentType<Props>>, props: Props }): JSX.Element
```

`ViewMap<State, Props>` es un `Record<State, ComponentType<Props>>`: para sumar un estado (p. ej. `error`) basta con agregarlo a la unión y al mapa; el `Record` obliga a darle componente. La función pura que resuelve el estado (p. ej. `resolveWorkspaceView`) vive en `lib/` con test; los componentes solo pasan `state`, `views` y `props`.

### Skeleton (`components/ui/skeleton.tsx`)

Generado con shadcn; no se edita. `data-slot="skeleton"`, `animate-pulse` y `bg-muted` viven ahí. Toda carga se pinta con `Skeleton` a través de un componente `*Skeleton` (p. ej. `WorkspaceSkeleton`, `SessionSkeleton`); el `fallback` de `Suspense` es uno de esos componentes, nunca texto «Cargando…». Los textos de acción en curso («Creando…», «Enviando…») sí quedan en el copy.

### NativeSelect (`components/ui/native-select.tsx`)

Generado con `corepack pnpm dlx shadcn@4.23.0 add native-select` desde `web/`; no se edita a mano. Reemplaza al `<select>`/`<option>` crudo: usa `NativeSelect` con `NativeSelectOption` y asocia la etiqueta con `FormField` y su `id` (`proposal-document-type`, `proposal-amount-basis`, `proposal-tax-year`) para que los e2e sigan usando `getByLabel(...).selectOption(...)`. Su ancho y alto pueden diferir un poco del `<select>` anterior; eso no es un cambio funcional.

### Sidebar, Sheet y Tooltip (`components/ui/`)

- `Sidebar` con `SidebarProvider`, `SidebarInset`, `SidebarHeader`, `SidebarContent`, `SidebarFooter` y `SidebarMenu*`: navegación lateral de la app; el botón móvil sale de `SidebarTrigger`.
- `Sheet` con `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle` y `SheetDescription`: panel lateral modal para tareas que no merecen una página.
- `Tooltip` con `TooltipProvider`, `TooltipTrigger` y `TooltipContent`: ayuda corta al pasar el cursor o enfocar; nunca información indispensable.

### Mapa de estados de guardado (`features/proposals/lib/save-status.ts`)

`SAVE_STATUS: Record<SaveState, { label, tone, canRetry }>` es la única fuente de la etiqueta, el tono del punto y la posibilidad de reintentar:

| Estado | Etiqueta | tono | canRetry |
|---|---|---|---|
| `saved` | Guardado | `ok` | no |
| `saving` | Guardando | `busy` | no |
| `error` | Error | `error` | sí |

`statusDotVariants` (`cva`) pone el color del punto: base `size-2 rounded-full`, con `bg-emerald-600`, `bg-amber-500` y `bg-destructive` por tono. `save-status.tsx` solo destructura `SAVE_STATUS[state]` y pinta: `canRetry && <Button>Reintentar</Button>` y el error con `<Text variant="error">`. El `Record` obliga a cubrir cualquier estado nuevo (p. ej. `loading`) con una línea; `save-status.test.ts` fija las etiquetas exactas, los tonos y que solo `error` permite reintentar.

## Reglas

| Regla | Cómo se comprueba |
|---|---|
| Nada de `<button>` html crudo: usa `Button` o el botón del componente ui correspondiente | ESLint de 012a/013a |
| Sin `className` en `<Button>`: usa `variant` y `size` | ESLint de 012a/013a |
| `className` solo para layout (gap, ancho, margen), nunca para cambiar el aspecto de un componente estándar | Norma 4 abajo |
| Si falta una variante, se reporta y la decide el CTO; no se inventa una clase ni se edita shadcn | Revisión del PR |
| Toda tabla usa `DataTable` | Veto de imports en `web/eslint.config.mjs` + `structure.test.ts` |
| Toda confirmación usa `ConfirmDialog` | Veto de imports en `web/eslint.config.mjs` |
| `fetch` y `XMLHttpRequest` solo en `features/*/api/` y `src/lib/api-request.ts` | `apiLocal/no-raw-fetch` (`web/eslint/api-rules.mjs`) + `web/eslint/api-rules.test.mjs` |
| Enlaces internos con `Link` de `next/link`, nunca `<a>` ni `<Button>` como navegación | Revisión del PR |
| Formato con Prettier (printWidth 100): `pnpm format` / `pnpm format:check` | `format:check` dentro de `check` |
| Compuestos propios con test; `features/*/components/` solo pinta | Vitest + ESLint + revisión |

## Normas

Las once normas del proyecto, con su candado. Los selectores y la configuración viven en `web/eslint/design-rules.mjs`; `web/eslint.config.mjs` los aplica a `src/**/*.tsx` salvo `src/components/ui/**`. Cada norma tiene casos malos y buenos en `web/eslint/design-rules.test.mjs` y `web/eslint/feature-rules.test.mjs` (con `Linter` de ESLint), que corren dentro de `pnpm test` y de `pnpm check`. `pnpm lint` usa `--max-warnings=0`: no hay `eslint-disable`, excepciones ni umbrales relajados.

| # | Norma | Candado |
|---|---|---|
| 1 | Destructuración: lo que devuelve un hook y las props se destructuran; ningún objeto se lee como `obj.x` más de 3 veces por binding y scope | `react/destructuring-assignment: ["error", "always"]` + selector `VariableDeclarator > CallExpression.init[callee.name=/^use[A-Z]/]` + `local/no-repeated-member-access` (`max: 3`; no cuenta imports ni llamadas a método) |
| 2 | Nada de html crudo si hay componente shadcn: sin `<select>`, `<option>`, `<label>`, `<input>`, `<textarea>`, `<button>` | Selector `JSXOpeningElement[name.name=/^(select\\|option\\|optgroup\\|label\\|input\\|textarea)$/]` (más los selectores de `<button>` y `Button className` de 012a) |
| 3 | Sin ternarios que pinten JSX (`cond ? <A/> : <B/>` o `cond ? <A/> : null`): subcomponente con early return o `{cond && <A />}`; sin ternarios anidados. Sí se permite un ternario de texto simple | Selector `JSXExpressionContainer > ConditionalExpression` con `consequent`/`alternate` JSX + `no-nested-ternary` |
| 4 | Sin lógica en `className` (ternarios, `+`, template literals, `&&`, condiciones dentro de `cn()`): usa `cva` o un mapa estado→clase | Selectores `JSXAttribute[name.name='className'] > JSXExpressionContainer > :matches(ConditionalExpression, BinaryExpression, TemplateLiteral, LogicalExpression)` y `... CallExpression[callee.name='cn'] > :matches(ConditionalExpression, LogicalExpression)` |
| 5 | Los componentes de `features/*/components/` solo pintan: complejidad máxima 5 por función; cálculos y decisiones en un hook o en `lib/` con test | `complexity: ["error", 5]` en `src/features/*/components/**/*.tsx` |
| 6 | Tipografía solo con `<Text variant as>`: sin `className` en `p`, `h1`-`h6`, `span`, `dt` ni `dd`. Los errores son `<Text variant="error">` | Selector `JSXOpeningElement[name.name=/^(p\\|h[1-6]\\|span\\|dt\\|dd)$/] > JSXAttribute[name.name='className']` |
| 7 | Tipos y helpers: en componentes solo el componente y su `Props` local no exportada; dominio/exportados en `types.ts`, auxiliares en `lib/` con test o hook, constantes y mapas en `lib/` o copy | `typesHelpersSyntax` + `web/eslint/feature-rules.test.mjs` |
| 8 | Textos visibles desde copy: `src/lib/copy.ts` (`commonCopy`) y `features/<f>/lib/copy/<área>.ts` (auth: `features/auth/lib/auth-copy.ts`); repetido entre archivos → common | `copySyntax` + `web/src/lib/copy.test.ts` |
| 9 | Solo pinta: sin `if`, ternarios, `||`, `??`, funciones dentro ni handlers con lógica; estado de vista en `lib/` y mapa `Record<Estado, Componente>` con `StateView` | `viewStateSyntax` + `web/eslint/feature-rules.test.mjs` |
| 10 | Carga con Skeleton: `fallback` de `Suspense` es `*Skeleton`; nada de «Cargando…» ni `animate-pulse` a mano | `skeletonSyntax` + `web/eslint/feature-rules.test.mjs` |
| 11 | Estructura por áreas y alias: `components/<área>/archivo.tsx`, `@/features/…` entre carpetas, `./` dentro, nunca `../` en producción, sin barriles `index.ts` | `structure.test.ts` extendido + `noParentImportsPattern` + `web/eslint/feature-rules.test.mjs` |

Las normas 7-11 se comprueban con `web/eslint/feature-rules.test.mjs` (11 tests), `web/src/lib/copy.test.ts` (8 tests) y `web/src/structure.test.ts` (10 tests); corren dentro de `pnpm test` y `pnpm check`. `designSyntax` incorpora `skeletonSyntax` y se repite en los bloques de `features/*/components` y `src/app` porque un bloque posterior reemplaza `no-restricted-syntax`; `noParentImportsPattern` se restaura en tests y e2e. `pnpm lint` usa `--max-warnings=0`: sin excepciones ni umbrales relajados.

La norma 3 es más estricta en `features/*/components`: allí no vale ningún ternario, ni siquiera de texto (norma 9). El estado se calcula fuera y el componente solo pinta.

El árbol de una feature es `features/<feature>/components/<área>/archivo.tsx`; en proposals las áreas son `workspace/`, `sidebar/`, `editor/`, `items/`, `totals/` y `trial/`. Si una `components/` tiene subcarpetas, no quedan `.tsx` sueltos en la raíz; sin subcarpetas, máximo 3 sueltos; cada área, máximo 8 archivos que no sean tests; prohibidos `index.ts`/`index.tsx`. Quedan fuera de la norma 7 las excepciones fijas `build*Columns` y los mapas `*Views`. Los compuestos compartidos en `src/components/*.tsx` pueden exportar sus tipos y variantes porque son la API del design system.

## Cómo testear un compuesto

Escribe `componente.test.ts` junto al componente con `createElement` y `renderToStaticMarkup` de `react-dom/server`. Comprueba el HTML estático: `for`/`id`, roles como `alert`, texto visible y clases de accesibilidad como `sr-only`. No hace falta montar un DOM. Vitest descubre `src/**/*.test.ts` y `eslint/**/*.test.mjs`; se corre con `corepack pnpm --dir web test`.

## Pendientes conocidos

Ninguno de componentes. Los tres pendientes del Paso 12 quedaron resueltos: los totales usan `NativeSelect`, la tabla de ítems usa `DataTable` y el borrado usa `ConfirmDialog`.
