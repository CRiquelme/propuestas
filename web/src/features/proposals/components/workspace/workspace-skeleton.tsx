"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";

export function WorkspaceSkeleton() {
  return (
    <SidebarProvider className="h-svh min-h-svh overflow-hidden [--sidebar-width:18rem]">
      <div
        role="status"
        aria-busy="true"
        className="hidden h-svh w-(--sidebar-width) shrink-0 flex-col border-r bg-sidebar p-4 md:flex"
      >
        <Skeleton className="h-8 w-40" />
        <div className="mt-6 flex flex-col gap-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
      <SidebarInset className="min-h-0 overflow-hidden bg-background">
        <ScrollArea className="min-h-0 flex-1">
          <div
            role="status"
            aria-busy="true"
            className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-8 md:py-11"
          >
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-9 w-48" />
            </div>
            <div className="flex w-full flex-col gap-4 rounded-xl border p-6">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  );
}

export function SessionSkeleton() {
  return (
    <main role="status" aria-busy="true" className="flex min-h-svh flex-col gap-4 p-8">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-4 w-72" />
    </main>
  );
}
