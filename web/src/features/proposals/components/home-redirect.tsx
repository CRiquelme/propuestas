"use client";

import { useQuery } from "@tanstack/react-query";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/features/proposals/api";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export function HomeRedirect() {
  const auth = useQuery({ queryKey: ["auth", "me"], queryFn: () => getCurrentUser(apiUrl), retry: false, staleTime: 60_000 });
  if (auth.isError) redirect("/login");
  if (auth.isSuccess) redirect("/proposals");
  return <main className="p-8">Cargando sesión...</main>;
}
