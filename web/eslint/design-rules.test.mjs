import { Linter } from "eslint";
import nextConfig from "eslint-config-next/core-web-vitals";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";
import { designRules, featureComponentRules, local } from "./design-rules.mjs";

const react = nextConfig.find((config) => config.plugins?.react).plugins.react;

const baseConfig = {
  files: ["**/*.tsx"],
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true }, ecmaVersion: "latest", sourceType: "module" },
  },
  plugins: { react, local },
  settings: { react: { version: "19.3" } },
  rules: designRules,
};

const featureConfig = [
  baseConfig,
  { files: ["src/features/*/components/**/*.tsx"], rules: featureComponentRules },
];

const linter = new Linter();
const featureFile = "src/features/proposals/components/widget.tsx";

function lint(code, filename = "ejemplo.tsx", config = [baseConfig]) {
  return linter.verify(code, config, filename);
}

function ids(code, filename, config) {
  return lint(code, filename, config).map((message) => message.ruleId);
}

function messages(code, filename, config) {
  return lint(code, filename, config).map((message) => message.message);
}

describe("norma 1: destructuración y lecturas repetidas", () => {
  it("marca un hook sin destructurar y deja pasar el hook destructurado", () => {
    const malo = "function Editor() { const editor = useEditor(); return <div />; }";
    expect(ids(malo)).toContain("no-restricted-syntax");
    expect(messages(malo)).toContain(
      "Destructura lo que devuelve el hook: const { a, b } = useX().",
    );
    expect(lint("function Editor() { const { a } = useEditor(); return <div>{a}</div>; }")).toEqual(
      [],
    );
  });

  it("marca props sin destructurar y deja pasar props destructuradas", () => {
    expect(ids("function Titulo(props) { return <div>{props.title}</div>; }")).toContain(
      "react/destructuring-assignment",
    );
    expect(lint("function Titulo({ title }) { return <div>{title}</div>; }")).toEqual([]);
  });

  it("marca la cuarta lectura obj.x y deja pasar tres", () => {
    const malo = "const p = getP(); p.a; p.b; p.c; p.d;";
    expect(ids(malo)).toContain("local/no-repeated-member-access");
    expect(messages(malo)).toContain("'p' se lee 4 veces como p.x: destructúralo.");
    expect(lint("const p = getP(); p.a; p.b; p.c;")).toEqual([]);
  });

  it("no cuenta llamadas a método ni imports como lecturas repetidas", () => {
    expect(lint("rates.find(); rates.some(); rates.map(); rates.filter();")).toEqual([]);
    expect(lint('import { p } from "x"; p.a; p.b; p.c; p.d;')).toEqual([]);
  });
});

describe("norma 2: nada de html crudo", () => {
  it("marca select, option, optgroup, label, input y textarea", () => {
    for (const tag of ["select", "option", "optgroup", "label", "input", "textarea"]) {
      expect(ids(`<${tag} />`)).toContain("no-restricted-syntax");
    }
    expect(messages("<select />")).toContain(
      "Usa el componente de @/components/ui (NativeSelect, Label/FormField, Input, Textarea), no html crudo.",
    );
  });

  it("deja pasar los componentes shadcn", () => {
    expect(lint("<div><NativeSelect /><Input /></div>")).toEqual([]);
  });
});

describe("norma 3: ternarios que pintan y ternarios anidados", () => {
  const opcional =
    "Para una sola rama opcional usa cond && <X />; el ternario solo vale con dos ramas que pintan UI (cond ? <A /> : <B />).";

  it("marca ternarios con una sola rama UI (null/false/undefined)", () => {
    expect(messages("<div>{a ? <A /> : null}</div>")).toContain(opcional);
    expect(messages("<div>{a ? <A /> : false}</div>")).toContain(opcional);
    expect(messages("<div>{a ? null : <B />}</div>")).toContain(opcional);
  });

  it("deja pasar el ternario exclusivo de dos ramas JSX y cond &&", () => {
    expect(lint("<div>{a ? <A /> : <B />}</div>")).toEqual([]);
    expect(lint("<div>{a && <A />}</div>")).toEqual([]);
  });

  it("deja pasar el ternario de texto (no pinta JSX)", () => {
    expect(lint('<div>{a ? "x" : "y"}</div>')).toEqual([]);
  });

  it("marca el ternario anidado", () => {
    expect(ids("const x = a ? b : c ? d : e;")).toContain("no-nested-ternary");
  });
});

describe("norma 4: sin lógica en className", () => {
  it("marca ternario, suma, template literal, && y cn con condición", () => {
    const casos = [
      '<div className={a ? "x" : "y"} />',
      '<div className={"a" + "b"} />',
      "<div className={`a ${b}`} />",
      '<div className={a && "x"} />',
      '<div className={cn(a && "x")} />',
    ];
    for (const codigo of casos) {
      expect(ids(codigo)).toContain("no-restricted-syntax");
    }
    expect(messages('<div className={a ? "x" : "y"} />')).toContain(
      "Sin lógica en className: usa cva o un mapa estado->clase.",
    );
    expect(messages('<div className={cn(a && "x")} />')).toContain(
      "Sin condiciones dentro de cn(): usa cva.",
    );
  });

  it("deja pasar className literal y variantes cva", () => {
    expect(lint('<div className="x" />')).toEqual([]);
    expect(lint("<div className={variants({ tone })} />")).toEqual([]);
  });
});

describe("norma 5: complejidad en componentes de features", () => {
  const complejo = `export function Widget(a, b, c, d) {
    if (a && b || c) return <span />;
    if (d) return <span />;
    return <div>{d ? "x" : "y"}</div>;
  }`;
  const simple = `export function Widget(a, b, c) {
    if (a && b) return <span />;
    if (c) return <span />;
    return <div />;
  }`;

  it("marca complejidad 6 solo en features/*/components", () => {
    expect(ids(complejo, featureFile, featureConfig)).toContain("complexity");
    expect(ids("const x = a ? b : c ? d : e;", featureFile, featureConfig)).not.toContain(
      "complexity",
    );
  });

  it("deja pasar complejidad 5 y no aplica la regla fuera de features", () => {
    expect(lint(simple, featureFile, featureConfig)).toEqual([]);
    expect(ids(complejo, "src/components/widget.tsx", featureConfig)).not.toContain("complexity");
  });
});

describe("norma 6: tipografía solo con Text", () => {
  it("marca className en p, h1-h6, span, dt y dd", () => {
    for (const tag of ["p", "h1", "h2", "h3", "h4", "h5", "h6", "span", "dt", "dd"]) {
      expect(ids(`<${tag} className="text-sm">hola</${tag}>`)).toContain("no-restricted-syntax");
    }
    expect(messages('<p className="text-sm">hola</p>')).toContain(
      "Tipografía con <Text variant as> de @/components/text, no className en p/h*/span/dt/dd.",
    );
  });

  it("deja pasar Text y el className de un div de layout", () => {
    expect(lint('<Text variant="muted">hola</Text>')).toEqual([]);
    expect(lint('<div className="flex"><Text variant="muted">hola</Text></div>')).toEqual([]);
  });
});

describe("títulos sin eyebrow ni subtítulo de relleno", () => {
  it("marca Text variant=eyebrow y deja pasar el título sin relleno", () => {
    expect(messages('<header><Text variant="eyebrow">Cotizador</Text></header>')).toContain(
      "Títulos sin eyebrow ni subtítulo de relleno: deja solo el título.",
    );
    expect(lint('<header><Text as="h1" variant="title">Propuestas</Text></header>')).toEqual([]);
  });
});

describe("Button: sin html crudo ni className", () => {
  it("marca button y Button con className", () => {
    expect(messages("<button />")).toContain(
      "Usa Button de @/components/ui/button, no <button> html.",
    );
    expect(messages('<Button className="x" />')).toContain(
      "Button no lleva className: usa variant y size.",
    );
  });

  it("deja pasar Button con variant y size", () => {
    expect(lint('<Button variant="default" size="sm" />')).toEqual([]);
  });
});

describe("defaults en desestructuración", () => {
  const funcion = `export function confirmDialogDefaults() { return { cancelLabel: "Cancelar" }; }`;
  const fallback = `const label = props.cancelLabel ?? defaults.cancelLabel;`;
  const destructurado = `function Dialog({ cancelLabel = "Cancelar", variant = "default" }) { return <div>{cancelLabel}</div>; }`;

  it("marca funciones *Defaults exportadas", () => {
    expect(ids(funcion)).toContain("no-restricted-syntax");
    expect(messages(funcion)).toContain(
      "Nada de funciones *Defaults: pon los defaults en la desestructuración de props.",
    );
  });

  it("marca ?? defaults.x", () => {
    expect(ids(fallback)).toContain("no-restricted-syntax");
    expect(messages(fallback)).toContain(
      "Nada de ?? defaults.x: pon el default en la desestructuración.",
    );
  });

  it("deja pasar un default en la desestructuración", () => {
    expect(lint(destructurado)).toEqual([]);
  });
});
