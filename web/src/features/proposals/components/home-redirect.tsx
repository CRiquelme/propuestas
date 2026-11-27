"use client";

import { redirect } from "next/navigation";
import { useCurrentUser } from "@/features/proposals/hooks/use-current-user";

export function HomeRedirect() {
  const auth = useCurrentUser();
  if (auth.isError) redirect("/login");
  if (auth.isSuccess) redirect("/proposals");
  return <main className="p-8">Cargando sesión...</main>;
}
