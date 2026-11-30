export type ProposalHeaderState = {
  editingTitle: boolean;
  dataOpen: boolean;
};

export type ProposalHeaderAction =
  { type: "startTitleEdit" } | { type: "finishTitleEdit" } | { type: "setDataOpen"; open: boolean };

export const initialProposalHeaderState: ProposalHeaderState = {
  editingTitle: false,
  dataOpen: false,
};

export function proposalHeaderState(
  state: ProposalHeaderState,
  action: ProposalHeaderAction,
): ProposalHeaderState {
  switch (action.type) {
    case "startTitleEdit":
      return { ...state, editingTitle: true };
    case "finishTitleEdit":
      return { ...state, editingTitle: false };
    case "setDataOpen":
      return { ...state, dataOpen: action.open };
  }
}
