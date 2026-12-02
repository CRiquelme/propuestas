import { expect, test, type Page } from "@playwright/test";
import { origin } from "../src/shared/http/origins";
import { messages } from "../src/i18n/es";
import { createAccountViaApi } from "./helpers";

test.setTimeout(120_000);

const proposalsUrl = origin("E2E_ORIGIN") + "/proposals";
let accountNumber = 0;

async function createAccount(page: Page): Promise<void> {
  accountNumber += 1;
  const email = "encabezados-" + String(Date.now()) + "-" + String(accountNumber) + "@example.test";
  await createAccountViaApi(page, email, "password");
}

async function expectHeadersWithoutFiller(page: Page, screen: string): Promise<void> {
  const headers = page.locator("header:has(h1), header:has(h2)");
  expect(await headers.count(), screen + ": encabezados de página").toBeGreaterThan(0);
  const filler = await headers
    .locator("p")
    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).innerText.trim()));
  const allowed = new Set<string>([messages.auth.requiredFieldsHint]);
  expect(
    filler.filter((text) => !allowed.has(text)),
    screen + ": eyebrow o subtítulo de relleno",
  ).toEqual([]);
}

test("encabezados sin relleno, correo sin spellcheck y Sheet sin rebote", async ({ page }) => {
  await page.goto("/login");
  await expectHeadersWithoutFiller(page, "login");
  await expect(page.locator("#email")).toHaveAttribute("spellcheck", "false");

  await page.goto("/register");
  await expectHeadersWithoutFiller(page, "registro");
  await expect(page.locator("#email")).toHaveAttribute("spellcheck", "false");

  await page.goto("/prueba");
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible();
  await expectHeadersWithoutFiller(page, "modo prueba");
  const create = page.getByRole("button", { name: "Nueva propuesta" });
  await expect(create).toBeEnabled({ timeout: 15_000 });
  await create.click();
  await expect(page.getByRole("heading", { name: "Nueva propuesta" })).toBeVisible({
    timeout: 15_000,
  });
  await expectHeadersWithoutFiller(page, "editor");
  await page.getByRole("button", { name: "Editar título" }).click();
  const focused = await page.evaluate(() => document.activeElement?.id ?? "");
  expect(focused, "el título no debe robar el foco").not.toBe("proposal-title");
  await page.getByRole("textbox", { name: "Título" }).press("Tab");

  await page.getByRole("button", { name: "Datos de la propuesta" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#email")).toHaveAttribute("spellcheck", "false");
  const overscroll = await page
    .locator("[data-slot=sheet-content]")
    .evaluate((element) => getComputedStyle(element).overscrollBehaviorY);
  expect(overscroll).toBe("contain");
});

test("sin título redundante a 1280 y sidebar sin rebote", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await createAccount(page);
  await page.goto(proposalsUrl);
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "Propuestas" })).toHaveCount(0);
  await expect(
    page.locator("[data-slot=sidebar]").getByText("Propuestas", { exact: true }),
  ).toBeVisible();
  const overscroll = await page
    .locator("[data-slot=sidebar] [data-slot=scroll-area]")
    .first()
    .evaluate((element) => getComputedStyle(element).overscrollBehaviorY);
  expect(overscroll).toBe("contain");
});
