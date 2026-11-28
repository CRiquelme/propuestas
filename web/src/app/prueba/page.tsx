import { Suspense } from "react";
import { ProposalsWorkspace } from "@/features/proposals/components/workspace/proposals-workspace";
import { SessionSkeleton } from "@/features/proposals/components/workspace/workspace-skeleton";
import { TrialBanner } from "@/features/proposals/components/trial/trial-banner";

export default function TrialPage() {
  return (
    <>
      <TrialBanner />
      <div className="pt-16 md:pt-14">
        <Suspense fallback={<SessionSkeleton />}>
          <ProposalsWorkspace apiBaseUrl="" trial />
        </Suspense>
      </div>
    </>
  );
}
