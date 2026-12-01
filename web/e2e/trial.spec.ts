import { expect, test, type Page } from "@playwright/test";
import { origin } from "../src/shared/http/origins";
import { waitForDialogSettled } from "./helpers";

test.setTimeout(60_000);

const baseUrl = origin("E2E_ORIGIN");
const bannerText = "Modo prueba: nada de lo que hagas se guardará.";

type RequestLog = { forbidden: string[]; api: string[] };

function watchRequests(page: Page): RequestLog {
  const log: RequestLog = { forbidden: [], api: [] };
  page.on("request", (request) => {
    const parsed = new URL(request.url());
    if (parsed.origin !== baseUrl) return;
    const path = parsed.pathname;
    if (path.startsWith("/api/")) log.api.push(path);
    if (path === "/api/me" || path.startsWith("/api/proposals") || path.startsWith("/api/items"))
      log.forbidden.push(path);
  });
  return log;
}

async function expectTitle(page: Page, title: string): Promise<void> {
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
}

async function setTitle(page: Page, title: string): Promise<void> {
  await page.getByRole("button", { name: "Editar título" }).click();
  const titleInput = page.getByRole("textbox", { name: "Título" });
  await titleInput.fill(title);
  await titleInput.press("Tab");
}

async function createAccount(page: Page): Promise<void> {
  await page.goto("/login");
  await page.evaluate(async () => {
    const csrf = await fetch("/sanctum/csrf-cookie", { credentials: "include" });
    if (!csrf.ok) throw new Error("No se pudo iniciar la sesión segura.");
    const token = decodeURIComponent(
      document.cookie
        .split("; ")
        .find((cookie) => cookie.startsWith("XSRF-TOKEN="))
        ?.slice("XSRF-TOKEN=".length) ?? "",
    );
    const response = await fetch("/api/register", {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": token,
      },
      body: JSON.stringify({
        name: "Invitado con cuenta",
        email: `sesion-${String(Date.now())}@example.test`,
        password: "password",
        password_confirmation: "password",
      }),
    });
    if (!response.ok) throw new Error("No se pudo crear la cuenta de prueba.");
  });
}

test("el modo prueba se crea y edita sin peticiones y se pierde al recargar", async ({ page }) => {
  const log = watchRequests(page);
  await page.goto("/login");
  await page.getByRole("link", { name: "Probar sin cuenta" }).click();
  await expect(page).toHaveURL(/\/prueba$/);
  await expect(page.getByText(bannerText)).toBeVisible();
  const createAccountLink = page.getByRole("link", { name: "Crear cuenta" });
  await expect(createAccountLink).toBeVisible();

  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");
  await setTitle(page, "Prueba sin cuenta");
  await page.getByLabel("Trabajo").nth(0).fill("Diagnóstico");
  await page.getByLabel("Horas").nth(0).fill("3");
  await page.getByLabel("Valor hora").nth(0).fill("20000");
  await expect(page.getByRole("table").getByText("$60.000", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Guardado")).toBeVisible();

  const storageKeys = await page.evaluate(() =>
    Object.keys(window.localStorage).filter((key) => /propuesta|proposal|last-opened/i.test(key)),
  );
  expect(storageKeys).toEqual([]);
  const cookieNames = await page.evaluate(() =>
    document.cookie
      .split("; ")
      .map((cookie) => cookie.split("=")[0] ?? "")
      .filter((name) => /propuesta|proposal/i.test(name)),
  );
  expect(cookieNames).toEqual([]);
  expect(log.forbidden).toEqual([]);
  expect(log.api).toEqual([]);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Crea una propuesta" })).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Lista de propuestas" })
      .getByRole("button", { name: "Prueba sin cuenta" }),
  ).toHaveCount(0);
  expect(log.forbidden).toEqual([]);
  expect(log.api).toEqual([]);

  await page.getByRole("link", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(/\/register$/);
  expect(log.forbidden).toEqual([]);
  expect(log.api).toEqual([]);
});

test("el modo prueba no usa una sesión abierta en el mismo navegador", async ({ page }) => {
  await createAccount(page);
  const log = watchRequests(page);
  await page.goto("/login");
  await page.getByRole("link", { name: "Probar sin cuenta" }).click();
  await expect(page).toHaveURL(/\/prueba$/);
  await expect(page.getByRole("heading", { name: "Crea una propuesta" })).toBeVisible();
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Crea una propuesta" })).toBeVisible();
  expect(log.forbidden).toEqual([]);
  expect(log.api).toEqual([]);
});

test("ignora horas negativas en los totales del modo prueba", async ({ page }) => {
  const log = watchRequests(page);
  await page.goto("/prueba");
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await page.getByLabel("Trabajo").first().fill("Diagnóstico");
  await page.getByLabel("Horas").first().fill("-5");
  await expect(page.getByRole("table").getByText("$0", { exact: true }).first()).toBeVisible();
  const totals = page.getByRole("region", { name: "Totales" });
  await expect(totals.getByRole("term").filter({ hasText: "Neto" })).toBeVisible();
  await expect(totals.getByText("$0", { exact: true })).toHaveCount(3);
  expect(log.forbidden).toEqual([]);
  expect(log.api).toEqual([]);
});

type Box = { x: number; y: number; width: number; height: number };

function boxesIntersect(a: Box, b: Box): boolean {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

function requireBox(box: Box | null): Box {
  expect(box).not.toBeNull();
  if (!box) throw new Error("boundingBox ausente");
  return box;
}

test("la franja queda arriba sin tapar la barra ni el título del sidebar", async ({ page }) => {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto("/prueba");
    const banner = page.getByText(bannerText);
    await expect(banner).toBeVisible();
    const bannerBox = await banner.boundingBox();
    expect(bannerBox).not.toBeNull();
    expect(bannerBox?.y ?? 0).toBeLessThan(80);
    await expect(page.getByRole("link", { name: "Crear cuenta" })).toBeVisible();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", viewport.width);

    if (viewport.width === 1280) {
      const heading = page.getByText("Propuestas", { exact: true }).first();
      await expect(heading).toBeVisible();
      const headingBox = await heading.boundingBox();
      expect(headingBox).not.toBeNull();
      expect(boxesIntersect(requireBox(bannerBox), requireBox(headingBox))).toBe(false);

      const toggle = page.getByRole("button", { name: "Mostrar u ocultar barra lateral" });
      await expect(toggle).toBeVisible();
      const toggleBox = await toggle.boundingBox();
      expect(toggleBox).not.toBeNull();
      expect(boxesIntersect(requireBox(bannerBox), requireBox(toggleBox))).toBe(false);

      const create = page.getByRole("button", { name: "Nueva propuesta" }).first();
      await expect(create).toBeVisible();
      const createBox = await create.boundingBox();
      expect(createBox).not.toBeNull();
      expect(boxesIntersect(requireBox(bannerBox), requireBox(createBox))).toBe(false);
    }

    if (viewport.width === 390) {
      const openSidebar = page.getByRole("button", { name: "Abrir propuestas" });
      await expect(openSidebar).toBeVisible();
      const openBox = await openSidebar.boundingBox();
      expect(openBox).not.toBeNull();
      expect(boxesIntersect(requireBox(bannerBox), requireBox(openBox))).toBe(false);
      await openSidebar.click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await waitForDialogSettled(page);
      const heading = page.getByRole("dialog").getByText("Propuestas", { exact: true });
      await expect(heading).toBeVisible();
      const headingBox = await heading.boundingBox();
      expect(headingBox).not.toBeNull();
      expect(boxesIntersect(requireBox(bannerBox), requireBox(headingBox))).toBe(false);
    }

    await page.screenshot({
      path: `test-results/trial-${String(viewport.width)}.png`,
      animations: "disabled",
      fullPage: true,
    });
  }
});

test("al colapsar, el trigger queda centrado dentro del sidebar", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/prueba");
  const toggle = page.getByRole("button", { name: "Mostrar u ocultar barra lateral" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  const sidebar = page.locator('[data-slot="sidebar-container"]');
  await expect(sidebar).toBeVisible();
  await expect(page.locator('[data-slot="sidebar"][data-state="collapsed"]')).toHaveCount(1);
  await sidebar.evaluate(async (element) => {
    const animations = element
      .getAnimations({ subtree: true })
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity);
    await Promise.all(animations.map((animation) => animation.finished));
  });
  const sidebarBox = requireBox(await sidebar.boundingBox());
  const toggleBox = requireBox(await toggle.boundingBox());
  expect(toggleBox.x).toBeGreaterThanOrEqual(sidebarBox.x - 2);
  expect(toggleBox.x + toggleBox.width).toBeLessThanOrEqual(sidebarBox.x + sidebarBox.width + 2);
  expect(toggleBox.y).toBeGreaterThanOrEqual(sidebarBox.y - 2);
  expect(toggleBox.y + toggleBox.height).toBeLessThanOrEqual(sidebarBox.y + sidebarBox.height + 2);
  const sidebarCenterX = sidebarBox.x + sidebarBox.width / 2;
  const toggleCenterX = toggleBox.x + toggleBox.width / 2;
  expect(Math.abs(sidebarCenterX - toggleCenterX)).toBeLessThanOrEqual(2);
});
