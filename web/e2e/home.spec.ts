import { expect, test } from "@playwright/test";

test("la portada muestra el título y la barra lateral se pliega", async ({ page }) => {
  test.skip(true, "La barra lateral y su prueba vuelven en el issue 2.");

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

test("crea una propuesta, autoguarda el ítem y lo recupera al recargar", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Nueva propuesta" }).click();
  await expect(page.getByRole("heading", { name: "Nueva propuesta" })).toBeVisible();

  await page.getByLabel("Título").fill("Diseño de landing");
  await page.getByLabel("Trabajo").fill("Diseño");
  await page.getByLabel("Horas").fill("2");

  await expect(page.getByText("$40.000")).toBeVisible();
  await expect(page.getByText("Guardado")).toBeVisible();

  await page.reload();

  await expect(page.getByLabel("Título")).toHaveValue("Diseño de landing");
  await expect(page.getByLabel("Trabajo")).toHaveValue("Diseño");
  await expect(page.getByLabel("Horas")).toHaveValue("2");
  await expect(page.getByText("$40.000")).toBeVisible();
  await expect(page.getByText("Guardado")).toBeVisible();
  await page.screenshot({ path: "../evidence/issue-1.png", fullPage: true });
});