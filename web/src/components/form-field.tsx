import { cva } from "class-variance-authority";
import type { JSX, ReactNode } from "react";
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

export type FormFieldProps = {
  id: string;
  label: string;
  hideLabel?: boolean;
  error?: string | null;
  children: ReactNode;
};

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
