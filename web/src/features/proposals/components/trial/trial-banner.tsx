import Link from "next/link";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { trialCopy } from "@/features/proposals/lib/copy/trial";
import { commonCopy } from "@/shared/copy/copy";

export function TrialBanner() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 flex min-h-12 flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-warning px-4 py-2 text-center text-warning-foreground shadow-md">
      <Text as="span" variant="strong">
        {trialCopy.banner}
      </Text>
      <Button asChild variant="secondary" size="sm">
        <Link href="/register">{commonCopy.createAccount}</Link>
      </Button>
    </div>
  );
}
