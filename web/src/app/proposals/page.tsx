import { Suspense } from "react";
import { connection } from "next/server";
import { WorkspaceSkeleton } from "@/features/proposals/components/workspace/workspace-skeleton";
import { ProposalsWorkspace } from "@/features/proposals/components/workspace/proposals-workspace";

export default function ProposalsPage() {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <ProposalsContent />
    </Suspense>
  );
}

async function ProposalsContent() {
  await connection();
  return <ProposalsWorkspace apiBaseUrl={process.env.NEXT_PUBLIC_API_URL ?? ""} />;
}
