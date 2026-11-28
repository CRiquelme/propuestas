export const totalsCopy = {
  heading: "Totales",
  documentType: { label: "Tipo de documento", invoice: "Factura", receipt: "Boleta de honorarios" },
  amountBasis: {
    label: "Base del monto",
    net: "Neto",
    total: "Total con IVA",
    gross: "Bruto",
    liquid: "Líquido",
  },
  taxYear: "Año de tasas",
  rows: {
    net: "Neto",
    total: "Total",
    gross: "Bruto",
    liquid: "Líquido",
    vat: (percent: string): string => `IVA (${percent}%)`,
    withholding: (percent: string): string => `Retención (${percent}%)`,
  },
} as const;
