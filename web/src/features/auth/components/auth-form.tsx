"use client";

import Link from "next/link";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthForm } from "@/features/auth/hooks/use-auth-form";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { error, pending, submit } = useAuthForm(mode);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-12">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Cotizador por horas</p>
        <h1 className="text-3xl font-semibold">
          {mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>
      </header>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit(new FormData(event.currentTarget));
        }}
      >
        {mode === "register" ? (
          <FormField id="name" label="Nombre">
            <Input id="name" name="name" autoComplete="name" required maxLength={255} />
          </FormField>
        ) : null}
        <FormField id="email" label="Correo">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </FormField>
        <FormField id="password" label="Contraseña">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={8}
            required
          />
        </FormField>
        {mode === "register" ? (
          <FormField id="password_confirmation" label="Confirmar contraseña">
            <Input
              id="password_confirmation"
              name="password_confirmation"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </FormField>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Enviando…" : mode === "login" ? "Entrar" : "Crear cuenta"}
        </Button>
      </form>
      <div className="text-sm text-muted-foreground">
        {mode === "login" ? (
          <>
            ¿No tienes cuenta?{" "}
            <Link className="underline" href="/register">
              Regístrate
            </Link>
          </>
        ) : (
          <>
            ¿Ya tienes cuenta?{" "}
            <Link className="underline" href="/login">
              Inicia sesión
            </Link>
          </>
        )}
        <span className="mx-2">·</span>
        <Link className="font-medium underline" href="/prueba">
          Probar sin cuenta
        </Link>
      </div>
    </main>
  );
}
