import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./confirm-dialog";

describe("ConfirmDialog", () => {
  it("renderiza el trigger en el HTML del servidor", () => {
    const html = renderToStaticMarkup(
      createElement(ConfirmDialog, {
        trigger: createElement(
          Button,
          { type: "button", variant: "destructive" },
          "Eliminar propuesta",
        ),
        title: "¿Eliminar esta propuesta?",
        description: "Esta acción no se puede deshacer.",
        confirmLabel: "Eliminar",
        variant: "destructive",
        onConfirm: () => {},
      }),
    );

    expect(html).toContain("Eliminar propuesta");
    expect(html).toContain("data-slot");
    expect(html).toContain("button");
  });
});
