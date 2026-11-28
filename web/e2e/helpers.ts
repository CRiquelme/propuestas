import { expect, type Page } from "@playwright/test";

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
