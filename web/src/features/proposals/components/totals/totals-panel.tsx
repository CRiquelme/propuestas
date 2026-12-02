"use client";

import { Text } from "@/components/text";
import { messages } from "@/i18n/es";
import { WORKSPACE_TOTALS_SECTION_CLASS } from "@/features/proposals/lib/workspace/workspace-layout-classes";
import {
  buildProposalTotalsView,
  changeProposalAmountBasis,
  changeProposalDocumentType,
  changeProposalTaxYear,
} from "@/features/proposals/lib/totals/totals-view";
import type { ProposalTotalsPanelProps } from "@/types";
import { ProposalTotalsControls } from "./totals-panel-controls";
import { TotalsSummary } from "./totals-summary";

export function ProposalTotalsPanel({ proposal, rates, onChange }: ProposalTotalsPanelProps) {
  const { rows } = buildProposalTotalsView(proposal, rates);
  return (
    <section aria-labelledby="proposal-totals-heading" className={WORKSPACE_TOTALS_SECTION_CLASS}>
      <Text as="h2" variant="section" id="proposal-totals-heading">
        {messages.totals.heading}
      </Text>
      <ProposalTotalsControls
        proposal={proposal}
        rates={rates}
        onAmountBasisChange={(amountBasis) => {
          onChange(changeProposalAmountBasis(proposal, amountBasis));
        }}
        onDocumentTypeChange={(documentType) => {
          onChange(changeProposalDocumentType(proposal, documentType));
        }}
        onYearChange={(year) => {
          onChange(changeProposalTaxYear(proposal, rates, year));
        }}
      />
      <TotalsSummary rows={rows} />
    </section>
  );
}
