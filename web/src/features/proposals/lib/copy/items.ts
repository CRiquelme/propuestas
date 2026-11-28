export const itemsCopy = {
  heading: "Ítems",
  add: "Añadir ítem",
  total: "Total de ítems",
  columns: { work: "Trabajo", hours: "Horas", rate: "Valor hora", cost: "Costo", remove: "Quitar" },
  remove: "Quitar ítem",
  removeLabel: (work: string | null): string => `Quitar ítem: ${work?.trim() || "sin descripción"}`,
} as const;
