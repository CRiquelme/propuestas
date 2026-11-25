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
