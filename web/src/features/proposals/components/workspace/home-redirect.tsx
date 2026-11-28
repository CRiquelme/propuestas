"use client";

import { SessionSkeleton } from "@/features/proposals/components/workspace/workspace-skeleton";
import { useHomeRedirect } from "@/features/proposals/hooks/use-home-redirect";

export function HomeRedirect() {
  useHomeRedirect();
  return <SessionSkeleton />;
}
