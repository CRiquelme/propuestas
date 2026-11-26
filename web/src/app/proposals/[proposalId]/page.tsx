import { ProposalPageLoader } from "@/features/proposals/components/proposal-page-loader";
import { connection } from "next/server";

type ProposalPageProps = { params: Promise<{ proposalId: string }> };

export const instant = false;

export default async function ProposalPage({ params }: ProposalPageProps) {
  await connection();
  const { proposalId } = await params;
  return <ProposalPageLoader proposalId={proposalId} />;
}
