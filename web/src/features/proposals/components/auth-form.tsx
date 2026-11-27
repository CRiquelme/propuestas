"use client";

import { useState, type SyntheticEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login, register } from "@/features/proposals/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    const field = (name: string): string => {
      const value = data.get(name);
      return typeof value === "string" ? value : "";
    };
    try {
      if (mode === "login") {
        await login(apiUrl, field("email"), field("password"));
      } else {
        await register(apiUrl, field("name"), field("email"), field("password"), field("password_confirmation"));
      }
      router.push("/proposals");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo completar la solicitud.");
    } finally {
      setPending(false);
    }
  }

  return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-12">
    <header className="space-y-2"><p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p><h1 className="text-3xl font-semibold">{mode === "login" ? "Iniciar sesión" : "Crear cuenta"}</h1></header>
    <form className="flex flex-col gap-4" onSubmit={(event) => { void submit(event); }}>
      {mode === "register" ? <div className="flex flex-col gap-2"><Label htmlFor="name">Nombre</Label><Input id="name" name="name" autoComplete="name" required maxLength={255} /></div> : null}
      <div className="flex flex-col gap-2"><Label htmlFor="email">Correo</Label><Input id="email" name="email" type="email" autoComplete="email" required /></div>
      <div className="flex flex-col gap-2"><Label htmlFor="password">Contraseña</Label><Input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required /></div>
      {mode === "register" ? <div className="flex flex-col gap-2"><Label htmlFor="password_confirmation">Confirmar contraseña</Label><Input id="password_confirmation" name="password_confirmation" type="password" autoComplete="new-password" minLength={8} required /></div> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Enviando…" : mode === "login" ? "Entrar" : "Crear cuenta"}</Button>
    </form>
    <div className="text-sm text-muted-foreground">
      {mode === "login" ? <>¿No tienes cuenta? <a className="underline" href="/register">Regístrate</a></> : <>¿Ya tienes cuenta? <a className="underline" href="/login">Inicia sesión</a></>}
      <span className="mx-2">·</span>
      <Link className="font-medium underline" href="/prueba">Probar sin cuenta</Link>
    </div>
  </main>;
}
