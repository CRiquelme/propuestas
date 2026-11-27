"use client";

import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/features/auth/api";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => getCurrentUser(apiUrl),
    retry: false,
    staleTime: 60_000,
  });
}
