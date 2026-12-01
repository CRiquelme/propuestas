import { Suspense } from "react";
import { ProposalsWorkspace } from "@/features/proposals/components/workspace/proposals-workspace";
import { SessionSkeleton } from "@/features/proposals/components/session/session-skeleton";
import { TrialBanner } from "@/features/proposals/components/trial/trial-banner";

export default function TrialPage() {
  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <TrialBanner />
      <div className="min-h-0 flex-1 overflow-hidden">
        <Suspense fallback={<SessionSkeleton />}>
          <ProposalsWorkspace apiBaseUrl="" trial />
        </Suspense>
      </div>
    </div>
  );
}
