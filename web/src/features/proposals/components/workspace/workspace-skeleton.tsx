"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function WorkspaceSkeleton() {
  return (
    <div role="status" aria-busy="true" className="min-h-screen md:flex">
      <div className="hidden w-72 shrink-0 border-r p-6 md:block">
        <Skeleton className="h-8 w-40" />
        <div className="mt-8 flex flex-col gap-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-8 px-6 py-12">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-48" />
        </div>
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 rounded-xl border p-6">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

export function SessionSkeleton() {
  return (
    <main role="status" aria-busy="true" className="flex min-h-screen flex-col gap-4 p-8">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-4 w-72" />
    </main>
  );
}
