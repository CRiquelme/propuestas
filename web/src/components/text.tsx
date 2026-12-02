import type { TextProps } from "@/types";
import { cva } from "class-variance-authority";
import type { JSX } from "react";

// Tipografía única del proyecto. Las features no ponen className en p, h1-h6, span, dt ni dd:
// usan <Text variant=... as=...>. Si falta una variante, se reporta; no se agrega className.
export const textVariants = cva("", {
  variants: {
    variant: {
      body: "",
      title: "font-heading text-2xl font-semibold tracking-tight",
      heading: "font-heading text-xl font-semibold",
      section: "font-heading text-lg font-semibold",
      strong: "text-sm font-semibold",
      muted: "text-sm text-muted-foreground",
      value: "font-semibold",
      error: "text-sm text-destructive",
    },
  },
  defaultVariants: { variant: "body" },
});

export function Text({
  as: Tag = "p",
  variant = "body",
  id,
  children,
  "aria-hidden": ariaHidden,
}: TextProps): JSX.Element {
  const hidden = ariaHidden === true || ariaHidden === "true";
  const role = variant === "error" && !hidden ? "alert" : undefined;
  const ariaLive = variant === "error" && !hidden ? "polite" : undefined;
  return (
    <Tag
      id={id}
      role={role}
      aria-live={ariaLive}
      aria-hidden={ariaHidden}
      className={textVariants({ variant })}
    >
      {children}
    </Tag>
  );
}
