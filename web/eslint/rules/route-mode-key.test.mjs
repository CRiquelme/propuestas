import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Linter } from "eslint";
import { parser } from "typescript-eslint";
import { describe, expect, it } from "vitest";
import {
  ROUTE_MODE_KEY_MESSAGE,
  analyzeRouteModeKeys,
  routeModeKeyLocal,
} from "./route-mode-key.mjs";

const linter = new Linter();
const config = [
  {
    files: ["src/app/**/page.tsx"],
    languageOptions: {
      parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { routeModeKeyLocal },
    rules: { "routeModeKeyLocal/route-mode-key": "error" },
  },
];

function lintMessages(code, filename = "src/app/login/page.tsx") {
  return linter.verify(code, config, filename).map((message) => message.message);
}

function lintIds(code, filename = "src/app/login/page.tsx") {
  return linter
    .verify(code, config, filename)
    .map((message) => message.ruleId)
    .filter((id) => id != null);
}

describe("route-mode-key (eslint por page.tsx)", () => {
  it("falla cuando AuthForm tiene mode sin key", () => {
    const code = `import { AuthForm } from "@/features/auth/components/auth-form";
export default function LoginPage() {
  return <AuthForm mode="login" />;
}
`;
    expect(lintIds(code)).toContain("routeModeKeyLocal/route-mode-key");
    const [message] = lintMessages(code);
    expect(message).toContain("src/app/login/page.tsx");
    expect(message).toContain("AuthForm");
    expect(message).toContain("sin key");
    expect(message).toContain('key="login"');
  });

  it("pasa cuando AuthForm lleva key y mode", () => {
    const code = `import { AuthForm } from "@/features/auth/components/auth-form";
export default function LoginPage() {
  return <AuthForm key="login" mode="login" />;
}
`;
    expect(lintIds(code)).toEqual([]);
  });

  it("pasa con key={mode}", () => {
    const code = `export default function Page({ mode }) {
  return <AuthForm key={mode} mode={mode} />;
}
`;
    expect(lintIds(code, "src/app/register/page.tsx")).toEqual([]);
  });
});

describe("analyzeRouteModeKeys (cruce entre rutas)", () => {
  it("falla cuando el mismo componente usa mode en dos rutas sin key", () => {
    const issues = analyzeRouteModeKeys([
      {
        file: "src/app/login/page.tsx",
        code: `export default function LoginPage() {
  return <AuthForm mode="login" />;
}
`,
      },
      {
        file: "src/app/register/page.tsx",
        code: `export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
`,
      },
    ]);
    expect(issues).toHaveLength(2);
    expect(issues[0]).toContain("src/app/login/page.tsx");
    expect(issues[0]).toContain("AuthForm");
    expect(issues[0]).toContain("sin key");
    expect(issues[0]).toContain(ROUTE_MODE_KEY_MESSAGE);
    expect(issues[1]).toContain("src/app/register/page.tsx");
  });

  it("pasa cuando cada ruta lleva key", () => {
    const issues = analyzeRouteModeKeys([
      {
        file: "src/app/login/page.tsx",
        code: `export default function LoginPage() {
  return <AuthForm key="login" mode="login" />;
}
`,
      },
      {
        file: "src/app/register/page.tsx",
        code: `export default function RegisterPage() {
  return <AuthForm key="register" mode="register" />;
}
`,
      },
    ]);
    expect(issues).toEqual([]);
  });

  it("no marca un componente con mode en una sola ruta", () => {
    const issues = analyzeRouteModeKeys([
      {
        file: "src/app/login/page.tsx",
        code: `export default function LoginPage() {
  return <AuthForm mode="login" />;
}
`,
      },
      {
        file: "src/app/page.tsx",
        code: `export default function Home() {
  return <HomeRedirect />;
}
`,
      },
    ]);
    expect(issues).toEqual([]);
  });
});

function listPageFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listPageFiles(path);
    return entry.name === "page.tsx" ? [path] : [];
  });
}

describe("route-mode-key en páginas reales de src/app", () => {
  it("todas las page.tsx con mode entre rutas llevan key", () => {
    const appDir = fileURLToPath(new URL("../../src/app/", import.meta.url));
    const pages = listPageFiles(appDir).map((absolute) => {
      const normalized = absolute.replace(/\\/g, "/");
      const file = `src/${normalized.split("/src/").slice(-1)[0]}`;
      return {
        file,
        code: readFileSync(absolute, "utf8"),
      };
    });
    expect(analyzeRouteModeKeys(pages)).toEqual([]);
  });
});
