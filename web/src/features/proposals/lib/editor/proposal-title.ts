import { messages } from "@/i18n/es";

export function proposalTitle(title: string): string {
  return title || messages.common.newProposal;
}

const finishTitleKeys = new Set(["Enter", "Escape"]);

export function finishTitleEditOnKeyDown(
  event: { key: string; preventDefault: () => void },
  onFinishEdit: () => void,
): void {
  if (!finishTitleKeys.has(event.key)) return;
  event.preventDefault();
  onFinishEdit();
}

export function preventBlurOnMouseDown(event: { preventDefault: () => void }): void {
  event.preventDefault();
}
