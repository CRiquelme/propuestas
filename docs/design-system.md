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

Agrupa un bloque con encabezado y contenido: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardAction`, `CardFooter`. Úsalo para tarjetas y estados vacíos, no como simple contenedor de layout. Si el título debe ser encabezado, mete el `h2`/`h3` dentro de `CardTitle` para conservar el rol.

### FormField (`components/form-field.tsx`)

Campo reusable con etiqueta, control y error. Contrato:

```ts
FormField({ id, label, hideLabel?, error?, children }): JSX.Element
```

`id` es el del control hijo; `hideLabel` deja la etiqueta como `sr-only`; `error` se pinta en un `<p role="alert">` bajo el control. El wrapper `flex flex-col gap-2` vive dentro del compuesto, así que no lo repitas en la feature. Para texto de una sola línea usa `Input`; para texto largo usa `Textarea`.

### DataTable (`components/data-table.tsx`, 012b)

Tablas de datos, con celdas, alineación, pie y mensaje de vacío. Contrato (documentado, aún sin implementar):

```ts
DataTable<Row>({ columns: {id, header, cell(row), align?: "start"|"end"}[], rows, getRowKey, footer?: Partial<Record<id, ReactNode>>, emptyMessage? })
```

### ConfirmDialog (`components/confirm-dialog.tsx`, 012c)

Confirmaciones antes de acciones irreversibles. Contrato (documentado, aún sin implementar):

```ts
ConfirmDialog({ trigger, title, description, confirmLabel, cancelLabel = "Cancelar", variant?: "default"|"destructive", onConfirm })
```

### Sidebar, Sheet y Tooltip (`components/ui/`)

- `Sidebar` con `SidebarProvider`, `SidebarInset`, `SidebarHeader`, `SidebarContent`, `SidebarFooter` y `SidebarMenu*`: navegación lateral de la app; el botón móvil sale de `SidebarTrigger`.
- `Sheet` con `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle` y `SheetDescription`: panel lateral modal para tareas que no merecen una página.
- `Tooltip` con `TooltipProvider`, `TooltipTrigger` y `TooltipContent`: ayuda corta al pasar el cursor o enfocar; nunca información indispensable.

## Reglas

| Regla                                                                                                      | Cómo se comprueba                          |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Nada de `<button>` html crudo: usa `Button` o el botón del componente ui correspondiente                   | ESLint de 012a                             |
| Sin `className` en `<Button>`: usa `variant` y `size`                                                      | ESLint de 012a                             |
| `className` solo para layout (gap, ancho, margen), nunca para cambiar el aspecto de un componente estándar | Revisión; ESLint de 012a para `Button`     |
| Si falta una variante, se reporta y la decide el CTO; no se inventa una clase ni se edita shadcn           | Revisión del PR                            |
| Toda tabla usa `DataTable`                                                                                 | ESLint de imports que suma la coordinadora |
| Toda confirmación usa `ConfirmDialog`                                                                      | ESLint de imports que suma la coordinadora |
| Enlaces internos con `Link` de `next/link`, nunca `<a>` ni `<Button>` como navegación                      | Revisión del PR                            |
| Formato con Prettier (printWidth 100): `pnpm format` / `pnpm format:check`                                 | `format:check` dentro de `check` (012a)    |
| Compuestos propios con test; `features/*/components/` solo pinta                                           | Vitest + ESLint + revisión                 |

## Cómo testear un compuesto

Escribe `componente.test.ts` junto al componente con `createElement` y `renderToStaticMarkup` de `react-dom/server`. Comprueba el HTML estático: `for`/`id`, roles como `alert`, texto visible y clases de accesibilidad como `sr-only`. No hace falta montar un DOM. Vitest descubre `src/**/*.test.ts`; se corre con `corepack pnpm --dir web test`.

## Pendientes conocidos

- `totals-panel.tsx` usa `<select>` nativos; no hay componente `Select` en `components/ui/` todavía.
- `items-table.tsx` usa `Table` de shadcn a mano; migrar a `DataTable` cuando llegue 012b.
- `editor.tsx` arma la confirmación de borrado con `AlertDialog`; migrar a `ConfirmDialog` cuando llegue 012c.
