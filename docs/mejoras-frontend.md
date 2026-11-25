# Mejoras de frontend (deuda técnica)

Lista viva, fuera del roadmap. Se atiende en la pasada de refactor al cerrar cada issue, sin cambiar comportamiento y con `pnpm check` en verde. Lo que toque el issue en curso se puede pedir en su revisión antes del merge.

## Pendientes

1. **Separar `proposal-editor.tsx`** (`web/src/features/proposals/`).
   Hoy mezcla UI, estado, autoguardado y llamadas al API. Propuesta:
   - `api.ts`: funciones de fetch tipadas (getProposal, createProposal, updateProposal).
   - `use-proposal-autosave.ts`: hook con debounce y guardados serializados.
   - Componentes chicos y presentacionales: `ProposalHeader`, `ProposalItemRow`, `SaveStatus`.
   - `proposal-editor.tsx` queda como composición.

2. **Adoptar TanStack Query** para lecturas y escrituras.
   - `useQuery` para cargar la propuesta y `useMutation` para guardar.
   - Ayuda con la carrera del autoguardado (mutaciones en serie, cancelar o descartar las viejas), el caché y los estados de carga y error.
   - Es una dependencia nueva y una decisión de arquitectura: hacerlo en un issue o refactor dedicado, no mezclado con una feature.

3. **Sacar utilidades compartidas**, como `formatCurrency`, a `web/src/lib/format.ts`, con tests de Vitest (CLP sin decimales, separador de miles).

4. **Buenas prácticas de clean code y patrones.** Acordar reglas cortas y anotarlas en `AGENTS.md` para que T3 las siga:
   - Una responsabilidad por archivo; la lógica en hooks y las vistas en componentes.
   - Acceso a datos solo por la capa `api.ts` y TanStack Query, nunca `fetch` suelto en componentes.
   - Utilidades puras en `lib/` con tests.
   - Nombres en inglés en el código y textos de UI en español.
   - No editar `src/components/ui/` (shadcn) a mano.
   - DRY: no duplicar lógica (formatos, cálculo de costo, tipos del API, validaciones). Extraer a `lib/` o a hooks cuando algo se repite, pero sin abstraer antes de tiempo: mejor esperar a la segunda o tercera repetición.

5. proposal-save-queue.ts: limpiar drainPromise en un finally para que la cola no quede trabada si save() lanza

6. Pasar los ítems de tarjetas a una tabla editable en línea con Table de shadcn (ya está en `web/src/components/ui/table.tsx`), con columnas Trabajo, Horas, Valor hora, Costo y Quitar, y una fila de Total. Se hace en la pasada de refactor después del issue 2, fuera del roadmap.

## Hechas

(vacío)
