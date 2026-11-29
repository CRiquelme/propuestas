import { FormField } from "@/components/form-field";
import { Input } from "@/components/ui/input";

type Props = { label: string };

export function AuthNameField({ label }: Props) {
  return (
    <FormField id="name" label={label}>
      <Input id="name" name="name" autoComplete="name" required maxLength={255} />
    </FormField>
  );
}
