import type { FormFieldProps } from "@/types";
import { cva } from "class-variance-authority";
import type { JSX } from "react";
import { Text } from "@/components/text";
import { Label } from "@/components/ui/label";

const labelVariants = cva("", {
  variants: {
    hidden: {
      true: "sr-only",
      false: "",
    },
  },
  defaultVariants: { hidden: false },
});

export function FormField({
  id,
  label,
  hideLabel = false,
  error,
  children,
}: FormFieldProps): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className={labelVariants({ hidden: hideLabel })}>
        {label}
      </Label>
      {children}
      {error && <Text variant="error">{error}</Text>}
    </div>
  );
}
