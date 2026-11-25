import { expect, test } from "@playwright/test";

test("la portada muestra el título y la barra lateral se pliega", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Propuestas" })).toBeVisible();
  const nueva = page.getByRole("button", { name: "Nueva propuesta" });
  await expect(nueva).toBeVisible();
  const barra = page.locator('[data-slot="sidebar"]');
  await expect(barra).toHaveAttribute("data-state", "expanded");
  await page.getByRole("button", { name: "Plegar barra lateral" }).click();
  await expect(barra).toHaveAttribute("data-state", "collapsed");
  await expect(nueva).not.toBeInViewport();
  await page.getByRole("button", { name: "Desplegar barra lateral" }).click();
  await expect(nueva).toBeVisible();
});

test("edita cabecera e ítems, conserva borradores, autoguarda y confirma el borrado", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expect(page.getByRole("heading", { name: "Nueva propuesta" })).toBeVisible();

  await expect(page.getByRole("button", { name: "Mostrar datos de la propuesta" })).toBeVisible();
  await page.getByLabel("Título").fill("Cotización de identidad");
  await page.getByRole("button", { name: "Mostrar datos de la propuesta" }).click();
  await page.getByLabel("Solicitante").fill("Ana Pérez");
  await page.getByLabel("Correo").fill("ana@example.cl");
  await page.getByLabel("Descripción").fill("Diseño de marca");

  await page.getByRole("button", { name: "Añadir ítem" }).click();
  const workInputs = page.getByLabel("Trabajo");
  await workInputs.nth(0).fill("Consultoría");
  await page.getByLabel("Horas").nth(0).fill("2");
  await page.getByLabel("Valor hora").nth(0).fill("25000");
  await workInputs.nth(1).fill("Borrador incompleto");

  await expect(page.getByText("$50.000").first()).toBeVisible();
  await expect(page.getByText("Guardado")).toBeVisible();
  await page.screenshot({ path: "../evidence/issue-2.png", fullPage: true });

  await page.reload();
  await expect(page.getByLabel("Título")).toHaveValue("Cotización de identidad");
  await page.getByRole("button", { name: "Mostrar datos de la propuesta" }).click();
  await expect(page.getByLabel("Solicitante")).toHaveValue("Ana Pérez");
  await expect(page.getByLabel("Correo")).toHaveValue("ana@example.cl");
  await expect(page.getByLabel("Descripción")).toHaveValue("Diseño de marca");
  await expect(page.getByLabel("Trabajo").nth(0)).toHaveValue("Consultoría");
  await expect(page.getByLabel("Trabajo").nth(1)).toHaveValue("Borrador incompleto");
  await expect(page.getByText("$50.000").first()).toBeVisible();

  await page.getByRole("button", { name: "Quitar ítem" }).nth(1).click();
  await expect(page.getByLabel("Trabajo")).toHaveCount(1);
  await expect(page.getByText("Borrador incompleto")).toHaveCount(0);

  await page.getByRole("button", { name: "Eliminar propuesta" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("heading", { name: "Cotización de identidad" })).toBeVisible();

  await page.getByRole("button", { name: "Eliminar propuesta" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Eliminar" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Cotización de identidad" })).toHaveCount(0);
});
test("muestra error de guardado y conserva el valor escrito", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expect(page.getByLabel("Título")).toBeVisible();

  await page.route(/\/api\/proposals\/[0-9]+$/, async (route) => {
    if (route.request().method() === "PATCH") {
      await route.fulfill({ status: 500, body: "{\"message\":\"error\"}" });
      return;
    }
    await route.continue();
  });

  await page.getByLabel("Título").fill("Valor que debe conservarse");
  await expect(page.locator('div[role="status"]')).toContainText("Error");
  await expect(page.getByLabel("Título")).toHaveValue("Valor que debe conservarse");
});