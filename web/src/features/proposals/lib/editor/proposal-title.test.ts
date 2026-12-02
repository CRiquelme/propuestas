import { messages } from "@/i18n/es";
import { describe, expect, it, vi } from "vitest";
import {
  finishTitleEditOnKeyDown,
  preventBlurOnMouseDown,
  proposalTitle,
  proposalTitleAction,
} from "./proposal-title";

describe("proposalTitle", () => {
  it("conserva un título escrito", () => {
    expect(proposalTitle("Propuesta de diseño")).toBe("Propuesta de diseño");
  });

  it("usa el texto común cuando el título está vacío", () => {
    expect(proposalTitle("")).toBe(messages.common.newProposal);
  });
});

describe("finishTitleEditOnKeyDown", () => {
  it("cierra con Enter o Escape", () => {
    const onFinishEdit = vi.fn();
    const preventDefault = vi.fn();
    finishTitleEditOnKeyDown({ key: "Enter", preventDefault }, onFinishEdit);
    finishTitleEditOnKeyDown({ key: "Escape", preventDefault }, onFinishEdit);
    expect(onFinishEdit).toHaveBeenCalledTimes(2);
    expect(preventDefault).toHaveBeenCalledTimes(2);
  });

  it("ignora otras teclas", () => {
    const onFinishEdit = vi.fn();
    const preventDefault = vi.fn();
    finishTitleEditOnKeyDown({ key: "a", preventDefault }, onFinishEdit);
    expect(onFinishEdit).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();
  });
});

describe("preventBlurOnMouseDown", () => {
  it("previene el default del mouse down", () => {
    const preventDefault = vi.fn();
    preventBlurOnMouseDown({ preventDefault });
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });
});

describe("proposalTitleAction", () => {
  it("configura el botón de guardar al editar", () => {
    const onStartEdit = vi.fn();
    const onFinishEdit = vi.fn();
    const action = proposalTitleAction(true, onStartEdit, onFinishEdit);
    expect(action.ariaLabel).toBe(messages.editor.header.saveTitle);
    expect(action.icon).toBe("check");
    expect(action.onMouseDown).toBe(preventBlurOnMouseDown);
    action.onClick();
    expect(onFinishEdit).toHaveBeenCalledTimes(1);
    expect(onStartEdit).not.toHaveBeenCalled();
  });

  it("configura el botón de lápiz en lectura", () => {
    const onStartEdit = vi.fn();
    const onFinishEdit = vi.fn();
    const action = proposalTitleAction(false, onStartEdit, onFinishEdit);
    expect(action.ariaLabel).toBe(messages.editor.header.editTitle);
    expect(action.icon).toBe("pencil");
    expect(action.onMouseDown).toBeUndefined();
    action.onClick();
    expect(onStartEdit).toHaveBeenCalledTimes(1);
    expect(onFinishEdit).not.toHaveBeenCalled();
  });
});
