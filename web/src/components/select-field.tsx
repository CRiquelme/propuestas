import { cva } from "class-variance-authority";
import type { JSX } from "react";
import { Text } from "@/components/text";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

const labelVariants = cva("", {
  variants: {
    hidden: {
      true: "sr-only",
      false: "",
    },
  },
  defaultVariants: { hidden: false },
});

const selectWrapperVariants = cva(
  "w-full [&_[data-slot=native-select-wrapper]]:w-full [&_select]:text-base [&_select]:md:text-sm",
  {
    variants: {
      invalid: {
        true: "",
        false: "",
      },
    },
    defaultVariants: { invalid: false },
  },
);

export type SelectFieldOption = {
  value: string | number;
  label: string | number;
};

export type SelectFieldProps = {
  id: string;
  label: string;
  hideLabel?: boolean;
  error?: string | null;
  value: string | number;
  onValueChange: (value: string) => void;
  options: readonly SelectFieldOption[];
  ariaInvalid?: boolean;
  disabled?: boolean;
};

export function SelectField({
  id,
  label,
  hideLabel = false,
  error,
  value,
  onValueChange,
  options,
  ariaInvalid,
  disabled,
}: SelectFieldProps): JSX.Element {
  const invalid = ariaInvalid === true;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className={labelVariants({ hidden: hideLabel })}>
        {label}
      </Label>
      <div className={selectWrapperVariants({ invalid })}>
        <NativeSelect
          id={id}
          aria-label={label}
          aria-invalid={invalid || undefined}
          value={value}
          disabled={disabled}
          onChange={(event) => {
            onValueChange(event.currentTarget.value);
          }}
        >
          {options.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {error && <Text variant="error">{error}</Text>}
    </div>
  );
}
