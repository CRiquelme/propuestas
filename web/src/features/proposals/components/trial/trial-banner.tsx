import Link from "next/link";
import { Button } from "@/components/ui/button";
import { trialCopy } from "@/features/proposals/lib/copy/trial";
import { commonCopy } from "@/lib/copy";

export function TrialBanner() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 flex min-h-12 flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-amber-900 bg-amber-950 px-4 py-2 text-center text-sm font-medium text-amber-50 shadow-md">
      <span>{trialCopy.banner}</span>
      <Button asChild variant="secondary" size="sm">
        <Link href="/register">{commonCopy.createAccount}</Link>
      </Button>
    </div>
  );
}
