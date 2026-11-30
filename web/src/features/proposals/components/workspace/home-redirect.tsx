"use client";

import { SessionSkeleton } from "@/features/proposals/components/session/session-skeleton";
import { useHomeRedirect } from "@/features/proposals/hooks/use-home-redirect";

export function HomeRedirect() {
  useHomeRedirect();
  return <SessionSkeleton />;
}
