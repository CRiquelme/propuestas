import Link from "next/link";
import { Button } from "@/components/ui/button";

export const TRIAL_BANNER_TEXT = "Modo prueba: nada de lo que hagas se guardará.";

export function TrialBanner() {
  return <div className="fixed inset-x-0 top-0 z-50 flex min-h-12 flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-amber-900 bg-amber-950 px-4 py-2 text-center text-sm font-medium text-amber-50 shadow-md">
    <span>{TRIAL_BANNER_TEXT}</span>
    <Button asChild size="sm" className="h-7 bg-amber-50 px-3 text-amber-950 hover:bg-amber-100">
      <Link href="/register">Crear cuenta</Link>
    </Button>
  </div>;
}
