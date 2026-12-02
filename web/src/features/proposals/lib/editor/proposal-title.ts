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

export function proposalTitleAction(
  editing: boolean,
  onStartEdit: () => void,
  onFinishEdit: () => void,
): {
  ariaLabel: string;
  onClick: () => void;
  onMouseDown: ((event: { preventDefault: () => void }) => void) | undefined;
  icon: "check" | "pencil";
} {
  if (editing) {
    return {
      ariaLabel: messages.editor.header.saveTitle,
      onClick: onFinishEdit,
      onMouseDown: preventBlurOnMouseDown,
      icon: "check",
    };
  }

  return {
    ariaLabel: messages.editor.header.editTitle,
    onClick: onStartEdit,
    onMouseDown: undefined,
    icon: "pencil",
  };
}
