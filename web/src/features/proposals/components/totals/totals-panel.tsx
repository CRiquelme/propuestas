"use client";

import { Text } from "@/components/text";
import { totalsCopy } from "@/features/proposals/lib/copy/totals";
import {
  buildProposalTotalsView,
  changeProposalAmountBasis,
  changeProposalDocumentType,
  changeProposalTaxYear,
} from "@/features/proposals/lib/totals/totals-view";
import type { ProposalTotalsPanelProps } from "@/features/proposals/types";
import { ProposalTotalsControls } from "./totals-panel-controls";
import { TotalsSummary } from "./totals-summary";

export function ProposalTotalsPanel({ proposal, rates, onChange }: ProposalTotalsPanelProps) {
  const { rows } = buildProposalTotalsView(proposal, rates);
  return (
    <section aria-labelledby="proposal-totals-heading" className="grid gap-4 border-t pt-5">
      <Text as="h2" variant="section" id="proposal-totals-heading">
        {totalsCopy.heading}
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
