import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { origin } from "../src/shared/http/origins";
import { waitForDialogSettled } from "./helpers";

test.setTimeout(90_000);

const proposalsUrl = `${origin("E2E_ORIGIN")}/proposals`;
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const deferredRules: string[] = [];
let accountNumber = 0;

async function createAccount(page: Page): Promise<void> {
  accountNumber += 1;
  const email = `a11y-${String(Date.now())}-${String(accountNumber)}@example.test`;
  await page.goto("/login");
  await page.evaluate(async (userEmail) => {
    const csrf = await fetch("/sanctum/csrf-cookie", { credentials: "include" });
    if (!csrf.ok) throw new Error("No se pudo iniciar la sesión segura.");
    const token = decodeURIComponent(
      document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith("XSRF-TOKEN="))
        ?.slice("XSRF-TOKEN=".length) ?? "",
    );
    const registration = await fetch("/api/register", {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": token,
      },
      body: JSON.stringify({
        name: "Carlos de prueba",
        email: userEmail,
        password: "password",
        password_confirmation: "password",
      }),
    });
    if (!registration.ok) throw new Error("No se pudo crear la cuenta de prueba.");
  }, email);
}

async function checkStructure(page: Page, screen: string): Promise<void> {
  await expect(page.locator("main"), `${screen}: main`).toHaveCount(1);
  await expect(page.locator("h1"), screen + ": h1").toHaveCount(1);
  const levels = await page
    .locator("h1, h2, h3, h4, h5, h6")
    .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));
  for (const [index, level] of levels.entries()) {
    const previous = index === 0 ? 1 : (levels[index - 1] ?? 1);
    expect(level, `${screen}: saltos de encabezado ${JSON.stringify(levels)}`).toBeLessThanOrEqual(
      previous + 1,
    );
  }
  const unnamed = await page.locator("input, select, textarea").evaluateAll((nodes) =>
    nodes
      .filter((node) => {
        const control = node as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
        const labelledBy = control.getAttribute("aria-labelledby");
        const hasExternalLabel =
          labelledBy !== null &&
          labelledBy.split(/\s+/).some((id) => {
            const label = document.getElementById(id);
            return label !== null && label.textContent.trim() !== "";
          });
        return (
          (control.labels?.length ?? 0) === 0 &&
          control.getAttribute("aria-label") === null &&
          !hasExternalLabel
        );
      })
      .map((node) => node.outerHTML.slice(0, 120)),
  );
  expect(unnamed, `${screen}: campos sin nombre accesible`).toEqual([]);
}

async function checkDialog(dialog: Locator, screen: string): Promise<void> {
  await expect(dialog, `${screen}: nombre accesible`).toHaveAccessibleName(/./);
  await expect(dialog, `${screen}: descripción accesible`).toHaveAccessibleDescription(/./);
  const focusInside = await dialog.evaluate((element) => element.contains(document.activeElement));
  expect(focusInside, `${screen}: el foco debe quedar dentro del diálogo`).toBe(true);
}

async function waitForConfirmDialog(page: Page): Promise<void> {
  const content = page.locator('[data-slot="alert-dialog-content"]');
  await content.evaluate((element) => {
    element.setAttribute("role", "dialog");
  });
  try {
    await waitForDialogSettled(page);
  } finally {
    await content.evaluate((element) => {
      element.setAttribute("role", "alertdialog");
    });
  }
}

async function audit(page: Page, screen: string): Promise<void> {
  await checkStructure(page, screen);
  const { violations } = await new AxeBuilder({ page })
    .withTags(axeTags)
    .disableRules(deferredRules)
    .analyze();
  const details = violations
    .map((violation) =>
      [
        `${violation.id} (${violation.impact ?? "sin impacto"})`,
        ...violation.nodes.map((node) => `  ${JSON.stringify(node.target)}`),
      ].join("\n"),
    )
    .join("\n");
  expect(details, `${screen}: violaciones de accesibilidad`).toBe("");
}

test("accesibilidad: login y registro", async ({ page }) => {
  await page.goto("/login");
  await audit(page, "login");
  await page.goto("/register");
  await audit(page, "registro");
});

test("accesibilidad: modo prueba, listado, propuesta con ítems y borrado", async ({ page }) => {
  await page.goto("/prueba");
  await audit(page, "modo prueba");
  await createAccount(page);
  await page.goto(proposalsUrl);
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({
    timeout: 15_000,
  });
  await audit(page, "listado");
  const create = page.getByRole("button", { name: "Nueva propuesta" });
  await expect(create).toBeEnabled({ timeout: 15_000 });
  await create.click();
  await expect(page.getByRole("heading", { name: "Nueva propuesta" })).toBeVisible({
    timeout: 15_000,
  });
  await page.getByLabel("Trabajo").first().fill("Diagnóstico");
  await page.getByLabel("Horas").first().fill("2");
  await page.getByLabel("Valor hora").first().fill("25000");
  await expect(page.getByText("Guardado")).toBeVisible({ timeout: 15_000 });
  await audit(page, "propuesta con ítems");
  await page.getByRole("button", { name: "Eliminar propuesta" }).click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await waitForConfirmDialog(page);
  await audit(page, "confirmar borrado");
  await checkDialog(dialog, "confirmar borrado");
});

test("accesibilidad: barra lateral móvil abierta", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await createAccount(page);
  await page.goto(proposalsUrl);
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Abrir propuestas" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await waitForDialogSettled(page);
  await audit(page, "barra lateral móvil");
  await checkDialog(dialog, "barra lateral móvil");
});
