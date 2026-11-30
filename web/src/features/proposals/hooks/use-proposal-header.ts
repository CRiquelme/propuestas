"use client";

import { useReducer } from "react";
import {
  initialProposalHeaderState,
  proposalHeaderState,
} from "@/features/proposals/lib/editor/proposal-header-state";

export function useProposalHeader() {
  const [state, dispatch] = useReducer(proposalHeaderState, initialProposalHeaderState);
  return {
    editingTitle: state.editingTitle,
    dataOpen: state.dataOpen,
    startTitleEdit: () => {
      dispatch({ type: "startTitleEdit" });
    },
    finishTitleEdit: () => {
      dispatch({ type: "finishTitleEdit" });
    },
    setDataOpen: (open: boolean) => {
      dispatch({ type: "setDataOpen", open });
    },
  };
}
