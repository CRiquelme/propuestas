# Mejoras de frontend (deuda técnica)

Lista viva, fuera del roadmap. Se atiende en la pasada de refactor al cerrar cada issue, sin cambiar comportamiento y con `pnpm check` en verde. Lo que toque el issue en curso se puede pedir en su revisión antes del merge.

## Pendientes

2. **Adoptar TanStack Query** para lecturas y escrituras.
   - `useQuery` para cargar la propuesta y `useMutation` para guardar.
   - Ayuda con la carrera del autoguardado (mutaciones en serie, cancelar o descartar las viejas), el caché y los estados de carga y error.
   - Es una dependencia nueva y una decisión de arquitectura: hacerlo en un issue o refactor dedicado, no mezclado con una feature.

## Hechas

- **Separar `proposal-editor.tsx`**: acceso tipado a la API en `api.ts`, autoguardado en `use-proposal-autosave.ts` y vistas en `ProposalHeader`, `ProposalItemsTable` y `SaveStatus`.
- **Sacar `formatCurrency`** a `web/src/lib/format.ts` y cubrir CLP sin decimales y separadores de miles con Vitest.
- **Documentar reglas de frontend** en `AGENTS.md`: responsabilidades por archivo, capa API, utilidades probadas, idioma, shadcn y DRY.
- **Liberar la cola de guardado** en `finally` para permitir el siguiente guardado tras un rechazo; cubierto por Vitest.
- **Mostrar ítems en tabla editable** con columnas Trabajo, Horas, Valor hora, Costo y Quitar, más fila Total.
