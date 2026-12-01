import { expect, test, type Locator, type Page, type Route } from "@playwright/test";
import { origin } from "../src/shared/http/origins";
import {
  captureScreen,
  createAccountViaApi,
  waitForAlertDialogSettled,
  waitForDialogSettled,
  type CaptureTheme,
} from "./helpers";

test.setTimeout(180_000);
test.use({
  reducedMotion: "reduce",
  launchOptions: {
    args: [
      "--disable-gpu",
      "--disable-lcd-text",
      "--font-render-hinting=none",
      "--disable-font-subpixel-positioning",
      "--disable-skia-runtime-opts",
      "--disable-partial-raster",
      "--force-device-scale-factor=1",
    ],
  },
});

const proposalsUrl = `${origin("E2E_ORIGIN")}/proposals`;
const accountPassword = "password";
let accountNumber = 0;

const viewports = [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
] as const;

type Viewport = (typeof viewports)[number];

const bannerText = "Modo prueba: nada de lo que hagas se guardará.";
const saveErrorMessage =
  "No se guardaron los cambios. El texto editado sigue aquí; puedes reintentar.";

const trialItems = [
  { work: "Diagnóstico", hours: "2", rate: "20000" },
  { work: "Diseño", hours: "3", rate: "25000" },
] as const;

const editorData = {
  title: "Cotización de capturas",
  applicant: "Ana Pérez",
  email: "ana.capturas@example.cl",
  description: "Diseño e implementación",
  items: [
    { work: "Diagnóstico", hours: "2", rate: "20000" },
    { work: "Diseño", hours: "3", rate: "25000" },
    { work: "Implementación", hours: "4", rate: "30000" },
  ],
} as const;

async function waitForSaved(page: Page): Promise<void> {
  await expect(page.locator('div[role="status"]')).toContainText("Guardado", { timeout: 15_000 });
}

async function expectTitle(page: Page, title: string): Promise<void> {
  await expect(page.getByRole("heading", { name: title })).toBeVisible({ timeout: 15_000 });
}

async function openTitleEditor(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Editar título" }).click();
}

async function setTitle(page: Page, title: string): Promise<void> {
  await openTitleEditor(page);
  const titleInput = page.getByRole("textbox", { name: "Título" });
  await titleInput.fill(title);
  await titleInput.press("Tab");
}

async function openProposalData(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Datos de la propuesta" }).click();
  await waitForDialogSettled(page);
}

async function closeProposalData(page: Page): Promise<void> {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

async function createProposal(page: Page, viewport: Viewport): Promise<void> {
  if (viewport.width === 390) {
    await page.getByRole("button", { name: "Abrir propuestas" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await waitForDialogSettled(page);
    const create = page.getByRole("dialog").getByRole("button", { name: "Nueva propuesta" });
    await expect(create).toBeEnabled({ timeout: 15_000 });
    await create.click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  } else {
    const create = page.getByRole("button", { name: "Nueva propuesta" });
    await expect(create).toBeEnabled({ timeout: 15_000 });
    await create.click();
  }
  await expectTitle(page, "Nueva propuesta");
}

async function fillTrial(page: Page, viewport: Viewport): Promise<void> {
  await createProposal(page, viewport);
  await setTitle(page, "Prueba de capturas");
  for (const [index, item] of trialItems.entries()) {
    if (index > 0) await page.getByRole("button", { name: "Añadir ítem" }).click();
    await page.getByLabel("Trabajo").nth(index).fill(item.work);
    await page.getByLabel("Horas").nth(index).fill(item.hours);
    await page.getByLabel("Valor hora").nth(index).fill(item.rate);
  }
  await expect(page.getByLabel("Trabajo")).toHaveCount(trialItems.length);
  await expect(page.getByText(bannerText)).toBeVisible();
  await waitForSaved(page);
}

async function fillEditor(page: Page, viewport: Viewport): Promise<void> {
  await createProposal(page, viewport);
  await setTitle(page, editorData.title);
  await openProposalData(page);
  await page.getByLabel("Solicitante").fill(editorData.applicant);
  await page.getByLabel("Correo").fill(editorData.email);
  await page.getByLabel("Descripción", { exact: true }).fill(editorData.description);
  await closeProposalData(page);
  for (const [index, item] of editorData.items.entries()) {
    if (index > 0) await page.getByRole("button", { name: "Añadir ítem" }).click();
    await page.getByLabel("Trabajo").nth(index).fill(item.work);
    await page.getByLabel("Horas").nth(index).fill(item.hours);
    await page.getByLabel("Valor hora").nth(index).fill(item.rate);
  }
  await page.getByLabel("Tipo de documento").selectOption("invoice");
  await page.getByLabel("Base del monto").selectOption("net");
  await page.getByLabel("Año de tasas").selectOption("2026");
  await expect(page.getByLabel("Trabajo")).toHaveCount(editorData.items.length);
  await expectTitle(page, editorData.title);
  await expect(page.getByRole("table").getByText("$235.000", { exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Totales" })).toBeVisible();
  await waitForSaved(page);
}

function saveStatusMask(page: Page) {
  return [page.getByRole("status")];
}

async function capture(
  page: Page,
  viewport: Viewport,
  screen: string,
  theme: CaptureTheme = "claro",
  options: {
    fullPage?: boolean;
    mask?: ReturnType<typeof saveStatusMask>;
    target?: Locator;
  } = {},
): Promise<void> {
  await captureScreen(page, screen, viewport.width, theme, options);
}

function editorContent(page: Page): Locator {
  return page.locator('#contenido-principal [data-slot="scroll-area-viewport"] > div').first();
}

for (const viewport of viewports) {
  test(`capturas visuales a ${String(viewport.width)}x${String(viewport.height)}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    accountNumber += 1;
    const email = `capturas-${String(Date.now())}-${String(accountNumber)}@example.test`;

    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
    await capture(page, viewport, "login");
    await capture(page, viewport, "login", "oscuro");

    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Crear cuenta" })).toBeVisible();
    await capture(page, viewport, "register");

    await createAccountViaApi(page, email, accountPassword);
    await page.goto(proposalsUrl);
    await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({
      timeout: 15_000,
    });
    await createProposal(page, viewport);
    await setTitle(page, "Propuesta de lista");
    await waitForSaved(page);
    await page.goto(`${proposalsUrl}/0`);
    await expect(page).toHaveURL(proposalsUrl, { timeout: 15_000 });
    await expect(
      page.getByRole("heading", { name: "Selecciona una propuesta o crea una nueva" }),
    ).toBeVisible({ timeout: 15_000 });
    await capture(page, viewport, "listado");

    if (viewport.width === 390) {
      await page.getByRole("button", { name: "Abrir propuestas" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await waitForDialogSettled(page);
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      });
      await page.mouse.move(10, 10);
      await expect(page.locator('[data-slot="tooltip-content"]:visible')).toHaveCount(0);
      await capture(page, viewport, "sidebar-abierta");
      await capture(page, viewport, "sidebar-abierta", "oscuro");
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Mostrar u ocultar barra lateral" })
        .click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }

    await page.goto("/prueba");
    await fillTrial(page, viewport);
    await capture(page, viewport, "prueba", "claro", { mask: saveStatusMask(page) });

    await page.goto(proposalsUrl);
    await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({
      timeout: 15_000,
    });
    await fillEditor(page, viewport);
    await capture(page, viewport, "editor", "claro", {
      target: editorContent(page),
      mask: saveStatusMask(page),
    });
    await capture(page, viewport, "editor", "oscuro", {
      target: editorContent(page),
      mask: saveStatusMask(page),
    });
    await openProposalData(page);
    await capture(page, viewport, "editor-datos", "claro", {
      target: editorContent(page),
      mask: saveStatusMask(page),
    });
    await capture(page, viewport, "editor-datos", "oscuro", {
      target: editorContent(page),
      mask: saveStatusMask(page),
    });
    await closeProposalData(page);

    await page.getByRole("button", { name: "Eliminar propuesta" }).click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await waitForAlertDialogSettled(page);
    await capture(page, viewport, "confirmar-borrado", "claro", {
      mask: saveStatusMask(page),
    });
    await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);

    await page.route(/\/api\/proposals\/[0-9]+$/, async (route) => {
      if (route.request().method() === "PATCH") {
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ message: saveErrorMessage }),
        });
        return;
      }
      await route.continue();
    });
    await openTitleEditor(page);
    await page.getByRole("textbox", { name: "Título" }).fill("Error de guardado");
    await expect(page.locator('div[role="status"]')).toContainText("Error", { timeout: 15_000 });
    await expect(page.getByText(saveErrorMessage)).toBeVisible();
    await capture(page, viewport, "error-guardado");
    await page.unroute(/\/api\/proposals\/[0-9]+$/);

    const heldRoutes: Route[] = [];
    await page.route("**/api/me", (route) => {
      heldRoutes.push(route);
    });
    await page.goto("/proposals", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("status").first()).toHaveAttribute("aria-busy", "true");
    await capture(page, viewport, "cargando");
    await Promise.all(heldRoutes.map(async (route) => route.continue()));
    await page.unroute("**/api/me");
  });
}
