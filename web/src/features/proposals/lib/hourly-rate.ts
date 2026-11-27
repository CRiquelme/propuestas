export const INVALID_HOURLY_RATE_MESSAGE =
  "El valor hora debe ser un entero positivo antes de guardar.";

export function isValidHourlyRate(value: string): boolean {
  return /^[0-9]+$/.test(value) && Number(value) > 0;
}
