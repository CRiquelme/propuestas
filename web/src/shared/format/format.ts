export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Extrae un entero CLP desde dígitos crudos o texto formateado (`$20.000`, `20.000`, `20000`). */
export function parseClpInteger(value: string): number | null {
  const digits = value.replace(/\D/g, "");
  if (digits === "") return null;
  const amount = Number(digits);
  return Number.isSafeInteger(amount) ? amount : null;
}
