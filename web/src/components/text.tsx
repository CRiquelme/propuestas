import { cva, type VariantProps } from "class-variance-authority";
import type { JSX, ReactNode } from "react";

// Tipografía única del proyecto. Las features no ponen className en p, h1-h6, span, dt ni dd:
// usan <Text variant=... as=...>. Si falta una variante, se reporta; no se agrega className.
export const textVariants = cva("", {
  variants: {
    variant: {
      body: "",
      eyebrow: "text-sm font-medium text-muted-foreground",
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

export type TextVariant = NonNullable<VariantProps<typeof textVariants>["variant"]>;
export type TextElement = "p" | "span" | "h1" | "h2" | "h3" | "h4" | "dt" | "dd";

export type TextProps = {
  as?: TextElement;
  variant?: TextVariant;
  id?: string;
  children: ReactNode;
};

export function Text({ as: Tag = "p", variant = "body", id, children }: TextProps): JSX.Element {
  const role = variant === "error" ? "alert" : undefined;
  const ariaLive = variant === "error" ? "polite" : undefined;
  return (
    <Tag id={id} role={role} aria-live={ariaLive} className={textVariants({ variant })}>
      {children}
    </Tag>
  );
}
