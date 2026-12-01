import type { AuthNameFieldProps } from "@/types";
import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";

export function AuthNameField({ label }: AuthNameFieldProps) {
  return (
    <FormField id="name" label={label}>
      <Input id="name" name="name" autoComplete="name" required maxLength={255} />
    </FormField>
  );
}
