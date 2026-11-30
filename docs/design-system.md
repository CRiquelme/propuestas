# Design system del front

Léelo antes de tocar UI. Sirve para que personas y agentes usen siempre los mismos componentes y variantes.

## Capas

- `web/src/components/ui/`: componentes generados con shadcn (`corepack pnpm dlx shadcn@4.23.0 add` desde `web/`). No se editan a mano.
- `web/src/components/`: compuestos propios del proyecto. Cada uno expone una API chica, se documenta aquí y lleva su test junto al archivo.
- `web/src/features/<feature>/components/`: solo pintan. Reciben props de los hooks; no importan react-query, `api/`, `stores/` ni `lib/last-opened`, y no leen almacenamiento ni cookies. ESLint lo impone.

## Tema y tokens

Tema elegido y confirmado por Carlos: preset shadcn **`b5utENHtc8`** (versión b), estilo **Rhea**, base color y theme **mist**, chart color **mist**, iconos **lucide**, fuente de texto **Public Sans**, fuente de títulos **Oxanium**, radio por defecto (en este repo `0.625rem`), menú con acento `subtle` y color `default`. Decodificación: `corepack pnpm dlx shadcn@latest preset decode b5utENHtc8`. Referencia: https://ui.shadcn.com/create?preset=b5utENHtc8.

Para reaplicarlo desde `web/`: `corepack pnpm dlx shadcn@latest apply b5utENHtc8 -y --only theme,font` y revisar el diff antes de aceptarlo. El CLI de esta versión escribe `components.json` (`style: "radix-rhea"`, `baseColor: "mist"`) y los tokens de `globals.css`. Con `--only font` puede dejar `:root` sin `--background`/`--foreground`: comprueba que `:root` y `.dark` queden completos. El preset también cambia `--destructive` a valores que no llegan a AA: se mantienen los del repo (`oklch(0.42 0.2 27.325)` en claro y `oklch(0.78 0.16 23)` en oscuro). Los tokens `warning` se agregaron a mano y el CLI no los conoce.

Fuentes: `next/font/google` cargan Public Sans en `--font-sans` (cuerpo; `html` usa `font-sans`) y Oxanium en `--font-heading` (títulos); Geist Mono sigue en `--font-mono`. No hay `<link>` a CDNs. En `@theme inline`, `--font-sans: var(--font-sans)` y `--font-heading: var(--font-heading)` son el patrón de Tailwind v4: el nombre de la utilidad se resuelve a la variable que `next/font` define en `html`, no a una referencia circular en el mismo ámbito.

Estilo Rhea: `components.json` declara `radix-rhea`. La regeneración completa del preset tocó 12 archivos de `src/components/ui/` más `shared/hooks/use-mobile.ts` y `shared/format/utils.ts`; se revisó cada diff y se revirtieron todos porque borraban personalizaciones del repo (por ejemplo el `style` de `Button`, el hook móvil SSR-safe y el comportamiento móvil de `Sidebar`) o introducían `hsl(var(--sidebar-border))` sobre tokens oklch. Los componentes `ui/` siguen siendo los del repo y no se editan a mano; el cambio visible del tema está en los tokens.

| Token                                                | Rol                                                                                 | Claro                                                                                                                                  | Oscuro                                                                |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `--background` / `--foreground`                      | Fondo y texto del cuerpo                                                            | `oklch(1 0 0)` / `oklch(0.148 0.004 228.8)`                                                                                            | `oklch(0.148 0.004 228.8)` / `oklch(0.987 0.002 197.1)`               |
| `--card` / `--card-foreground`                       | Tarjetas                                                                            | `oklch(1 0 0)` / `oklch(0.148 0.004 228.8)`                                                                                            | `oklch(0.218 0.008 223.9)` / `oklch(0.987 0.002 197.1)`               |
| `--popover` / `--popover-foreground`                 | Popovers y menús                                                                    | `oklch(1 0 0)` / `oklch(0.148 0.004 228.8)`                                                                                            | `oklch(0.218 0.008 223.9)` / `oklch(0.987 0.002 197.1)`               |
| `--primary` / `--primary-foreground`                 | Acción principal                                                                    | `oklch(0.218 0.008 223.9)` / `oklch(0.987 0.002 197.1)`                                                                                | `oklch(0.925 0.005 214.3)` / `oklch(0.218 0.008 223.9)`               |
| `--secondary` / `--secondary-foreground`             | Acción secundaria                                                                   | `oklch(0.963 0.002 197.1)` / `oklch(0.218 0.008 223.9)`                                                                                | `oklch(0.275 0.011 216.9)` / `oklch(0.987 0.002 197.1)`               |
| `--muted` / `--muted-foreground`                     | Superficies y texto secundario                                                      | `oklch(0.963 0.002 197.1)` / `oklch(0.56 0.021 213.5)`                                                                                 | `oklch(0.275 0.011 216.9)` / `oklch(0.723 0.014 214.4)`               |
| `--accent` / `--accent-foreground`                   | Hover y selección                                                                   | `oklch(0.963 0.002 197.1)` / `oklch(0.218 0.008 223.9)`                                                                                | `oklch(0.275 0.011 216.9)` / `oklch(0.987 0.002 197.1)`               |
| `--destructive`                                      | Borrado; conservado del repo para pasar AA                                          | `oklch(0.42 0.2 27.325)`                                                                                                               | `oklch(0.78 0.16 23)`                                                 |
| `--warning` / `--warning-foreground`                 | Franja y texto del banner del modo prueba (`bg-warning`, `text-warning-foreground`) | `oklch(0.65 0.14 72)` / `oklch(0.25 0.05 70)`                                                                                          | `oklch(0.78 0.13 72)` / `oklch(0.25 0.05 70)`                         |
| `--border` / `--input` / `--ring`                    | Bordes, campos y foco                                                               | `oklch(0.925 0.005 214.3)` (border e input), `oklch(0.723 0.014 214.4)` (ring)                                                         | `oklch(1 0 0 / 10%)`, `oklch(1 0 0 / 15%)`, `oklch(0.56 0.021 213.5)` |
| `--chart-1` … `--chart-5`                            | Gráficos                                                                            | `oklch(0.872 0.007 219.6)`, `oklch(0.56 0.021 213.5)`, `oklch(0.45 0.017 213.2)`, `oklch(0.378 0.015 216)`, `oklch(0.275 0.011 216.9)` | Igual que en claro                                                    |
| `--sidebar` / `--sidebar-foreground`                 | Barra lateral                                                                       | `oklch(0.987 0.002 197.1)` / `oklch(0.148 0.004 228.8)`                                                                                | `oklch(0.218 0.008 223.9)` / `oklch(0.987 0.002 197.1)`               |
| `--sidebar-primary` / `--sidebar-primary-foreground` | Elemento activo de la barra                                                         | `oklch(0.218 0.008 223.9)` / `oklch(0.987 0.002 197.1)`                                                                                | `oklch(0.488 0.243 264.376)` / `oklch(0.987 0.002 197.1)`             |
| `--sidebar-accent` / `--sidebar-accent-foreground`   | Hover de la barra                                                                   | `oklch(0.963 0.002 197.1)` / `oklch(0.218 0.008 223.9)`                                                                                | `oklch(0.275 0.011 216.9)` / `oklch(0.987 0.002 197.1)`               |
| `--sidebar-border` / `--sidebar-ring`                | Borde y foco de la barra                                                            | `oklch(0.925 0.005 214.3)` / `oklch(0.723 0.014 214.4)`                                                                                | `oklch(1 0 0 / 10%)` / `oklch(0.56 0.021 213.5)`                      |
| `--radius`                                           | Radio base (`sm`…`4xl` se derivan de él)                                            | `0.625rem`                                                                                                                             | `0.625rem`                                                            |

Los colores salen de tokens, no de valores crudos: no escribas hex/rgb ni oklch nuevos en componentes; usa las clases que `@theme inline` expone (`bg-warning`, `text-warning-foreground`, `bg-primary`, etc.). Si falta un color, se propone el token y su par de contraste, no un valor suelto.

Candado de contraste: `web/src/shared/format/theme-contrast.ts` convierte oklch a sRGB lineal y calcula la luminancia WCAG sin dependencias. `theme-contrast.test.ts` lee `globals.css`, extrae `:root` y `.dark` y exige ≥ 4,5:1 para `foreground/background`, `card-foreground/card`, `popover-foreground/popover`, `primary-foreground/primary`, `secondary-foreground/secondary`, `muted-foreground/background`, `accent-foreground/accent`, `destructive`, `warning-foreground/warning` y `sidebar-foreground/sidebar`; además exige `warning/background` ≥ 3:1. Si un par baja, se ajusta solo ese token, nunca el umbral.

Pendiente de referencias de Carlos: espaciado, tono y estilo por pantalla (016f).

## Catálogo

### Button (`components/ui/button.tsx`)

Acciones; para navegación usa `Link`. Variantes reales: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`. Tamaños reales: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`. Por defecto `variant="default"` y `size="default"`. Elige la variante según la jerarquía: `destructive` para borrar, `ghost`/`link` para acciones secundarias, `outline` para acciones alternativas. Tiene `asChild` para ajustes especiales; no lo uses para reemplazar `Link`.

### Card (`components/ui/card.tsx`)

Agrupa un bloque con encabezado y contenido: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardAction`, `CardFooter`. Úsalo para tarjetas y estados vacíos, no como simple contenedor de layout. Si el título debe ser encabezado, mete el `h2`/`h3` dentro de `CardTitle` para conservar el rol; usa `<Text as="h2" variant="heading">` dentro de `CardTitle`.

### Text (`components/text.tsx`)

Tipografía única del proyecto. Las features no ponen `className` en `p`, `h1`-`h6`, `span`, `dt` ni `dd`: usan `<Text variant as>`. Las variantes de título (`title`, `heading`, `section`) usan `font-heading` (Oxanium); el resto hereda Public Sans del `body`. Contrato:

```ts
Text({ as?: "p"|"span"|"h1"|"h2"|"h3"|"h4"|"dt"|"dd", variant?, id?, children }): JSX.Element
```

Por defecto `as="p"` y `variant="body"`. No acepta `className`. Variantes (una sola fuente en `textVariants`, con `cva`):

| Variante  | Clases                                               | Uso                                       |
| --------- | ---------------------------------------------------- | ----------------------------------------- |
| `body`    | sin clases                                           | texto que hereda el estilo del contenedor |
| `eyebrow` | `text-sm font-medium text-muted-foreground`          | rótulos cortos                            |
| `title`   | `font-heading text-3xl font-semibold tracking-tight` | título principal                          |
| `heading` | `font-heading text-xl font-semibold`                 | encabezado de sección grande              |
| `section` | `font-heading text-lg font-semibold`                 | título de bloque                          |
| `strong`  | `text-sm font-semibold`                              | texto destacado                           |
| `muted`   | `text-sm text-muted-foreground`                      | texto secundario                          |
| `value`   | `font-semibold`                                      | valores de un resumen (`dd`)              |
| `error`   | `text-sm text-destructive`                           | errores; `role="alert"` y `aria-live="polite"` |

`as` cambia solo la etiqueta, sin cambiar el estilo: `as="h2"` para títulos, `as="dt"`/`as="dd"` para el resumen de totales. Las clases de layout (gap, margen, padding, `group-data-[collapsible=icon]:hidden`) van en un `div` contenedor, no en el elemento de texto. Si falta una variante, se reporta y la decide el CTO: no se inventa una clase ni se edita shadcn.

### FormField (`components/form-field.tsx`)

Campo reusable con etiqueta, control y error. Contrato:

```ts
FormField({ id, label, hideLabel?, error?, children }): JSX.Element
```

`id` es el del control hijo; `hideLabel` deja la etiqueta como `sr-only` (`labelVariants({ hidden })` con `cva`); `error` se pinta con `<Text variant="error">` bajo el control (ya incluye `role="alert"`). El wrapper `flex flex-col gap-2` vive dentro del compuesto, así que no lo repitas en la feature. Para texto de una sola línea usa `Input`; para texto largo usa `Textarea`; para listas desplegables usa `SelectField`.

### SelectField (`components/select-field.tsx`)

Lista desplegable reusable con etiqueta, opciones y error, sobre `NativeSelect`. Contrato:

```ts
SelectField({ id, label, hideLabel?, error?, value, onValueChange, options, ariaInvalid?, disabled? }): JSX.Element
```

Usa layout de campo (`Label` + control + error con `Text variant="error"`), mantiene `id`, `aria-label`, `aria-invalid` y `disabled` en el select, y fuerza el wrapper del select a ocupar el ancho disponible (`w-full`). `options` recibe `{ value, label }`; el copy sale de la feature. Los controles de totales usan este compuesto.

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
- Las capturas E2E del editor toman el div interior del `ScrollArea` del contenido, no `fullPage`: el `body` ya no hace scroll.

### Mapa de estados de guardado (`features/proposals/lib/editor/save-status.ts`)

`SAVE_STATUS: Record<SaveState, { label, tone, canRetry }>` es la única fuente de la etiqueta, el tono del punto y la posibilidad de reintentar:

| Estado   | Etiqueta  | tono    | canRetry |
| -------- | --------- | ------- | -------- |
| `saved`  | Guardado  | `ok`    | no       |
| `saving` | Guardando | `busy`  | no       |
| `error`  | Error     | `error` | sí       |

`statusDotVariants` (`cva`) pone el color del punto: base `size-2 rounded-full`, con `bg-emerald-600`, `bg-amber-500` y `bg-destructive` por tono. `save-status.tsx` solo destructura `SAVE_STATUS[state]` y pinta: `canRetry && <Button>Reintentar</Button>` y el error con `<Text variant="error">`. El `Record` obliga a cubrir cualquier estado nuevo (p. ej. `loading`) con una línea; `save-status.test.ts` fija las etiquetas exactas, los tonos y que solo `error` permite reintentar.

## Reglas

| Regla                                                                                                      | Cómo se comprueba                                                                      |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Nada de `<button>` html crudo: usa `Button` o el botón del componente ui correspondiente                   | ESLint de 012a/013a                                                                    |
| Sin `className` en `<Button>`: usa `variant` y `size`                                                      | ESLint de 012a/013a                                                                    |
| `className` solo para layout (gap, ancho, margen), nunca para cambiar el aspecto de un componente estándar | Norma 4 abajo                                                                          |
| Si falta una variante, se reporta y la decide el CTO; no se inventa una clase ni se edita shadcn           | Revisión del PR                                                                        |
| Toda tabla usa `DataTable`                                                                                 | Veto de imports en `web/eslint.config.mjs` + `structure.test.ts`                       |
| Toda confirmación usa `ConfirmDialog`                                                                      | Veto de imports en `web/eslint.config.mjs`                                             |
| `fetch` y `XMLHttpRequest` solo en `features/*/api/` y `src/lib/api-request.ts`                            | `apiLocal/no-raw-fetch` (`web/eslint/api-rules.mjs`) + `web/eslint/api-rules.test.mjs` |
| Enlaces internos con `Link` de `next/link`, nunca `<a>` ni `<Button>` como navegación                      | Revisión del PR                                                                        |
| Formato con Prettier (printWidth 100): `pnpm format` / `pnpm format:check`                                 | `format:check` dentro de `check`                                                       |
| Compuestos propios con test; `features/*/components/` solo pinta                                           | Vitest + ESLint + revisión                                                             |

## Normas

Las once normas del proyecto, con su candado. Los selectores y la configuración viven en `web/eslint/design-rules.mjs`; `web/eslint.config.mjs` los aplica a `src/**/*.tsx` salvo `src/components/ui/**`. Cada norma tiene casos malos y buenos en `web/eslint/design-rules.test.mjs` y `web/eslint/feature-rules.test.mjs` (con `Linter` de ESLint), que corren dentro de `pnpm test` y de `pnpm check`. `pnpm lint` usa `--max-warnings=0`: no hay `eslint-disable`, excepciones ni umbrales relajados.

| #   | Norma                                                                                                                                                                                             | Candado                                                                                                                                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Destructuración: lo que devuelve un hook y las props se destructuran; ningún objeto se lee como `obj.x` más de 3 veces por binding y scope                                                        | `react/destructuring-assignment: ["error", "always"]` + selector `VariableDeclarator > CallExpression.init[callee.name=/^use[A-Z]/]` + `local/no-repeated-member-access` (`max: 3`; no cuenta imports ni llamadas a método)                                     |
| 2   | Nada de html crudo si hay componente shadcn: sin `<select>`, `<option>`, `<label>`, `<input>`, `<textarea>`, `<button>`                                                                           | Selector `JSXOpeningElement[name.name=/^(select\\                                                                                                                                                                                                               | option\\                                                                                                                    | optgroup\\                                              | label\\ | input\\                                       | textarea)$/]`(más los selectores de`<button>`y`Button className` de 012a) |
| 3   | Sin ternarios que pinten JSX (`cond ? <A/> : <B/>` o `cond ? <A/> : null`): subcomponente con early return o `{cond && <A />}`; sin ternarios anidados. Sí se permite un ternario de texto simple | Selector `JSXExpressionContainer > ConditionalExpression` con `consequent`/`alternate` JSX + `no-nested-ternary`                                                                                                                                                |
| 4   | Sin lógica en `className` (ternarios, `+`, template literals, `&&`, condiciones dentro de `cn()`): usa `cva` o un mapa estado→clase                                                               | Selectores `JSXAttribute[name.name='className'] > JSXExpressionContainer > :matches(ConditionalExpression, BinaryExpression, TemplateLiteral, LogicalExpression)` y `... CallExpression[callee.name='cn'] > :matches(ConditionalExpression, LogicalExpression)` |
| 5   | Los componentes de `features/*/components/` solo pintan: complejidad máxima 5 por función; cálculos y decisiones en un hook o en `lib/` con test                                                  | `complexity: ["error", 5]` en `src/features/*/components/**/*.tsx`                                                                                                                                                                                              |
| 6   | Tipografía solo con `<Text variant as>`: sin `className` en `p`, `h1`-`h6`, `span`, `dt` ni `dd`. Los errores son `<Text variant="error">`                                                        | Selector `JSXOpeningElement[name.name=/^(p\\                                                                                                                                                                                                                    | h[1-6]\\                                                                                                                    | span\\                                                  | dt\\    | dd)$/] > JSXAttribute[name.name='className']` |
| 7   | Tipos y helpers: en componentes solo el componente y su `Props` local no exportada; dominio/exportados en `types.ts`, auxiliares en `lib/` con test o hook, constantes y mapas en `lib/` o copy   | `typesHelpersSyntax` + `web/eslint/feature-rules.test.mjs`                                                                                                                                                                                                      |
| 8   | Textos visibles desde copy: `src/shared/copy/copy.ts` (`commonCopy`) y `features/<f>/lib/copy/<área>.ts` (auth: `features/auth/lib/copy/auth-copy.ts`); repetido entre archivos → common                       | `copySyntax` + `web/src/shared/copy/copy.test.ts`                                                                                                                                                                                                                       |
| 9   | Solo pinta: sin `if`, ternarios, `                                                                                                                                                                |                                                                                                                                                                                                                                                                 | `, `??`, funciones dentro ni handlers con lógica; estado de vista en `lib/`y mapa`Record<Estado, Componente>`con`StateView` | `viewStateSyntax` + `web/eslint/feature-rules.test.mjs` |
| 10  | Carga con Skeleton: `fallback` de `Suspense` es `*Skeleton`; nada de «Cargando…» ni `animate-pulse` a mano                                                                                        | `skeletonSyntax` + `web/eslint/feature-rules.test.mjs`                                                                                                                                                                                                          |
| 11  | Estructura por áreas y alias: `components/<área>/archivo.tsx`, `@/features/…` entre carpetas, `./` dentro, nunca `../` en producción, sin barriles `index.ts`                                     | `structure.test.ts` extendido + `noParentImportsPattern` + `web/eslint/feature-rules.test.mjs`                                                                                                                                                                  |

Las normas 7-11 se comprueban con `web/eslint/feature-rules.test.mjs` (11 tests), `web/src/shared/copy/copy.test.ts` (9 tests) y `web/src/structure.test.ts` (10 tests); corren dentro de `pnpm test` y `pnpm check`. `designSyntax` incorpora `skeletonSyntax` y se repite en los bloques de `features/*/components` y `src/app` porque un bloque posterior reemplaza `no-restricted-syntax`; `noParentImportsPattern` se restaura en tests y e2e. `pnpm lint` usa `--max-warnings=0`: sin excepciones ni umbrales relajados.

La norma 3 es más estricta en `features/*/components`: allí no vale ningún ternario, ni siquiera de texto (norma 9). El estado se calcula fuera y el componente solo pinta.

El árbol de una feature es `features/<feature>/components/<área>/archivo.tsx`; en proposals las áreas son `workspace/`, `sidebar/`, `editor/`, `items/`, `totals/`, `trial/` y `session/`. Si una `components/` tiene subcarpetas, no quedan `.tsx` sueltos en la raíz; sin subcarpetas, máximo 3 sueltos; cada área, máximo 8 archivos que no sean tests; prohibidos `index.ts`/`index.tsx`. Quedan fuera de la norma 7 las excepciones fijas `build*Columns` y los mapas `*Views`. Los compuestos compartidos en `src/components/*.tsx` pueden exportar sus tipos y variantes porque son la API del design system.

## Cómo testear un compuesto

Escribe `componente.test.ts` junto al componente con `createElement` y `renderToStaticMarkup` de `react-dom/server`. Comprueba el HTML estático: `for`/`id`, roles como `alert`, texto visible y clases de accesibilidad como `sr-only`. No hace falta montar un DOM. Vitest descubre `src/**/*.test.ts` y `eslint/**/*.test.mjs`; se corre con `corepack pnpm --dir web test`.

## Pendientes conocidos

Ninguno de componentes ni de tema: los tres pendientes del Paso 12 quedaron resueltos (los totales usan `NativeSelect`, la tabla de ítems usa `DataTable` y el borrado usa `ConfirmDialog`) y el tema mist con `warning` y fuentes quedó cubierto en «Tema y tokens». Sigue abierta solo la nota de referencias de Carlos de esa sección (016f).
