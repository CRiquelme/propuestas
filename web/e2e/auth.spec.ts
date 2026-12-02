import { expect, test } from "@playwright/test";
import { messages } from "../src/i18n/es";

test.setTimeout(90_000);

const v = messages.validation;

test.describe("auth validaciones y foco", () => {
  test("login enfoca Correo y register enfoca Nombre", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel(messages.common.email)).toBeFocused();

    await page.goto("/register");
    await expect(page.getByLabel(messages.auth.fields.name)).toBeFocused();
  });

  test("navegar login→register deja el foco en Nombre", async ({ page }) => {
    await page.goto("/login");
    await Promise.all([
      page.waitForURL(/\/register$/),
      page.getByRole("link", { name: messages.auth.login.alternativeLabel }).click(),
    ]);
    await expect(page.getByLabel(messages.auth.fields.name)).toBeFocused();
  });

  test("registro vacio y correo invalido muestran errores bajo inputs sin globo nativo", async ({
    page,
  }) => {
    await page.goto("/register");
    const name = page.locator("#name");
    const email = page.locator("#email");
    // Evita la carrera del foco inicial: click explícito antes de fill.
    await email.click();
    await email.fill("abc");
    await expect(email).toHaveValue("abc");
    await expect(name).toHaveValue("");
    await page.getByRole("button", { name: messages.auth.register.submitLabel }).click();

    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText(v.nameRequired)).toBeVisible();
    await expect(page.getByText(v.emailInvalid)).toBeVisible();
    await expect(name).toBeFocused();

    const nameColor = await name.evaluate((element) => getComputedStyle(element).borderColor);
    expect(nameColor).not.toBe("rgb(0, 0, 0)");
  });

  test("registro con correo duplicado muestra error bajo Correo", async ({ page }) => {
    const emailValue = `dup-${String(Date.now())}@example.test`;
    const password = "clave1234";

    await page.goto("/register");
    await page.locator("#name").fill("Primero");
    await page.locator("#email").fill(emailValue);
    await page.locator("#password").fill(password);
    await page.locator("#password_confirmation").fill(password);
    await page.getByRole("button", { name: messages.auth.register.submitLabel }).click();
    await expect(page).toHaveURL(/\/proposals/, { timeout: 30_000 });
    await Promise.all([
      page.waitForURL(/\/login$/, { timeout: 30_000 }),
      page.getByRole("button", { name: messages.proposals.sidebar.logout }).click(),
    ]);

    await page.goto("/register");
    await page.locator("#name").fill("Segundo");
    await page.locator("#email").fill(emailValue);
    await page.locator("#password").fill(password);
    await page.locator("#password_confirmation").fill(password);
    await page.getByRole("button", { name: messages.auth.register.submitLabel }).click();

    await expect(page.getByText(v.emailUnique)).toBeVisible({ timeout: 30_000 });
    await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
  });

  test("pie de auth alinea links en desktop y no desborda en 375px", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/login");
    const alternative = page.getByRole("link", { name: messages.auth.login.alternativeLabel });
    const trial = page.getByRole("link", { name: messages.auth.tryWithoutAccount });
    const altBox = await alternative.boundingBox();
    const trialBox = await trial.boundingBox();
    expect(altBox).not.toBeNull();
    expect(trialBox).not.toBeNull();
    if (altBox && trialBox) {
      expect(Math.abs(altBox.y - trialBox.y)).toBeLessThanOrEqual(4);
    }

    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/login");
    const scrollWidth = await page.locator("body").evaluate((element) => element.scrollWidth);
    const clientWidth = await page.locator("body").evaluate((element) => element.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });

  test("registro vacio con foco inicial muestra todos los errores y limpia al ir a login", async ({
    page,
  }) => {
    await page.goto("/register");
    await expect(page.getByLabel(messages.auth.fields.name)).toBeFocused();

    await page.getByRole("button", { name: messages.auth.register.submitLabel }).click();

    await expect(page.getByText(v.nameRequired)).toBeVisible();
    await expect(page.getByText(v.emailRequired)).toBeVisible();
    await expect(page.getByText(v.passwordMin)).toBeVisible();
    await expect(page.getByText(v.passwordRequired)).toBeVisible();
    await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#email")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#password")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#password_confirmation")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel(messages.auth.fields.name)).toBeFocused();

    await Promise.all([
      page.waitForURL(/\/login$/),
      page.getByRole("link", { name: messages.auth.register.alternativeLabel }).click(),
    ]);

    const login = page
      .getByRole("main")
      .filter({ has: page.getByRole("heading", { name: messages.auth.login.title }) });
    await expect(login).toBeVisible();
    await expect(login.getByLabel(messages.common.email)).toBeFocused();
    await expect(login.locator("#email")).not.toHaveAttribute("aria-invalid", "true");
    await expect(login.locator("#password")).not.toHaveAttribute("aria-invalid", "true");
    await expect(login.getByText(v.nameRequired)).toHaveCount(0);
    await expect(login.getByText(v.emailRequired)).toHaveCount(0);
    await expect(login.getByText(v.passwordMin)).toHaveCount(0);
    await expect(login.getByText(v.passwordRequired)).toHaveCount(0);
  });

  test("login vacio hacia register llega sin errores residuales", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel(messages.common.email)).toBeFocused();
    await page.getByRole("button", { name: messages.auth.login.submitLabel }).click();
    await expect(page.getByText(v.emailRequired)).toBeVisible();
    await expect(page.getByText(v.passwordRequired)).toBeVisible();

    await Promise.all([
      page.waitForURL(/\/register$/),
      page.getByRole("link", { name: messages.auth.login.alternativeLabel }).click(),
    ]);

    const register = page
      .getByRole("main")
      .filter({ has: page.getByRole("heading", { name: messages.auth.register.title }) });
    await expect(register).toBeVisible();
    await expect(register.getByLabel(messages.auth.fields.name)).toBeFocused();
    await expect(register.locator("#name")).not.toHaveAttribute("aria-invalid", "true");
    await expect(register.locator("#email")).not.toHaveAttribute("aria-invalid", "true");
    await expect(register.getByText(v.emailRequired)).toHaveCount(0);
    await expect(register.getByText(v.passwordRequired)).toHaveCount(0);
  });
});
