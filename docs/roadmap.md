# Propuestas: roadmap paso a paso

> Copia en el repo de la Page "Propuestas: roadmap paso a paso" (exportada el 24 nov 2026, 22:10, hora de Chile). Repo: `~/code/propuestas` en WSL.
> Si esta copia y la Page difieren, manda la Page: https://cursor.com/canvas/store-468ac038-91d0-4806-9e80-2a534e58ea37/526e47e6-a089-417e-9e71-3ba8fa83870d

La lista para armar Propuestas, el cotizador por horas en Laravel, Next.js y Docker, con nuestro método. Se siguen los pasos en orden. Cada paso trae el prompt para T3 Code, lo que se debe ver cuando está bien y si ya se probó. "Probado" significa que se corrió de verdad el 24 nov en una copia de prueba (no en Nitro). "Sin probar" significa que todavía no se ha visto funcionar en Nitro.

## Nota de entorno (verificado hoy en Nitro)

- Composer 2.8.12 y PHP 8.4.1 están en `~/.config/herd-lite/bin` (instalados con php.new).
- Solo `~/.bashrc` agrega esa carpeta al PATH. Una shell no interactiva (como la del agente) toma `/usr/local/bin/composer` 2.0.8 y `/usr/bin/php` 7.4.3, que no sirven para Laravel 13.
- Antes de cualquier comando PHP, comprueba `php -v` (debe decir 8.4) y `composer --version` (debe decir 2.8). Si no:
  - usa los binarios directos: `~/.config/herd-lite/bin/php` y `~/.config/herd-lite/bin/composer`, o
  - asegúrate de que `~/.profile` exporte el PATH: `export PATH="$HOME/.config/herd-lite/bin:$PATH"`, o antepón eso al comando.
- Nunca actualices ni reemplaces el composer global (`/usr/local/bin/composer`).

- pnpm de esta raíz está fijado en package.json a 10.34.6; usa corepack pnpm en shells no interactivas. El check valida esta versión y falla con un mensaje claro si el PATH selecciona otra.

## Índice

- [Avance](#avance)
- [Qué probé y qué no](#qué-probé-y-qué-no)
- [Paso 0 · Preparar WSL](#paso-0--preparar-wsl)
- [Paso 1 · git y skills](#paso-1--git-y-skills)
- [Paso 2 · grill-me](#paso-2--grill-me)
- [Paso 3 · CONTEXT, PRD e issues](#paso-3--context-prd-e-issues)
- [Paso 4 · Esqueleto](#paso-4--esqueleto)
- [Paso 5 · Probar que los checks muerden](#paso-5--probar-que-los-checks-muerden)
- [Paso 6 · AGENTS.md y skill verificar](#paso-6--agentsmd-y-skill-verificar)
- [Paso 7 · gitleaks](#paso-7--gitleaks)
- [Paso 8 · GitHub y Actions](#paso-8--github-y-actions)
- [Paso 9 · Cada feature](#paso-9--cada-feature)
- [Candidatos a futuro](#candidatos-a-futuro)
  - [Skill Ponytail (cambios mínimos)](#skill-ponytail-cambios-mínimos)
- [Paso 10 · Retro](#paso-10--retro)
- [Paso 11 · Seguridad](#paso-11--seguridad-página-única-proposals-sanctum-y-policy-de-dueño)
- [Paso 12 · Refactor de archivos grandes](#paso-12--refactor-de-archivos-grandes-editor-y-hooks)
- [Paso 13 · Dirección visual y estilo gráfico](#paso-13--dirección-visual-y-estilo-gráfico-impeccable)
- [Falta probar en Nitro](#falta-probar-en-nitro)
- [Referencias](#referencias)

## Avance

Estado al 25 nov 2026 (hora de Chile).

- [x] Paso 0 · WSL con PHP 8.4, Composer 2.8, Node, pnpm, gitleaks y Docker (verificado en Nitro; entorno descrito en `f6b57e5`)
- [x] Paso 1 · git init, skills y primer commit (`0883885`)
- [x] Paso 2 · grill-me terminado y confirmado (alcance monousuario; documentado en `b187ced`)
- [x] Paso 3 · CONTEXT.md, PRD e issues (`2f573bc`)
- [x] Paso 4 · Esqueleto con `pnpm check` (`f6b57e5`)
- [x] Paso 5 · Los 8 checks probados en rojo y vueltos a verde (ejercicio completado sobre el esqueleto; no dejó cambio independiente, `f6b57e5`)
- [x] Paso 6 · AGENTS.md y skill verificar (`42ede21`)
- [x] Paso 7 · gitleaks bloquea una clave falsa (`195b2db`)
- [~] Paso 8 · Repo y workflow preparados (`c9b97a8`); GitHub Actions está desactivado porque la facturación está bloqueada. El runner self-hosted está detenido y no se ha verificado una corrida real ni la protección de main.
- [x] Paso 9 · Issues 1 a 3 con TDD, e2e y capturas (`5d5d737`, `0502518`, `67e491b`, `b94d2d5`, `a9f1578`, `5b74d4d`)
- [x] Paso 10 · Retro de los issues 1 a 3 (`docs/retro/retro-1.md`)
- [ ] Paso 11 · Seguridad: página única /proposals, Sanctum y Policy de dueño
- [ ] Paso 12 · Refactor de archivos grandes (editor y hooks)
- [ ] Paso 13 · Dirección visual y estilo gráfico (Impeccable)

## Qué probé y qué no

| Parte | Estado | Detalle |
|---|---|---|
| Instalar grill-me y grilling | Probado | Skills instaladas para el flujo inicial. |
| Laravel 13 con PHP 8.4 y Composer 2.8 | Probado | Pint, PHPStan/Larastan y Pest pasan en el check del repo. |
| Next.js con ESLint estricto, TypeScript, Vitest y Playwright | Probado | `pnpm check` ejecuta lint, typecheck, Vitest y e2e. |
| Un solo `pnpm check` | Probado | Se ejecuta en WSL; la versión de pnpm depende de si la shell es de login (ver retro-1). |
| Checks fallan ante regresiones | Probado | El Paso 5 ejercitó ocho fallos y su recuperación; AGENTS.md identifica la herramienta de cada regla. |
| Docker Compose (API y web) | Probado | Compose levanta la API y la web; el e2e usa Docker. |
| shadcn/ui con Tailwind 4 | Probado | Sidebar y tabla se usan en los flujos e2e. |
| gitleaks en pre-commit y pre-push | Probado | Los hooks bloquearon un secreto falso; los pushes recientes pasaron sin hallazgos. |
| PHP con php.new en WSL | Probado | PHP 8.4 y Composer 2.8 disponibles en el entorno herd-lite de Nitro. |
| Archivo `ci.yml` | Preparado, sin ejecución | Existe y está versionado; la ejecución real está desactivada por el bloqueo de facturación. |
| e2e en la imagen de Playwright | Probado | La corrida en Docker pasó los 5 flujos y guardó capturas en `evidence/`. |
| Playwright con Chromium instalado en Ubuntu 20.04 | No funciona | Chromium no se instala en ese host; el e2e se ejecuta en Docker. |
| Docker Desktop en Nitro y Docker desde WSL sin sudo | Probado | El check e2e levantó y bajó el contenedor API desde WSL. |
| Protección de main y workflow CI real | Bloqueado / sin probar | Facturación bloqueada; workflow conservado y runner self-hosted detenido. |
| Agente siguiendo los prompts y reglas del repo | Probado | Issues 1 a 3 se trabajaron con explicación, TDD, verificación y commits en sus ramas. |

## Paso 0 · Preparar WSL

Esto se hace en la terminal de Ubuntu, una sola vez. Ubuntu 20.04 trae PHP 7.4 y Laravel 13 pide 8.3 o más, por eso se usa php.new, que instala un PHP 8.4 estático sin tocar el sistema.

### 0.1 SETUP (terminal de Ubuntu, no es un archivo)

```bash
# PHP 8.4 + Composer sin PPA (binario estático, sirve en Ubuntu 20.04)
/bin/bash -c "$(curl -fsSL https://php.new/install/linux/8.4)"
source ~/.bashrc
php -v            # PHP 8.4.x
composer --version

# Node 24 + pnpm (si ya tienes Node 24, salta la primera línea)
node -v           # v24.x
corepack enable && corepack prepare pnpm@10.34.6 --activate
pnpm -v           # 10.34.6

# gitleaks 8.30.1
curl -sSL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz | tar xz -C ~/.local/bin gitleaks
gitleaks version  # 8.30.1

# Docker: Docker Desktop en Windows con integración WSL activada para Ubuntu-20.04
docker compose version
```

- Estado: probado en el computador de prueba, no en Nitro. (Hoy en Nitro ya está listo; ver la nota de entorno arriba.)
- Está bien si: `php -v` muestra 8.4, `pnpm -v` 10.34.6, `gitleaks version` 8.30.1 y `docker compose version` responde.
- D: o ~/code: se puede seguir en D:\proyectos\propuestas, que en WSL es /mnt/d/proyectos/propuestas. Lo bueno es que se ve desde Windows. Lo malo es que composer, pnpm y Docker andan bastante más lentos ahí. Si se siente lento, crear ~/code/propuestas y abrir esa carpeta en T3 Code.

## Paso 1 · git y skills

### Prompt P1

```text
Primero ejecuta `uname -a` y `pwd` y dime en qué sistema estás corriendo (WSL/Linux o Windows).
Si estás en Linux/WSL, sigue. Si estás en Windows, detente y avísame.

Luego:
1. git init -b main
2. npx -y skills add https://github.com/mattpocock/skills --skill grill-me -y
3. npx -y skills add https://github.com/mattpocock/skills --skill grilling -y
4. git add -A && git commit -m "chore: init + skills grill-me y grilling"
No hagas nada más. Muéstrame la salida de `git log --oneline` y `ls .agents/skills`.
```

- Estado: probado.
- Está bien si: hay un commit en git log, y en .agents/skills están grill-me y grilling. También aparece skills-lock.json.
- Ojo: sin -y el instalador pregunta cosas y el agente puede quedarse pegado esperando.

## Paso 2 · grill-me

Texto listo para pegar. Se responde cada ronda con sí o corrigiendo la recomendación.

### Prompt P2

```text
/grill-me

Si no puedes llamar una skill desde otra, lee .agents/skills/grilling/SKILL.md y síguelo tal cual.

Idea: "Propuestas", una herramienta web para cotizar trabajos por horas. Es un proyecto de portafolio para mostrar mi flujo de desarrollo con agentes. El stack ya está decidido: Laravel (API) + Next.js (frontend) + Docker compose + Git.

Pantalla:
- Barra lateral izquierda plegable con la lista de propuestas (título, solicitante, total, fecha), botón "Nueva propuesta" y búsqueda por título o solicitante.
- Título de la propuesta editable.
- Cabecera plegable con Solicitante, Correo y Descripción.
- Valor hora por defecto de la propuesta; cada ítem lo hereda y se puede cambiar.
- Formulario de ítem: Trabajo, Horas estimadas, Valor hora, Costo = horas × valor hora (calculado, no se escribe). Botón "Agregar ítem".
- Tabla de ítems editable y con opción de eliminar.
- Guardado automático (no hay botón Guardar).
- Pie de totales:
  - Tipo de documento: Factura o Boleta de honorarios.
  - Los montos ingresados son: brutos o líquidos.
  - Factura: neto, IVA 19% y total.
  - Boleta de honorarios: bruto, retención y líquido.
  - Retención por año en una tabla configurable, no fija en el código: 2026 = 15,25%, 2027 = 16%, 2028 = 17% (SII: https://www.sii.cl/noticias/2025/261225noti01smn.htm).
  - De líquido a bruto en 2026: bruto = líquido / 0,8475.
  - Ejemplo oficial SII para tests: $100.000 bruto → retención $15.250 → líquido $84.750.
  - Ojo: una pregunta frecuente del SII dice "dividir por 0,08475" (cero de más). Es un error; el test debe atraparlo.

Primer corte: propuesta + ítems + totales. Después, como issues aparte: estados (borrador, enviada, aceptada, rechazada), búsqueda y exportar a PDF.

Reglas: no escribas código todavía. Pregunta en rondas numeradas con tu respuesta recomendada. Incluye la pregunta "¿esto necesita código?" (aquí sí: es una demo del stack). Al terminar, dame un resumen en tus palabras y espera mi confirmación.
```

- Estado: sin probar con el agente de T3.
- Está bien si: pregunta en rondas numeradas, cada pregunta con su recomendación, y al final da un resumen y espera confirmación.
- Ojo: grill-me solo dice que llame a grilling. Si el agente no lo hace, el prompt le dice que lea el SKILL.md.

## Paso 3 · CONTEXT, PRD e issues

### Prompt P3

```text
Con lo que acordamos en el grill-me, crea solo documentos (nada de código):
1. CONTEXT.md: glosario del dominio, un término por frase (Propuesta, Solicitante, Ítem, Valor hora, Costo, Neto, IVA, Bruto, Retención, Líquido, Factura, Boleta de honorarios).
2. docs/prd/propuestas.md: PRD de una página (problema, usuario, alcance del primer corte, fuera de alcance, criterios de aceptación).
3. docs/prd/issues.md: 3 issues verticales (API + UI + test). La #1 debe caber en ~45 min y tener criterios que una captura de pantalla pueda probar.
4. docs/adr/0001-stack.md: por qué Laravel + Next.js + Docker (objetivo: proyecto de portafolio).
Haz commit "docs: contexto, PRD e issues" y muéstrame la lista de issues.
```

Issues esperadas, para comparar con las que proponga el agente:

1. Crear una propuesta y agregar ítems: el costo se calcula como horas × valor hora y se guarda solo.
2. Totales: factura o boleta, montos brutos o líquidos, y retención por año, con TDD usando el ejemplo del SII.
3. Barra lateral con la lista, Nueva propuesta y búsqueda.

Después vendrían los estados y el PDF. Se recomienda que el cálculo de totales viva en Laravel y se pruebe con Pest, porque las reglas de negocio son lo más importante de mostrar.

- Estado: sin probar con el agente de T3.

## Paso 4 · Esqueleto

Pegar el prompt; los archivos están en las secciones 4.1 a 4.11. Son exactamente los que funcionaron en la prueba.

### Prompt P4

```text
Crea el esqueleto, sin features todavía. Ejecuta exactamente esto desde la raíz del repo:

composer create-project laravel/laravel api --no-interaction --prefer-dist
cd api
composer require --dev pestphp/pest pestphp/pest-plugin-laravel larastan/larastan --with-all-dependencies --no-interaction
./vendor/bin/pest --init
php artisan install:api --no-interaction
rm tests/Unit/ExampleTest.php
touch tests/Unit/.gitkeep
cd ..
pnpm create next-app@latest web --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --use-pnpm --no-turbopack --yes
rm -rf web/.git
cd web
pnpm add -D typescript-eslint vitest @playwright/test
pnpm dlx shadcn@4.23.0 init --base radix --preset nova --yes --no-monorepo
pnpm dlx shadcn@4.23.0 add sidebar collapsible table input label button alert-dialog card separator --yes
cd ..

Luego crea o reemplaza los archivos con el contenido EXACTO de las secciones 4.1 a 4.11 de docs/roadmap.md (phpstan.neon, pint.json, scripts de composer, routes/api.php, tests, eslint.config.mjs, tsconfig, scripts de web, vitest, playwright, e2e, layout, page, use-mobile, package.json raíz, scripts/e2e-docker.sh, compose.yaml, Dockerfiles).
No instales Chromium en el host: los e2e corren dentro de la imagen oficial de Playwright con Docker (scripts/e2e-docker.sh). Dale chmod +x a ese script.
No edites a mano nada dentro de web/src/components/ui/: ahí solo escribe shadcn.
Las capturas de los e2e van siempre en evidence/ (nunca en artifacts/ ni otra carpeta). Si alguna issue dice otra ruta, corrígela a evidence/<issue>.png.
Corre ./vendor/bin/pint dentro de api para dejar el estilo base.
Al final corre `pnpm check` desde la raíz y muéstrame la salida completa. No sigas si no está en verde.
```

### 4.1 PHPSTAN → `api/phpstan.neon`

```neon
includes:
    - vendor/larastan/larastan/extension.neon

parameters:
    level: max
    paths:
        - app
        - routes
        - tests
```

### 4.2 PINT → `api/pint.json`

```json
{
    "preset": "laravel",
    "rules": {
        "declare_strict_types": true,
        "final_class": true
    }
}
```

### 4.3 COMPOSER → `api/composer.json` (agregar dentro de `"scripts"`)

```json
"lint": ["pint --test"],
"types": ["phpstan analyse --no-progress --memory-limit=1G"],
"test": ["@php artisan config:clear --ansi", "pest"],
"check": ["@lint", "@types", "@test"]
```

### 4.4 APITESTS → `api/routes/api.php`, `api/tests/Feature/ExampleTest.php` y cambio en `api/tests/Pest.php`

Cada archivo empieza en su línea `<?php` con un comentario que dice su ruta.

```php
<?php
// api/routes/api.php
declare(strict_types=1);

use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => ['status' => 'ok']);

<?php
// api/tests/Feature/ExampleTest.php
declare(strict_types=1);

use function Pest\Laravel\getJson;

it('responde health', function (): void {
    getJson('/api/health')
        ->assertOk()
        ->assertExactJson(['status' => 'ok']);
});

// Borra api/tests/Unit/ExampleTest.php (deja tests/Unit/.gitkeep):
// PHPStan max lo rechaza con method.alreadyNarrowedType por assertTrue(true).
// En api/tests/Pest.php: borra la función de ejemplo something(),
// PHPStan max la rechaza por no tener tipo de retorno.
// Usa getJson() de Pest\Laravel en vez de $this->getJson(): PHPStan no entiende $this en Pest.
```

### 4.5 ESLINT → `web/eslint.config.mjs` (con el override de shadcn)

```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tseslint from "typescript-eslint";

const sinUseEffect =
  "useEffect está prohibido. Calcula el valor durante el render o muévelo a un handler de evento.";

// Código generado por shadcn (pnpm dlx shadcn add). No se edita a mano.
const vendorShadcn = ["src/components/ui/**"];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
    },
  },
  {
    files: ["**/*.{ts,tsx,mts}"],
    ignores: vendorShadcn,
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      "no-restricted-imports": ["error", {
        paths: [{ name: "react", importNames: ["useEffect"], message: sinUseEffect }],
      }],
      "no-restricted-properties": ["error", {
        object: "React", property: "useEffect", message: sinUseEffect,
      }],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
]);
```

### 4.6 WEBCFG → `web/tsconfig.json`, `web/package.json` (scripts), `web/vitest.config.mts` y `web/.gitignore`

Cada parte empieza con un comentario que dice su archivo.

```jsonc
// web/tsconfig.json → agrega en compilerOptions:
"noUncheckedIndexedAccess": true,
"exactOptionalPropertyTypes": true,
"noImplicitOverride": true,
"allowJs": false

// web/package.json → scripts:
"lint": "eslint --max-warnings=0 .",
"typecheck": "next typegen && tsc --noEmit",
"test": "vitest run",
"e2e": "sh ../scripts/e2e-docker.sh",
"e2e:host": "playwright test",
"check": "pnpm lint && pnpm typecheck && pnpm test && pnpm e2e"

// web/vitest.config.mts
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["src/**/*.test.ts"] } });

// web/.gitignore → agrega al final:
/playwright-report/
/test-results/
```

### 4.7 WEBTESTS → `web/playwright.config.ts`, `web/e2e/home.spec.ts`, `web/src/features/salud/saludo.ts`, `web/src/features/salud/saludo.test.ts` y `web/src/app/page.tsx`

Cada archivo empieza con un comentario que dice su ruta.

```tsx
// web/playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: "http://localhost:3100", ...devices["Desktop Chrome"] },
  webServer: {
    command: "next build && next start -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});

// web/e2e/home.spec.ts
import { expect, test } from "@playwright/test";

test("la portada muestra el título y la barra lateral se pliega", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Propuestas" })).toBeVisible();
  const nueva = page.getByRole("button", { name: "Nueva propuesta" });
  await expect(nueva).toBeVisible();
  await page.screenshot({ path: "../evidence/home.png", fullPage: true });

  const barra = page.locator('[data-slot="sidebar"]');
  await expect(barra).toHaveAttribute("data-state", "expanded");
  await page.getByRole("button", { name: "Toggle Sidebar" }).click();
  await expect(barra).toHaveAttribute("data-state", "collapsed");
  await expect(nueva).not.toBeInViewport();
  await page.screenshot({ path: "../evidence/home-plegada.png", fullPage: true });
});

// web/src/features/salud/saludo.ts
export function saludo(nombre: string): string {
  return `Hola, ${nombre}`;
}

// web/src/features/salud/saludo.test.ts
import { describe, expect, it } from "vitest";
import { saludo } from "./saludo";

describe("saludo", () => {
  it("saluda por nombre", () => {
    expect(saludo("Carlos")).toBe("Hola, Carlos");
  });
});

// web/src/app/page.tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { saludo } from "@/features/salud/saludo";

export default function Home() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <Button>Nueva propuesta</Button>
        </SidebarHeader>
        <SidebarContent />
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center gap-2 p-4">
          <SidebarTrigger />
          <h1 className="text-2xl font-semibold">Propuestas</h1>
        </header>
        <main className="p-4">
          <Card>
            <CardHeader>
              <CardTitle>Bienvenido</CardTitle>
            </CardHeader>
            <CardContent>{saludo("Carlos")}</CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
```

### 4.8 SHADCN → `web/src/app/layout.tsx` (cambios), `web/src/hooks/use-mobile.ts` (reemplazo) y `web/components.json` (no tocar)

```tsx
// web/src/app/layout.tsx → cambios sobre lo que crea create-next-app:
// 1. La fuente Geist usa la variable que espera shadcn:
const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
// 2. Importa el TooltipProvider (la sidebar lo necesita):
import { TooltipProvider } from "@/components/ui/tooltip";
// 3. Envuelve a los hijos y pon el idioma:
<html lang="es" ...>
  <body className="min-h-full flex flex-col">
    <TooltipProvider>{children}</TooltipProvider>
  </body>
</html>

// web/src/hooks/use-mobile.ts → reemplaza el de shadcn (usaba useEffect).
// src/hooks/ sigue con las reglas estrictas; esta versión no necesita efecto.
import { useSyncExternalStore } from "react";

const MOBILE_BREAKPOINT = 768;
const QUERY = `(max-width: ${String(MOBILE_BREAKPOINT - 1)}px)`;

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => {
    mql.removeEventListener("change", onChange);
  };
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot(): boolean {
  return false;
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// web/components.json lo escribe shadcn init (style radix-nova, baseColor neutral,
// iconLibrary lucide, alias @/components/ui, @/lib/utils, @/hooks). No lo toques.
```

Lo generado por shadcn trae `useEffect`, `import * as React` y patrones que `strictTypeChecked` rechaza: 22 errores sin el override. La regla elegida: `src/components/ui/` es código generado, queda con las reglas de Next pero fuera de las estrictas, y no se edita a mano. Todo lo demás (features, hooks, app) sigue estricto. Por eso `use-mobile.ts` se reescribió sin efecto en vez de eximir `src/hooks/`.

### 4.9 ROOT → `package.json` y `.gitignore` (raíz del repo)

```jsonc
// package.json (raíz)
{
  "name": "propuestas",
  "private": true,
  "packageManager": "pnpm@10.34.6",
  "scripts": {
    "check": "pnpm check:api && pnpm check:web",
    "check:api": "composer --working-dir=api check",
    "check:web": "pnpm --dir web check",
    "hooks": "git config core.hooksPath .githooks",
    "e2e": "pnpm --dir web e2e"
  }
}

# .gitignore (raíz)
.env
.env.*
!.env.example
evidence/*.png
```

### 4.10 E2EDOCKER → `scripts/e2e-docker.sh` (con `chmod +x`)

```sh
#!/bin/sh
# Corre los e2e de web/ dentro de la imagen oficial de Playwright.
# La versión de la imagen sale de @playwright/test instalado: siempre calzan.
set -eu
cd "$(dirname "$0")/.."
PW_VERSION=$(node -p "require('./web/node_modules/@playwright/test/package.json').version")
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"
mkdir -p evidence
exec docker run --rm --init --ipc=host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e CI="${CI:-}" \
  -e NEXT_TELEMETRY_DISABLED=1 \
  -e PATH=/work/web/node_modules/.bin:/usr/local/bin:/usr/bin:/bin \
  -v "$PWD":/work -w /work/web \
  "$IMAGE" playwright test "$@"
```

Ubuntu 20.04 no puede instalar Chromium para Playwright, así que los e2e corren en `mcr.microsoft.com/playwright:v1.65.1-noble`. `pnpm check` sigue siendo la única entrada: `web` llama a `pnpm e2e`, que ahora corre este script. La imagen se arma con la versión de `@playwright/test` instalada, así que si se sube Playwright con `pnpm add -D @playwright/test@x.y.z`, la imagen cambia sola. Next se compila dentro del contenedor con los `node_modules` del host (ambos linux x64 glibc). Las capturas quedan en `evidence/` con el usuario del host gracias a `--user`. `pnpm e2e:host` queda para quien sí tenga Chromium local.

### 4.11 DOCKER → `compose.yaml`, `api/Dockerfile`, `api/.dockerignore`, `web/Dockerfile` y `web/.dockerignore`

Cada archivo empieza con un comentario `# ruta`.

```dockerfile
# compose.yaml
services:
  api:
    build: ./api
    ports:
      - "8000:8000"
  web:
    build: ./web
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8000
    depends_on:
      - api

# api/Dockerfile
FROM php:8.4-cli
RUN apt-get update && apt-get install -y --no-install-recommends unzip git libzip-dev \
    && docker-php-ext-install zip bcmath \
    && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-interaction --no-scripts --prefer-dist
COPY . .
RUN cp -n .env.example .env && php artisan key:generate --force \
    && touch database/database.sqlite && php artisan migrate --force
EXPOSE 8000
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]

# api/.dockerignore
vendor
.env
database/database.sqlite
storage/logs/*

# web/Dockerfile
FROM node:24-slim
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]

# web/.dockerignore
node_modules
.next
playwright-report
test-results
```

- Estado: probado.
- Está bien si: `pnpm check` termina sin errores, Pest marca 1 test (health), Vitest 1 y Playwright 1 dentro de Docker, y aparecen evidence/home.png (barra abierta) y evidence/home-plegada.png (barra plegada).
- e2e: la primera vez Docker baja la imagen de Playwright (unos 30 s). Después, el e2e completo con build de Next tarda unos 10 a 20 s.
- Ojo: con el PHP de php.new, PHPStan avisa `Unable to load dynamic library phpstan_turbo (Dynamic loading not supported)`. Es solo un aviso: PHPStan sigue y el check no falla por eso.
- shadcn: probado con shadcn 4.23.0, base radix, preset nova, Tailwind 4.3. Sin --preset, init se queda preguntando el preset y el agente se pega.
- Capturas: siempre en evidence/. Si el repo ya guarda capturas en artifacts/e2e/, mover las rutas de los e2e y de las issues a evidence/<issue>.png, para que calcen con AGENTS.md, la skill verificar y el CI.
- Docker: `docker compose up -d --build`. Luego `curl localhost:8000/api/health` responde `{"status":"ok"}` y en localhost:3000 se ve Hola, Carlos.
- Ojo: la salida de Pint, PHPStan y Pest puede salir en JSON, del tipo `{"tool":"pest","result":"passed"}`. Es normal.
- Ojo: Next 16 crea su propio web/AGENTS.md, que le pide al agente leer la documentación incluida en node_modules/next. Dejarlo.


## Paso 5 · Probar que los checks muerden

### Prompt P5

```text
Prueba que cada check muerde. Para cada caso: crea la violación, corre el check, muéstrame el error, revierte, y confirma verde. No dejes nada roto ni commitees las violaciones.
1. Pint: api/app/Feo.php con "function  feo( ){return 1;}" → composer --working-dir=api lint
2. PHPStan: api/app/Malo.php con un método ": int" que retorna un string → composer --working-dir=api types
3. Pest: cambia 'ok' por 'roto' en api/tests/Feature/ExampleTest.php → composer --working-dir=api test
4. ESLint: web/src/features/salud/malo.ts que importa useEffect y usa "any" → pnpm --dir web lint
5. eslint-disable: el mismo archivo con "// eslint-disable-next-line" → debe seguir fallando
6. tsc: "const lista: number[] = [1]; export const n: number = lista[0];" → pnpm --dir web typecheck
7. Vitest: cambia el texto esperado en saludo.test.ts → pnpm --dir web test
8. Playwright: busca un heading que no existe en e2e/home.spec.ts → pnpm --dir web e2e
Al final: pnpm check en verde y commit "chore: esqueleto con checks".
```

| Violación | Lo atrapa | Error que vi |
|---|---|---|
| Formato feo en PHP | Pint | exit 1 |
| Retornar string en : int | PHPStan | should return int but returns string |
| Test de health roto | Pest | Failed asserting that two… |
| useEffect y any | ESLint | useEffect está prohibido / Unexpected any |
| // eslint-disable | ESLint | has no effect because you have noInlineConfig |
| lista[0] como number | tsc | TS2322 number \| undefined |
| Texto esperado distinto | Vitest | exit 1 |
| Heading inexistente | Playwright | exit 1 |

- Estado: probado, los 8 en rojo y luego verde.

## Paso 6 · AGENTS.md y skill verificar

### Prompt P6

```text
Crea AGENTS.md en la raíz y .agents/skills/verificar/SKILL.md con el contenido exacto de las secciones 6.1 y 6.2 de docs/roadmap.md. No agregues reglas en prosa que una herramienta pueda imponer. Commit "chore: AGENTS.md y skill verificar".
```

### 6.1 AGENTS → `AGENTS.md` (raíz del repo)

```markdown
# AGENTS.md

Propuestas: cotizador por horas (Laravel API + Next.js). Antes de nombrar algo, lee CONTEXT.md.

## Cómo trabajamos
1. Antes de programar, explica en tus palabras qué entendiste de la issue y espera el ok.
2. Una issue = un corte vertical chico (API + UI + test). Lógica de dominio: test primero.
3. "Listo" solo con evidencia: `pnpm check` en verde y la captura en `evidence/<issue>.png` (siempre `evidence/`, nunca otra carpeta).
4. Copia el patrón más cercano. Si el patrón está mal, avisa; no lo copies.
5. No silencies errores: arregla la causa o pregunta.
6. Nunca escribas secretos en el repo. Van en `api/.env` o `web/.env.local` (ignorados).

## Mapa
- CONTEXT.md: glosario del dominio
- docs/prd/: PRD corto e issues
- docs/adr/: decisiones y su porqué
- api/: Laravel (app/, routes/api.php, tests/ con Pest)
- web/: Next.js (src/features/<feature>/ con lógica, test y UI; e2e/ con Playwright)
- web/src/components/ui/: componentes shadcn generados con `pnpm dlx shadcn@4.23.0 add`; no se editan a mano
- .agents/skills/verificar/: cómo levantar, recorrer y dejar evidencia

## Reglas y quién las impone
| Regla | Lo impone |
|---|---|
| Estilo PHP, `declare(strict_types=1)`, clases `final` | Pint (`api/pint.json`) |
| Tipos PHP estrictos | PHPStan + Larastan nivel max (`api/phpstan.neon`) |
| Tipos TS estrictos | `tsc` con strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes |
| Sin `any`, sin promesas sueltas | typescript-eslint `strictTypeChecked` |
| Sin `useEffect` | ESLint `no-restricted-imports` / `no-restricted-properties` |
| shadcn en `src/components/ui/` queda fuera de `strictTypeChecked` y del veto a `useEffect`; el resto del código no | override en `web/eslint.config.mjs` (`ignores: src/components/ui/**`) + revisión del PR: esa carpeta solo cambia con `shadcn add` |
| Sin `eslint-disable` | ESLint `noInlineConfig` + `--max-warnings=0` |
| Comportamiento | Pest (api) + Vitest (web) + Playwright e2e con captura |
| Sin secretos | gitleaks en pre-commit, pre-push y CI |
| Todo verde antes del PR | `pnpm check` en pre-push y CI |
```

### 6.2 VERIFY → `.agents/skills/verificar/SKILL.md`

```markdown
---
name: verificar
description: Levantar Propuestas, recorrerla como usuario y dejar evidencia. Usar antes de decir que una issue está lista.
---

1. `pnpm check` desde la raíz. Si algo falla, arregla la causa; no sigas.
2. Levanta todo: `docker compose up -d --build`. Espera `curl localhost:8000/api/health` → `{"status":"ok"}`.
3. Abre http://localhost:3000 y recorre el criterio de la issue como usuario.
4. El e2e de la issue debe guardar su captura en `evidence/<issue>.png`.
5. En el PR: qué cambió, salida de `pnpm check` y la captura. Nada de "debería funcionar".
6. Al terminar: `docker compose down`.
```

- Estado: archivos creados en la prueba; que el agente los respete, sin probar.

## Paso 7 · gitleaks

### Prompt P7

```text
Instala los hooks de gitleaks:
1. Crea .githooks/pre-commit y .githooks/pre-push con el contenido de la sección 7.1 de docs/roadmap.md, y dales chmod +x.
2. pnpm hooks   (configura core.hooksPath)
3. Prueba el bloqueo: crea web/src/clave-falsa.ts con un token falso de GitHub generado al azar (ghp_ + 36 letras y números aleatorios), haz git add y git commit. Debe fallar con "leaks found: 1".
4. Saca el archivo del stage y bórralo. Confirma que git status queda limpio.
Nunca uses un token real.
```

### 7.1 HOOKS → `.githooks/pre-commit` y `.githooks/pre-push`

Cada archivo empieza en su línea `#!/bin/sh`; la línea `# .githooks/...` de arriba solo indica la ruta y no va dentro del archivo.

```sh
# .githooks/pre-commit
#!/bin/sh
set -e
gitleaks git --pre-commit --staged --no-banner --redact

# .githooks/pre-push
#!/bin/sh
set -e
gitleaks git --no-banner --redact
pnpm check
```

- Estado: probado.
- Está bien si: el commit con la clave falsa falla con `leaks found: 1`. Un push con la clave, saltándose el pre-commit, también falla en pre-push.
- Ojo: el pre-push corre pnpm check completo, así que cada push tarda unos 15 a 30 s.

## Paso 8 · GitHub y Actions

### 8.1 CI → `.github/workflows/ci.yml`

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@v3
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
      - uses: shivammathur/setup-php@v2
        with:
          php-version: "8.4"
          extensions: mbstring, intl, pdo_sqlite, zip, bcmath
          tools: composer:v2
      - run: composer install --working-dir=api --no-interaction --prefer-dist
      - run: cp api/.env.example api/.env && php api/artisan key:generate
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: pnpm
          cache-dependency-path: web/pnpm-lock.yaml
      - run: pnpm --dir web install --frozen-lockfile
      - run: pnpm check
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: evidencia
          path: |
            evidence/
            web/playwright-report/
            web/test-results/
```

### Prompt P8

```text
Crea .github/workflows/ci.yml con el contenido exacto de la sección 8.1 de docs/roadmap.md, haz commit "ci: check y gitleaks" y detente. El repo en GitHub lo creo yo.
```

1. Crear el repo propuestas como público, sin README. En GitHub Free, solo un repo público permite proteger main para que el CI bloquee el merge.
2. Conectar y subir: `git remote add origin <url>` y luego `git push -u origin main`. El pre-push corre gitleaks y check antes de subir.
3. Mirar la pestaña Actions: el job check debe quedar en verde, con el artefacto evidencia.
4. Proteger main: Settings → Branches: exigir PR y que el check ci / check esté en verde.

- Estado: ci.yml validado con actionlint 1.7.12; nunca corrido en GitHub.

## Paso 9 · Cada feature

### Prompt P9

```text
Toma la issue #N de docs/prd/issues.md.
1. Explícame en tus palabras qué vas a hacer y espera mi ok.
2. Crea una rama issue-N.
3. Escribe primero el test que falla (Pest para la lógica de la API, Vitest para la lógica de la UI) y muéstrame que falla.
4. Escribe el código mínimo para que pase.
5. Agrega un e2e de Playwright que recorra el criterio como usuario y guarde la captura en web/test-results/issue-N.png. El check rutinario no modifica evidence/; para copiar las capturas revisadas a evidence/, ejecuta corepack pnpm evidence.
6. Sigue la skill .agents/skills/verificar.
7. pnpm check en verde. Abre un PR chico con: qué cambió, salida de pnpm check y la captura.
```

Para la issue de totales, estos tests deberían existir antes del código:

- Boleta 2026 con $100.000 bruto: retención $15.250 y líquido $84.750.
- Boleta 2026 con $84.750 líquido: bruto $100.000, o sea líquido / 0,8475.
- Si alguien divide por 0,08475, el bruto da unos $1.000.000 y el test falla.
- Factura con neto $100.000: IVA $19.000 y total $119.000.
- Retención 2027 al 16% y 2028 al 17%, leídas de la tabla y no fijas en el código.
- Redondeo a pesos enteros.

- Estado: sin probar.

## Candidatos a futuro

Ítems no numerados y no comprometidos. TanStack Query se adoptó en `e7e2d73`; ya no está pendiente.

### Validación con Zod

Candidato, no comprometido. Referencia: https://zod.dev/

Objetivo: validar con esquemas tipados de Zod los datos que cruzan la frontera entre la API y el front, para que nada inválido pase sin detectarse.

Alcance: definir esquemas Zod para las respuestas de la API en `api.ts` (parsear antes de usar los datos) y para los formularios del editor, derivando los tipos de TypeScript con `z.infer`. En Laravel la validación de entrada sigue con Form Requests.

Criterio de éxito: una respuesta o un payload inválido se rechaza en el borde y un test de Vitest lo demuestra.

### Skill Impeccable (diseño de interfaces)

Candidato, no comprometido.

Qué es: Impeccable es una skill open source de Paul Bakaus para diseño de interfaces en el front de React. Tiene un detector de AI slop con 62 reglas.

Comandos útiles: `critique` (usabilidad), `audit` (accesibilidad, rendimiento y responsive, con hallazgos de P0 a P3), `polish`, `harden` (errores y casos borde) y `clarify` (texto de la interfaz).

Uso: se instala con `npx impeccable install` y primero se corre `impeccable init`.

Alcance: encaja solo en el front, no en la API. Lo más útil sería correr `audit` y `critique` sobre el editor y el dashboard antes de sacar capturas para el portafolio.

El trabajo de dirección visual y estilo gráfico se plantea en el [Paso 13](#paso-13--dirección-visual-y-estilo-gráfico).

Cuidados: que la interfaz siga en español y que `init` no lea ningún `.env`. Como corre dentro del agente gasta cuota, así que hay que usarlo con objetivos chicos.

### Skill Ponytail (cambios mínimos)

Fuente: https://www.skills.sh/dietrichgebert/ponytail/ponytail
- Qué es: un skill que pide al agente el cambio más chico que resuelva el problema completo. Antes de escribir revisa todo lo que toca (llamadas, tests, fixtures, configuración, exports) y al final dice en una o dos líneas qué no verificó y qué riesgo queda.
- Por qué nos sirve: calza con el método Poteto, porque deja diffs chicos y un cierre con evidencia y riesgos.
- Cómo probarlo: en modo `lite`, en el próximo issue, comparando el tamaño del diff y la calidad del cierre.
- Cuidados: instalarlo solo dentro del repo y revisar qué archivos cambia el instalador (`npx skills add` puede dejar hooks en Claude, Cursor, Gemini o Codex). No debe leer ningún .env.
- Descartado por ahora: Caveman (https://www.skills.sh/juliusbrussee/caveman/caveman). Comprime las respuestas para ahorrar tokens, pero los reportes los leemos personas y se pueden perder negaciones o matices.

## Paso 10 · Retro

- Lo que se corrigió dos veces se vuelve un check: arquitectura, después lint o test, después skill o regla, y al final revisión humana.
- Cada check nuevo suma una fila a la tabla de AGENTS.md.
- Lo aprendido pasa a la Page general del método. Lo que no sirvió, se saca.

## Paso 11 · Seguridad: página única /proposals, Sanctum y Policy de dueño
- Un visitante sin cuenta puede probar la app en modo prueba: todo vive solo en el navegador (nada se envía a la API de propuestas ni se guarda), no accede a datos de ningún usuario, y arriba de todo aparece una franja que dice que es modo de prueba y que no se guardará nada, con un botón para crear cuenta.
- División del paso: 002 login, 003 dueño y Policy, 004 página única /proposals, 005 modo prueba.

- Una sola página `/proposals`, sin ID en la URL; recuerda la última propuesta del usuario. Quitar `web/src/app/proposals/[proposalId]/`.
- Login con Laravel Sanctum y cookie HttpOnly (sin JWT en el front). Las rutas de propuestas e ítems quedan autenticadas.
- Cada propuesta tiene `user_id`. Policy de dueño: si no es suya, la API responde 404. El front solo oculta; el back decide.
- Pest: el usuario A no puede listar, ver, editar, borrar ni tocar ítems de una propuesta de B (ID ajeno → 404).
- E2E del login y de que solo aparecen las propuestas propias.
- Registro e inicio de sesión con contraseña, sin proveedor OAuth. Ningún secreto en el repo.

## Paso 12 · Refactor de archivos grandes (editor y hooks)

- Partir `web/src/features/proposals/components/editor.tsx` por responsabilidad: mutaciones, caché y navegación a un hook; el diálogo de eliminar a un componente chico; el editor solo compone.
- Extraer a `lib/` la validación del valor hora repetida tres veces en `use-autosave.ts`, con test de Vitest, y marcarla hecha en `docs/mejoras-frontend.md`.
- Va después del Paso 11. No editar `web/src/components/ui/`. No partir archivos solo para bajar líneas. `corepack pnpm check` en verde y sin cambios visibles.

## Paso 13 · Dirección visual y estilo gráfico (Impeccable)

- Escribir una nota corta en docs con la dirección visual (tipografía, color, espaciado y tono) y los tokens aplicados en `globals.css`.
- Recorrer editor y dashboard con Impeccable, en español, sin leer ningún `.env` y sin modelos de pago.
- Conservar el contraste destructivo ≥ 4,5:1 y la barra móvil.
- Dejar evidencia a 1280×800 y 390×844. La interfaz debe verse intencionada, no como el tema por defecto.

## Falta probar en Nitro

- Que los hooks conserven permisos ejecutables sobre `/mnt/d`; el trabajo verificado se hizo en `~/code/propuestas` dentro del filesystem WSL.
- Una corrida real de GitHub Actions y la protección de main cuando se resuelva el bloqueo de facturación y vuelva a estar activo el runner self-hosted.
- Que `pnpm` se invoque siempre en versión `10.34.6` en shells no interactivas; la shell directa de WSL devolvió `11.24.0` durante la retro.

## Referencias

- Método Poteto: paso a paso inicial (Page general del método): https://cursor.com/canvas/store-468ac038-91d0-4806-9e80-2a534e58ea37/75fcc787-7473-4824-bc4a-088761361525
- SII, nueva tasa de retención de boletas de honorarios: https://www.sii.cl/noticias/2025/261225noti01smn.htm
- Skills de Matt Pocock: https://github.com/mattpocock/skills
- php.new: https://php.new
