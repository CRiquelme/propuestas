import type { JSX, ReactNode } from "react";
import { Label } from "@/components/ui/label";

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
      <Label htmlFor={id} className={hideLabel ? "sr-only" : undefined}>
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
