import { expect, type Locator, type Page } from "@playwright/test";

export type CaptureTheme = "claro" | "oscuro";

export async function waitForDialogSettled(page: Page): Promise<void> {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveAttribute("data-state", "open");
  await dialog.evaluate(async (element) => {
    const animations = element
      .getAnimations({ subtree: true })
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity);
    await Promise.all(animations.map((animation) => animation.finished));
  });
}

export async function waitForAlertDialogSettled(page: Page): Promise<void> {
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await dialog.evaluate(async (element) => {
    const animations = element
      .getAnimations({ subtree: true })
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity);
    await Promise.all(animations.map((animation) => animation.finished));
  });
}

export async function createAccountViaApi(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto("/login");
  await page.evaluate(
    async ({ userEmail, userPassword }) => {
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
          name: "Carlos de capturas",
          email: userEmail,
          password: userPassword,
          password_confirmation: userPassword,
        }),
      });
      if (!registration.ok) throw new Error("No se pudo crear la cuenta de capturas.");
    },
    { userEmail: email, userPassword: password },
  );
}

export async function prepareCapture(page: Page, theme: CaptureTheme): Promise<void> {
  await page.locator("html").evaluate((element, nextTheme) => {
    element.classList.toggle("dark", nextTheme === "oscuro");
  }, theme);
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });
  });
}

export async function captureScreen(
  page: Page,
  screen: string,
  width: number,
  theme: CaptureTheme,
  options: { fullPage?: boolean; mask?: Locator[]; target?: Locator } = {},
): Promise<void> {
  await prepareCapture(page, theme);
  if (width === 390) {
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", width);
  }
  const captureOptions = {
    path: `test-results/visual/${screen}-${String(width)}-${theme}.png`,
    animations: "disabled" as const,
    caret: "hide" as const,
    mask: options.mask ?? [],
  };
  if (options.target) {
    await options.target.screenshot(captureOptions);
    return;
  }
  await page.screenshot({ ...captureOptions, fullPage: options.fullPage ?? false });
}
