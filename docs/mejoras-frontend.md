# Mejoras de frontend (deuda técnica)

Lista viva, fuera del roadmap. Se atiende en la pasada de refactor al cerrar cada issue, sin cambiar comportamiento y con `corepack pnpm check` en verde. Lo que toque el issue en curso se puede pedir en su revisión antes del merge.

## Pendientes

- Extraer la validación del valor hora (entero positivo), repetida tres veces en `hooks/use-autosave.ts`, a una función en `lib/` con su test en Vitest.

## Hechas

- **Reorganizar la feature de propuestas**: movimientos con `git mv`; lógica pura y tests en `features/proposals/lib/`, vistas en `components/`, autosave y consultas en `hooks/`, y contratos en `types.ts`.
- **Adoptar TanStack Query** ([plan del refactor 2](refactor-2-plan.md)): `useQuery` recibe los datos iniciales del servidor; `useMutation` coordina escrituras y las actualizaciones confirmadas de caché. Se fijó `@tanstack/react-query@5.108.4` sin dependencias de prueba adicionales.
- **Serializar el autoguardado** con `SerializedSaveQueue`; conservar `proposalRef` como borrador actual y descartar respuestas de revisiones viejas. Vitest cubre rechazo, cola serial y edición concurrente con alta de ítem; Playwright cubre error sin pérdida del texto.
- **Extraer la orquestación de Laravel** a `api/app/Services/ProposalService.php`, manteniendo el controlador como adaptador HTTP y el contrato existente.
- **Sacar `formatCurrency`** a `web/src/lib/format.ts` y cubrir CLP sin decimales y separadores de miles con Vitest.
- **Mostrar ítems en una tabla editable** con columnas Trabajo, Horas, Valor hora, Costo y Quitar, más fila Total.
