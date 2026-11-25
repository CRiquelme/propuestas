# Mejoras de frontend (deuda técnica)

Lista viva, fuera del roadmap. Se atiende en la pasada de refactor al cerrar cada issue, sin cambiar comportamiento y con `pnpm check` en verde. Lo que toque el issue en curso se puede pedir en su revisión antes del merge.

## Pendientes

2. **Reorganizar la estructura y adoptar TanStack Query** ([plan del refactor 2](refactor-2-plan.md)).
   - En la feature de propuestas, quitar prefijos redundantes y separar components/, hooks/ y lib/ con tests junto a la lógica pura; conservar api.ts en la raíz.
   - En Laravel, extraer la orquestación transaccional de ProposalController a un servicio pequeño y conservar la estructura HTTP, Domain, Models y tests.
   - Usar useQuery para lecturas y useMutation para escrituras, manteniendo SerializedSaveQueue, proposalRef y el control de revisión para guardar en serie y descartar respuestas viejas.
   - Es una decisión de arquitectura y agrega una dependencia: hacerlo en un refactor dedicado, sin mezclarlo con una feature.

## Hechas

- **Separar `proposal-editor.tsx`**: acceso tipado a la API en `api.ts`, autoguardado en `use-proposal-autosave.ts` y vistas en `ProposalHeader`, `ProposalItemsTable` y `SaveStatus`.
- **Sacar `formatCurrency`** a `web/src/lib/format.ts` y cubrir CLP sin decimales y separadores de miles con Vitest.
- **Documentar reglas de frontend** en `AGENTS.md`: responsabilidades por archivo, capa API, utilidades probadas, idioma, shadcn y DRY.
- **Liberar la cola de guardado** en `finally` para permitir el siguiente guardado tras un rechazo; cubierto por Vitest.
- **Mostrar ítems en tabla editable** con columnas Trabajo, Horas, Valor hora, Costo y Quitar, más fila Total.
