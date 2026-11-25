"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type CreatedProposal = {
  id: number;
};

type ApiResponse<T> = {
  data: T;
};

export default function Home() {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createProposal(): Promise<void> {
    setIsCreating(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/proposals`, {
        method: "POST",
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("No se pudo crear la propuesta.");
      }

      const result = (await response.json()) as ApiResponse<CreatedProposal>;
      router.push(`/proposals/${String(result.data.id)}`);
    } catch {
      setError("No se pudo crear la propuesta. Inténtalo nuevamente.");
      setIsCreating(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p>
        <h1 className="text-3xl font-semibold tracking-tight">Propuestas</h1>
      </header>
      <section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-8 text-card-foreground shadow-sm">
        <h2 className="text-xl font-semibold">Crea una propuesta</h2>
        <p className="max-w-prose text-sm text-muted-foreground">
          Agrega un trabajo y estima las horas para calcular su costo.
        </p>
        <Button disabled={isCreating} onClick={() => void createProposal()}>
          {isCreating ? "Creando…" : "Nueva propuesta"}
        </Button>
        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </section>
    </main>
  );
}
