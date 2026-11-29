import { describe, expect, it } from "vitest";
import { initialProposalHeaderState, proposalHeaderState } from "./proposal-header-state";

describe("proposalHeaderState", () => {
  it("empieza con el título en lectura y el drawer cerrado", () => {
    expect(initialProposalHeaderState).toEqual({ editingTitle: false, dataOpen: false });
  });

  it("abre y cierra el drawer de datos", () => {
    const opened = proposalHeaderState(initialProposalHeaderState, {
      type: "setDataOpen",
      open: true,
    });
    expect(opened).toEqual({ editingTitle: false, dataOpen: true });
    expect(proposalHeaderState(opened, { type: "setDataOpen", open: false })).toEqual(
      initialProposalHeaderState,
    );
  });

  it("entra y sale de la edición del título sin abrir el drawer", () => {
    const editing = proposalHeaderState(initialProposalHeaderState, { type: "startTitleEdit" });
    expect(editing).toEqual({ editingTitle: true, dataOpen: false });
    expect(proposalHeaderState(editing, { type: "finishTitleEdit" })).toEqual(
      initialProposalHeaderState,
    );
  });
});
