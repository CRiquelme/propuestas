import { parseClpInteger } from "@/shared/format/format";

export const INVALID_HOURLY_RATE_MESSAGE =
  "El valor hora debe ser un entero positivo antes de guardar.";

export function isValidHourlyRate(value: string): boolean {
  const amount = parseClpInteger(value);
  return amount !== null && amount > 0;
}
