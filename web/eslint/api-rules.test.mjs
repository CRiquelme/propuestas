import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { apiLocal } from "./api-rules.mjs";

const config = [
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { apiLocal },
    rules: { "apiLocal/no-raw-fetch": "error" },
  },
];

const linter = new Linter();

function mensajes(code, filename) {
  return linter.verify(code, config, filename).map((message) => message.message);
}

describe("fetch y XMLHttpRequest solo en la capa api", () => {
  it("marca fetch suelto en componentes, hooks, lib y app", () => {
    expect(
      mensajes("fetch('/api/x');", "src/features/proposals/components/widget.tsx"),
    ).toHaveLength(1);
    expect(
      mensajes("window.fetch('/api/x');", "src/features/proposals/hooks/use-x.ts"),
    ).toHaveLength(1);
    expect(mensajes("globalThis.fetch('/api/x');", "src/app/page.tsx")).toHaveLength(1);
    expect(mensajes("new XMLHttpRequest();", "src/lib/format.ts")).toHaveLength(1);
  });

  it("marca fetch suelto cuando ESLint entrega la ruta absoluta", () => {
    const absoluto = `${process.cwd().replace(/\\/g, "/")}/src/features/proposals/components/widget.tsx`;
    expect(mensajes("fetch('/api/x');", absoluto)).toHaveLength(1);
  });

  it("deja pasar api de feature, api-request.ts y archivos fuera de src", () => {
    expect(mensajes("fetch('/api/x');", "src/features/proposals/api/index.ts")).toHaveLength(0);
    expect(mensajes("new XMLHttpRequest();", "src/features/auth/api/index.ts")).toHaveLength(0);
    expect(mensajes("fetch(url);", "src/lib/api-request.ts")).toHaveLength(0);
    expect(mensajes("fetch('/api/x');", "e2e/home.spec.ts")).toHaveLength(0);
  });
});
