import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";

type Props = { label: string };

export function AuthPasswordConfirmationField({ label }: Props) {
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
