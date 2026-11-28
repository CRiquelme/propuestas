import { Suspense } from "react";
import { connection } from "next/server";
import { ProposalsWorkspace } from "@/features/proposals/components/workspace/proposals-workspace";

export default function ProposalsPage() {
  return (
    <Suspense fallback={<main className="p-8">Cargando propuestas...</main>}>
      <ProposalsContent />
    </Suspense>
  );
}

async function ProposalsContent() {
  await connection();
  return <ProposalsWorkspace apiBaseUrl={process.env.NEXT_PUBLIC_API_URL ?? ""} />;
}
