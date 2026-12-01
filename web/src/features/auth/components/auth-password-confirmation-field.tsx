import type { AuthPasswordConfirmationFieldProps } from "@/types";
import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";

export function AuthPasswordConfirmationField({ label }: AuthPasswordConfirmationFieldProps) {
  return (
    <FormField id="password_confirmation" label={label}>
      <Input
        id="password_confirmation"
        name="password_confirmation"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
    </FormField>
  );
}
