"use client";

import { redirect } from "next/navigation";
import { useCurrentUser } from "@/features/proposals/hooks/use-current-user";

export function useHomeRedirect(): void {
  const { isError, isSuccess } = useCurrentUser();
  if (isError) redirect("/login");
  if (isSuccess) redirect("/proposals");
}
