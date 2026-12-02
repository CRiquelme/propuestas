export function ariaInvalid(invalid: boolean): true | undefined {
  if (!invalid) return undefined;
  return true;
}
