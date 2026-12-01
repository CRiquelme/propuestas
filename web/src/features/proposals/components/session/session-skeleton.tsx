"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function SessionSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="flex min-h-svh flex-col gap-4 p-8"
    >
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-4 w-72" />
    </main>
  );
}
