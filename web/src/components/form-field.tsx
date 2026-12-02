import type { FormFieldControlProps, FormFieldProps } from "@/types";
import { cva } from "class-variance-authority";
import type { JSX } from "react";
import { Text } from "@/components/text";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

const labelVariants = cva("", {
  variants: {
    hidden: {
      true: "sr-only",
      false: "",
    },
    invalid: {
      true: "text-destructive",
      false: "",
    },
  },
  defaultVariants: { hidden: false, invalid: false },
});

export function FormField({
  id,
  label,
  hideLabel = false,
  required = false,
  error,
  children,
}: FormFieldProps): JSX.Element {
  const invalid = Boolean(error);
  const errorId = id + "-error";
  const control: FormFieldControlProps = invalid
    ? { invalid: true, describedBy: errorId }
    : { invalid: false };
  const content = typeof children === "function" ? children(control) : children;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className={cn(labelVariants({ hidden: hideLabel, invalid }))}>
        {label}
        {required && (
          <Text as="span" variant="error" aria-hidden="true">
            *
          </Text>
        )}
      </Label>
      {content}
      {error && (
        <Text variant="error" id={errorId}>
          {error}
        </Text>
      )}
    </div>
  );
}
