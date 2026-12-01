import { expect, test, type Page, type Response as PlaywrightResponse } from "@playwright/test";
import { origin } from "../src/shared/http/origins";
import { waitForDialogSettled } from "./helpers";

test.setTimeout(90_000);

const proposalsUrl = `${origin("E2E_ORIGIN")}/proposals`;
let userEmail = "";
const userPassword = "password";
let accountNumber = 0;

async function signInViaApi(page: Page): Promise<void> {
  await page.goto("/login");
  await page.evaluate(
    async ({ email, password }) => {
      const csrfResponse = await fetch("/sanctum/csrf-cookie", { credentials: "include" });
      if (!csrfResponse.ok) throw new Error("No se pudo iniciar la sesión segura.");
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
          email,
          password,
          password_confirmation: password,
        }),
      });
      if (!registration.ok) throw new Error("No se pudo crear la cuenta de prueba.");
    },
    { email: userEmail, password: userPassword },
  );
  await page.goto(proposalsUrl);
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({ timeout: 30_000 });
}

async function registerAndLoginViaUi(page: Page): Promise<void> {
  await page.goto("/register");
  await page.getByLabel("Nombre").fill("Carlos de prueba");
  await page.getByLabel("Correo").fill(userEmail);
  await page.getByLabel("Contraseña", { exact: true }).fill(userPassword);
  await page.getByLabel("Confirmar contraseña").fill(userPassword);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page).toHaveURL(proposalsUrl, { timeout: 30_000 });
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/, { timeout: 15_000 });
  await page.getByLabel("Correo").fill(userEmail);
  await page.getByLabel("Contraseña", { exact: true }).fill(userPassword);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(proposalsUrl, { timeout: 15_000 });
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible({ timeout: 30_000 });
}

test.beforeEach(async ({ page }, testInfo) => {
  accountNumber += 1;
  userEmail = `carlos-test-${String(Date.now())}-${String(accountNumber)}@example.test`;
  if (testInfo.title.startsWith("permite registrarse")) {
    await registerAndLoginViaUi(page);
    return;
  }
  await signInViaApi(page);
});

async function responseTitle(response: PlaywrightResponse): Promise<string> {
  const body: unknown = await response.json();
  if (typeof body !== "object" || body === null || !("data" in body))
    throw new Error("La respuesta no contiene la propuesta.");
  const data = body.data;
  if (
    typeof data !== "object" ||
    data === null ||
    !("title" in data) ||
    typeof data.title !== "string"
  ) {
    throw new Error("La respuesta no contiene el título de la propuesta.");
  }
  return data.title;
}

async function expectTitle(page: Page, title: string): Promise<void> {
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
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
}

async function closeProposalData(page: Page): Promise<void> {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

async function createProposal(
  page: Page,
  title: string,
): Promise<{ id: number; response: PlaywrightResponse }> {
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");
  const titleSave = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" && response.url().includes("/api/proposals/"),
  );
  await setTitle(page, title);
  const response = await titleSave;
  expect(response.ok()).toBe(true);
  const id = Number(new URL(response.url()).pathname.split("/").at(-1));
  expect(Number.isSafeInteger(id) && id > 0).toBe(true);
  return { id, response };
}

test("permite registrarse, salir, rechazar una contraseña incorrecta e iniciar sesión", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/, { timeout: 15_000 });
  const unauthenticatedStatus = await page.evaluate(async () => {
    const response = await fetch("/api/me", {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    return response.status;
  });
  expect(unauthenticatedStatus).toBe(401);
  await page.getByLabel("Correo").fill(userEmail);
  await page.getByLabel("Contraseña", { exact: true }).fill("Contraseña equivocada");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.locator("p[role=alert]")).toHaveText("Correo o contraseña incorrectos", {
    timeout: 15_000,
  });
  await page.getByLabel("Contraseña", { exact: true }).fill(userPassword);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(proposalsUrl, { timeout: 15_000 });
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible();
  await page.screenshot({ path: "test-results/paso-11-login.png", fullPage: true });
});

test("la página única muestra el título y la barra lateral se pliega", async ({ page }) => {
  await page.goto(proposalsUrl);
  await expect(page.locator("#contenido-principal h1:visible")).toBeVisible();
  const toggle = page.getByRole("button", { name: "Mostrar u ocultar barra lateral" });
  const barra = page.locator('[data-slot="sidebar"]');
  await expect(barra).toHaveAttribute("data-state", "expanded");
  await expect(page.getByRole("heading", { name: "Crea una propuesta" })).toBeVisible();
  await toggle.click();
  await expect(barra).toHaveAttribute("data-state", "collapsed");
  await expect(barra).toHaveAttribute("data-collapsible", "icon");
  await toggle.click();
  await expect(barra).toHaveAttribute("data-state", "expanded");
  await expect(page.getByRole("button", { name: "Nueva propuesta" })).toBeVisible();
});

test("el doble clic en Nueva propuesta crea una sola propuesta", async ({ page }) => {
  await page.goto(proposalsUrl);
  let creates = 0;
  page.on("response", (response) => {
    if (response.request().method() === "POST" && response.url().includes("/api/proposals"))
      creates += 1;
  });
  await page.getByRole("button", { name: "Nueva propuesta" }).dblclick();
  await expectTitle(page, "Nueva propuesta");
  await expect.poll(() => creates).toBe(1);
  await expect(
    page
      .getByRole("navigation", { name: "Lista de propuestas" })
      .getByRole("button", { name: "Nueva propuesta" }),
  ).toHaveCount(1);
});

test("el listado invita a elegir y reabre la última propuesta al volver", async ({ page }) => {
  await page.goto(proposalsUrl);
  await expect(page.getByRole("heading", { name: "Crea una propuesta" })).toBeVisible();
  const createResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().includes("/api/proposals") &&
      response.ok(),
  );
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await createResponse;
  await expect(page).toHaveURL(proposalsUrl);
  await expectTitle(page, "Nueva propuesta");
  await expect(
    page
      .getByRole("navigation", { name: "Lista de propuestas" })
      .getByRole("button", { name: "Nueva propuesta" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Nueva propuesta" })).toBeVisible({
    timeout: 15_000,
  });
  await page.evaluate(() => {
    window.localStorage.clear();
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Selecciona una propuesta o crea una nueva" }),
  ).toBeVisible({ timeout: 15_000 });
});

test("el listado ordena por última modificación y abre otra propuesta sin cambiar de URL", async ({
  page,
}) => {
  await page.goto(proposalsUrl);
  const first = await createProposal(page, "Propuesta primera");
  expect(await responseTitle(first.response)).toBe("Propuesta primera");
  const second = await createProposal(page, "Propuesta segunda");
  expect(await responseTitle(second.response)).toBe("Propuesta segunda");
  await openProposalData(page);
  const applicantSave = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith("/api/proposals/" + String(second.id)),
  );
  await page.getByLabel("Solicitante").fill("Solicitante segunda");
  const applicantSaveResponse = await applicantSave;
  expect(applicantSaveResponse.ok()).toBe(true);
  await closeProposalData(page);
  const sidebar = page.getByRole("navigation", { name: "Lista de propuestas" });
  const proposalButtons = sidebar.getByRole("button");
  await expect(proposalButtons.nth(0)).toHaveText("Propuesta segunda");

  await sidebar.getByRole("button", { name: "Propuesta primera" }).click();
  await expect(page).toHaveURL(proposalsUrl);
  await expectTitle(page, "Propuesta primera");
  const firstEditSave = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.url().endsWith("/api/proposals/" + String(first.id)),
  );
  await setTitle(page, "Propuesta primera editada");
  const firstEditResponse = await firstEditSave;
  expect(firstEditResponse.ok()).toBe(true);
  expect(await responseTitle(firstEditResponse)).toBe("Propuesta primera editada");
  await expect(proposalButtons.nth(0)).toHaveText("Propuesta primera editada");

  await sidebar.getByRole("button", { name: "Propuesta segunda" }).click();
  await expect(page).toHaveURL(proposalsUrl);
  await expectTitle(page, "Propuesta segunda");
  await openProposalData(page);
  await expect(page.getByLabel("Solicitante")).toHaveValue("Solicitante segunda");
  await closeProposalData(page);
  await page.reload();
  await expectTitle(page, "Propuesta segunda");
  await openProposalData(page);
  await expect(page.getByLabel("Solicitante")).toHaveValue("Solicitante segunda");
  await closeProposalData(page);
  await expect(page.getByRole("columnheader", { name: "Trabajo" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Horas" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Valor hora" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Costo" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Quitar" })).toBeVisible();
  await expect(page.getByRole("table").getByText("Total de ítems", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Totales" }).getByText("Total", { exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/refactor-frontend-1.png", fullPage: true });
});

test("edita cabecera e ítems, conserva borradores, autoguarda y confirma el borrado", async ({
  page,
}) => {
  await page.goto(proposalsUrl);
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");

  await expect(page.getByRole("button", { name: "Datos de la propuesta" })).toBeVisible();
  await setTitle(page, "Cotización de identidad");
  await openProposalData(page);
  await page.getByLabel("Solicitante").fill("Ana Pérez");
  await page.getByLabel("Correo").fill("ana@example.cl");
  await page.getByLabel("Descripción", { exact: true }).fill("Diseño de marca");
  await closeProposalData(page);

  const workInputs = page.getByLabel("Trabajo");
  await expect(page.getByRole("button", { name: "Quitar ítem: sin descripción" })).toBeVisible();
  await workInputs.nth(0).fill("Consultoría");
  await expect(page.getByRole("button", { name: "Quitar ítem: Consultoría" })).toBeVisible();
  await page.getByLabel("Horas").nth(0).fill("2");
  await page.getByLabel("Valor hora").nth(0).fill("25000");
  await page.getByLabel("Valor hora").nth(0).fill("");
  await expect(page.locator('div[role="status"]')).toContainText("Error");
  await expect(page.getByLabel("Valor hora").nth(0)).toHaveValue("");
  await page.getByLabel("Valor hora").nth(0).fill("25000");
  await expect(workInputs.nth(0)).toHaveValue("Consultoría");
  await expect(page.getByLabel("Horas").nth(0)).toHaveValue("2");
  await page.getByRole("button", { name: "Añadir ítem" }).click();
  await workInputs.nth(1).fill("Borrador incompleto");

  await expect(
    page
      .getByRole("table")
      .getByText(/50\.000/)
      .first(),
  ).toBeVisible();
  await expect(page.getByText("Guardado")).toBeVisible();
  await page.reload();
  await expectTitle(page, "Cotización de identidad");
  await openProposalData(page);
  await expect(page.getByLabel("Solicitante")).toHaveValue("Ana Pérez");
  await expect(page.getByLabel("Correo")).toHaveValue("ana@example.cl");
  await expect(page.getByLabel("Descripción", { exact: true })).toHaveValue("Diseño de marca");
  await closeProposalData(page);
  await expect(page.getByLabel("Trabajo").nth(0)).toHaveValue("Consultoría");
  await expect(page.getByLabel("Trabajo").nth(1)).toHaveValue("Borrador incompleto");
  await expect(
    page
      .getByRole("table")
      .getByText(/50\.000/)
      .first(),
  ).toBeVisible();

  await page.getByRole("button", { name: "Quitar ítem: Borrador incompleto" }).click();
  await expect(page.getByLabel("Trabajo")).toHaveCount(1);
  await expect(page.getByText("Borrador incompleto")).toHaveCount(0);

  await page.getByRole("button", { name: "Eliminar propuesta" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expectTitle(page, "Cotización de identidad");

  await page.getByRole("button", { name: "Eliminar propuesta" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page).toHaveURL(proposalsUrl);
  await expect(
    page
      .getByRole("navigation", { name: "Lista de propuestas" })
      .getByRole("button", { name: "Cotización de identidad" }),
  ).toHaveCount(0);
});

test("muestra error de guardado y conserva el valor escrito", async ({ page }) => {
  await page.goto(proposalsUrl);
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");

  await page.route(/\/api\/proposals\/[0-9]+$/, async (route) => {
    if (route.request().method() === "PATCH") {
      await route.fulfill({ status: 500, body: '{"message":"error"}' });
      return;
    }
    await route.continue();
  });

  await openTitleEditor(page);
  const titleInput = page.getByRole("textbox", { name: "Título" });
  await titleInput.fill("Valor que debe conservarse");
  await expect(page.locator('div[role="status"]')).toContainText("Error");
  await expect(titleInput).toHaveValue("Valor que debe conservarse");
});

test("limita el título a 255 caracteres y explica el rechazo de un título largo", async ({
  page,
}) => {
  await page.goto(proposalsUrl);
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");
  await page.route(/\/api\/proposals\/[0-9]+$/, async (route) => {
    if (route.request().method() === "PATCH") {
      await route.fulfill({
        status: 422,
        contentType: "application/json",
        body: JSON.stringify({
          message: "The title field must not be greater than 255 characters.",
          errors: { title: ["The title field must not be greater than 255 characters."] },
        }),
      });
      return;
    }
    await route.continue();
  });

  await openTitleEditor(page);
  const title = page.getByRole("textbox", { name: "Título" });
  await title.fill("T".repeat(300));
  await expect(page.locator('p[role="alert"]')).toHaveText("El título admite hasta 255 caracteres");
  await expect(title).toHaveAttribute("maxlength", "255");
  await expect(title).toHaveValue("T".repeat(255));
});

test("calcula Boleta bruta y Factura neta con tasas 2026", async ({ page }) => {
  await page.goto(proposalsUrl);
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expectTitle(page, "Nueva propuesta");
  await page.getByLabel("Trabajo").first().fill("Servicio profesional");
  await page.getByLabel("Horas").first().fill("5");
  await page.getByLabel("Valor hora").first().fill("20000");

  await page.getByLabel("Tipo de documento").selectOption("receipt");
  await page.getByLabel("Base del monto").selectOption("gross");
  await page.getByLabel("Año de tasas").selectOption("2026");
  await expect(page.getByText("15.250", { exact: false })).toBeVisible();
  await expect(page.getByText("84.750", { exact: false })).toBeVisible();

  await page.getByLabel("Tipo de documento").selectOption("invoice");
  await page.getByLabel("Base del monto").selectOption("net");
  await expect(page.getByText("$19.000", { exact: true })).toBeVisible();
  await expect(page.getByText("$119.000", { exact: true })).toBeVisible();
  await expect(page.getByText("Guardado")).toBeVisible();
  await page.locator("main").first().screenshot({ path: "test-results/issue-3.png" });
});

test("el botón destructivo conserva contraste AA en tema claro y oscuro", async ({ page }) => {
  await page.goto(proposalsUrl);
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  const button = page.getByRole("button", { name: "Eliminar propuesta" });
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });

  for (const theme of ["light", "dark"] as const) {
    await page.locator("html").evaluate((element, nextTheme) => {
      element.classList.toggle("dark", nextTheme === "dark");
    }, theme);
    const measurement = await button.evaluate((element) => {
      const context = document.createElement("canvas").getContext("2d");
      if (!context) throw new Error("No se pudo medir el contraste en canvas.");
      const pixel = (color: string): [number, number, number] => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const data = context.getImageData(0, 0, 1, 1).data;
        return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0];
      };
      const composite = (foreground: string, background: string): [number, number, number] => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = background;
        context.fillRect(0, 0, 1, 1);
        context.fillStyle = foreground;
        context.fillRect(0, 0, 1, 1);
        const data = context.getImageData(0, 0, 1, 1).data;
        return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0];
      };
      const style = getComputedStyle(element);
      let ancestor: HTMLElement | null = element.parentElement;
      while (
        ancestor &&
        Number.parseFloat(getComputedStyle(ancestor).backgroundColor.split(",").at(-1) ?? "1") === 0
      ) {
        ancestor = ancestor.parentElement;
      }
      const backdrop = pixel(ancestor ? getComputedStyle(ancestor).backgroundColor : "#fff");
      const background = composite(style.backgroundColor, `rgb(${backdrop.join(",")})`);
      const foreground = pixel(style.color);
      const luminance = (rgb: [number, number, number]): number => {
        const linear = (channel: number): number => {
          const normalized = channel / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        };
        return linear(rgb[0]) * 0.2126 + linear(rgb[1]) * 0.7152 + linear(rgb[2]) * 0.0722;
      };
      const light = Math.max(luminance(foreground), luminance(background));
      const dark = Math.min(luminance(foreground), luminance(background));
      return {
        ratio: (light + 0.05) / (dark + 0.05),
        foreground: style.color,
        background: style.backgroundColor,
      };
    });
    console.log(
      `Contraste ${theme}: ${measurement.ratio.toFixed(2)}:1 (${measurement.foreground} sobre ${measurement.background})`,
    );
    expect(
      measurement.ratio,
      `Contraste del tema ${theme}: ${JSON.stringify(measurement)}`,
    ).toBeGreaterThanOrEqual(4.5);
  }
});

test("la barra lateral móvil se abre, navega y se cierra sin desbordamiento", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(proposalsUrl);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);

  await page.getByRole("button", { name: "Abrir propuestas" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Nueva propuesta" }).click();
  await expect(page).toHaveURL(proposalsUrl);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("button", { name: "Abrir propuestas" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await waitForDialogSettled(page);
  await page.screenshot({
    path: "test-results/sidebar-mobile-open.png",
    animations: "disabled",
  });
  await page
    .getByRole("navigation", { name: "Lista de propuestas" })
    .getByRole("button", { name: "Nueva propuesta" })
    .click();
  await expectTitle(page, "Nueva propuesta");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
});

test("recuerda la última propuesta del usuario y abre las rutas viejas en el mismo lugar", async ({
  page,
}) => {
  await page.goto(proposalsUrl);
  const first = await createProposal(page, "Propia A");
  const second = await createProposal(page, "Propia B");
  const sidebar = page.getByRole("navigation", { name: "Lista de propuestas" });
  await sidebar.getByRole("button", { name: "Propia A" }).click();
  await expectTitle(page, "Propia A");
  await page.reload();
  await expectTitle(page, "Propia A");

  await page.goto(`/proposals/${String(second.id)}`);
  await expect(page).toHaveURL(proposalsUrl);
  await expectTitle(page, "Propia B");
  await page.goto(`/proposals/${String(first.id + second.id + 100000)}`);
  await expect(page).toHaveURL(proposalsUrl);
  await expect(
    page.getByRole("heading", { name: "Selecciona una propuesta o crea una nueva" }),
  ).toBeVisible();
  await expect(page.locator("p[role=alert]")).toHaveCount(0);
});

test("/proposals/0 y /proposals/abc muestran el listado sin reabrir el recuerdo", async ({
  page,
}) => {
  await page.goto(proposalsUrl);
  await createProposal(page, "Ultima abierta");
  await expectTitle(page, "Ultima abierta");

  for (const invalid of ["0", "abc"]) {
    await page.goto(`/proposals/${invalid}`);
    await expect(page).toHaveURL(proposalsUrl);
    await expect(
      page.getByRole("heading", { name: "Selecciona una propuesta o crea una nueva" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ultima abierta" })).toHaveCount(0);
    await expect(page.locator("p[role=alert]")).toHaveCount(0);
  }
});

test("sin sesión las páginas de propuestas van a iniciar sesión", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto(proposalsUrl);
  await expect(page).toHaveURL(/\/login$/);
  await page.goto(`/proposals/${String(Date.now())}`);
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
});

test("en el listado solo aparecen las propuestas propias", async ({ page }) => {
  await page.goto(proposalsUrl);
  await createProposal(page, "Secreta de A");
  const sidebar = page.getByRole("navigation", { name: "Lista de propuestas" });
  await expect(sidebar.getByRole("button", { name: "Secreta de A" })).toBeVisible();
  const otherEmail = `otra-${userEmail}`;
  await page.evaluate(
    async ({ email, password }) => {
      const csrf = async (): Promise<void> => {
        const response = await fetch("/sanctum/csrf-cookie", { credentials: "include" });
        if (!response.ok) throw new Error("No se pudo iniciar la sesión segura.");
      };
      const token = (): string =>
        decodeURIComponent(
          document.cookie
            .split("; ")
            .find((cookie) => cookie.startsWith("XSRF-TOKEN="))
            ?.slice("XSRF-TOKEN=".length) ?? "",
        );
      await csrf();
      await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
        headers: { "X-XSRF-TOKEN": token() },
      });
      await csrf();
      const registration = await fetch("/api/register", {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "X-XSRF-TOKEN": token(),
        },
        body: JSON.stringify({
          name: "Otra persona",
          email,
          password,
          password_confirmation: password,
        }),
      });
      if (!registration.ok) throw new Error("No se pudo crear la otra cuenta.");
    },
    { email: otherEmail, password: userPassword },
  );
  await page.goto(proposalsUrl);
  await expect(sidebar.getByRole("button", { name: "Secreta de A" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Crea una propuesta" })).toBeVisible();
});
