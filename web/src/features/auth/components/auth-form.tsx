"use client";

import Link from "next/link";
import { FormField } from "@/components/form-field";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthForm } from "@/features/auth/hooks/use-auth-form";
import { authCopy, type AuthMode } from "@/features/auth/lib/auth-copy";

function NameField({ mode }: { mode: AuthMode }) {
  if (mode !== "register") return null;

  return (
    <FormField id="name" label="Nombre">
      <Input id="name" name="name" autoComplete="name" required maxLength={255} />
    </FormField>
  );
}

function PasswordConfirmationField({ mode }: { mode: AuthMode }) {
  if (mode !== "register") return null;

  return (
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
  );
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const { error, pending, submit } = useAuthForm(mode);
  const {
    title,
    submitLabel,
    pendingLabel,
    passwordAutoComplete,
    alternativePrompt,
    alternativeLabel,
    alternativeHref,
  } = authCopy[mode];

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-12">
      <header>
        <div className="space-y-2">
          <Text variant="eyebrow">Cotizador por horas</Text>
          <Text variant="title" as="h1">
            {title}
          </Text>
        </div>
      </header>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit(new FormData(event.currentTarget));
        }}
      >
        <NameField mode={mode} />
        <FormField id="email" label="Correo">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </FormField>
        <FormField id="password" label="Contraseña">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={passwordAutoComplete}
            minLength={8}
            required
          />
        </FormField>
        <PasswordConfirmationField mode={mode} />
        {error && <Text variant="error">{error}</Text>}
        <Button type="submit" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
      </form>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Text variant="muted" as="span">
          {alternativePrompt + " "}
          <Link className="underline" href={alternativeHref}>
            {alternativeLabel}
          </Link>
        </Text>
        <span>·</span>
        <Text variant="muted" as="span">
          <Link className="font-medium underline" href="/prueba">
            Probar sin cuenta
          </Link>
        </Text>
      </div>
    </main>
  );
}
