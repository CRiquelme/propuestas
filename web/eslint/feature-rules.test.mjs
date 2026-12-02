import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";
import {
  copySyntax,
  noParentImportsPattern,
  skeletonSyntax,
  typesHelpersSyntax,
  viewStateSyntax,
} from "./feature-rules.mjs";

const parserOptions = {
  ecmaFeatures: { jsx: true },
  ecmaVersion: "latest",
  sourceType: "module",
};
const languageOptions = { parser: tseslint.parser, parserOptions };

function config(...syntaxes) {
  return [
    {
      files: ["**/*.tsx"],
      languageOptions,
      rules: { "no-restricted-syntax": ["error", ...syntaxes.flat()] },
    },
  ];
}

const linter = new Linter();

function messages(code, syntaxes) {
  return linter
    .verify(code, config(syntaxes), "src/features/proposals/components/widget.tsx")
    .map((message) => message.message);
}

function flagged(code, syntaxes) {
  return messages(code, syntaxes).length > 0;
}

describe("punto 1: tipos, funciones y constantes fuera del componente", () => {
  const rules = typesHelpersSyntax;
  it("ya no valida type/interface aquí: eso lo cubre no-types-outside-central", () => {
    expect(
      flagged('type EditableField = "a" | "b"; export function W() { return <div />; }', rules),
    ).toBe(false);
    expect(flagged("interface Option { value: string }", rules)).toBe(false);
    expect(flagged("export type Props = { a: string };", rules)).toBe(false);
  });

  it("marca funciones auxiliares y deja pasar componentes y build*Columns", () => {
    expect(flagged("function fieldValue(v) { return v; }", rules)).toBe(true);
    expect(flagged("export function formatTitle(v) { return v; }", rules)).toBe(true);
    expect(flagged("const fieldValue = (v) => v;", rules)).toBe(true);
    expect(flagged("export function Widget() { return <div />; }", rules)).toBe(false);
    expect(flagged("export const Widget = () => <div />;", rules)).toBe(false);
    expect(flagged("export function buildItemColumns() { return []; }", rules)).toBe(false);
  });

  it("marca constantes y mapas del módulo, no las variables dentro del componente", () => {
    expect(flagged('const options = [{ value: "a" }];', rules)).toBe(true);
    expect(flagged('export const TEXT = "hola";', rules)).toBe(true);
    expect(
      flagged("export function W() { const rows = []; return <div>{rows}</div>; }", rules),
    ).toBe(false);
  });

  it("deja pasar el mapa de vistas (*Views) y marca otros mapas", () => {
    expect(flagged("const workspaceViews = { loading: Loading, ready: Ready };", rules)).toBe(
      false,
    );
    expect(flagged("const workspaceStates = { loading: Loading, ready: Ready };", rules)).toBe(
      true,
    );
  });
});

describe("punto 2: textos visibles en el copy", () => {
  const rules = copySyntax;
  it("marca texto suelto, atributos de texto, literales y plantillas", () => {
    expect(flagged("<Text>Añadir ítem</Text>", rules)).toBe(true);
    expect(flagged('<Button aria-label="Cerrar">x</Button>', rules)).toBe(true);
    expect(flagged('<FormField label="Correo" />', rules)).toBe(true);
    expect(flagged('<Input aria-label={"Quitar: " + name} />', rules)).toBe(true);
    expect(flagged('<Text>{open ? "Ocultar" : "Mostrar"}</Text>', rules)).toBe(true);
    expect(flagged('<Text>{"Hola"}</Text>', rules)).toBe(true);
    expect(flagged("<Text>{`IVA (${rate}%)`}</Text>", rules)).toBe(true);
  });

  it("deja pasar copy, separadores y atributos que no son texto", () => {
    expect(flagged("<Text>{messages.proposals.items.add}</Text>", rules)).toBe(false);
    expect(flagged("<FormField label={messages.common.email} />", rules)).toBe(false);
    expect(flagged("<span>·</span>", rules)).toBe(false);
    expect(flagged('<Input type="email" id="email" autoComplete="email" />', rules)).toBe(false);
    expect(flagged('<Button variant="outline" size="sm" />', rules)).toBe(false);
    expect(
      flagged('<div className="flex gap-2"><Text variant="muted">{copy.a}</Text></div>', rules),
    ).toBe(false);
  });
});

describe("punto 3: el componente solo pinta", () => {
  const rules = viewStateSyntax;
  it("marca if, ternarios de valor, || y ??, funciones internas y handlers con lógica", () => {
    expect(
      flagged("export function W() { if (loading) return <div />; return <p />; }", rules),
    ).toBe(true);
    expect(flagged("export function W() { return <p>{a}</p>; } const x = a ? 1 : 2;", rules)).toBe(
      true,
    );
    expect(flagged('export function W() { return <p>{a ? "x" : "y"}</p>; }', rules)).toBe(true);
    expect(flagged("export function W({ v }) { return <p>{v ?? ''}</p>; }", rules)).toBe(true);
    expect(flagged("export function W({ v }) { return <p>{v || 'x'}</p>; }", rules)).toBe(true);
    expect(
      flagged("export function W() { function go() {} return <p onClick={go} />; }", rules),
    ).toBe(true);
    expect(
      flagged("export function W() { const go = () => 1; return <p onClick={go} />; }", rules),
    ).toBe(true);
    expect(
      flagged("export function W() { return <p onClick={() => { a(); b(); }} />; }", rules),
    ).toBe(true);
    expect(
      flagged("export function W() { return <p onClick={() => { if (a) b(); }} />; }", rules),
    ).toBe(true);
  });

  it("deja pasar mapa de vistas, &&, ternario JSX exclusivo y handlers de una sola llamada", () => {
    expect(
      flagged(
        "export function W({ view, p }) { const V = views[view]; return <V {...p} />; }",
        rules,
      ),
    ).toBe(false);
    expect(
      flagged("export function W({ show }) { return <div>{show && <p />}</div>; }", rules),
    ).toBe(false);
    expect(
      flagged(
        "export function W({ editing }) { return <div>{editing ? <A /> : <B />}</div>; }",
        rules,
      ),
    ).toBe(false);
    expect(
      flagged(
        "export function W({ onSave }) { return <p onClick={() => { onSave(); }} />; }",
        rules,
      ),
    ).toBe(false);
  });
});

describe("punto 4: carga con Skeleton", () => {
  const rules = skeletonSyntax;
  it("marca fallback de texto, de main, null y animate-pulse a mano", () => {
    expect(flagged("<Suspense fallback={<main>Cargando…</main>} />", rules)).toBe(true);
    expect(flagged("<Suspense fallback={null} />", rules)).toBe(true);
    expect(flagged('<div className="animate-pulse h-4" />', rules)).toBe(true);
  });

  it("deja pasar fallback con un *Skeleton y el propio Skeleton", () => {
    expect(flagged("<Suspense fallback={<WorkspaceSkeleton />} />", rules)).toBe(false);
    expect(flagged('<Skeleton className="h-4 w-full" />', rules)).toBe(false);
  });
});

describe("punto 5: sin imports con ../", () => {
  const importConfig = [
    {
      files: ["**/*.ts"],
      languageOptions,
      rules: {
        "no-restricted-imports": ["error", { patterns: [noParentImportsPattern] }],
      },
    },
  ];
  const run = (code) => linter.verify(code, importConfig, "src/features/proposals/lib/widget.ts");

  it("marca ../ y ../../ y deja pasar ./ y el alias @/", () => {
    expect(run('import { a } from "../types";')).toHaveLength(1);
    expect(run('import { a } from "../../lib/x";')).toHaveLength(1);
    expect(run('import { a } from "./items";')).toHaveLength(0);
    expect(run('import { a } from "@/features/proposals/types";')).toHaveLength(0);
  });
});
