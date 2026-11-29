"use client";

import Link from "next/link";
import { FormField } from "@/components/form-field";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthForm } from "@/features/auth/hooks/use-auth-form";
import { authCopy, type AuthMode } from "@/features/auth/lib/auth-copy";
import { commonCopy } from "@/lib/copy";

function NameField({ label }: { label: string }) {
  return (
    <FormField id="name" label={label}>
      <Input id="name" name="name" autoComplete="name" required maxLength={255} />
    </FormField>
  );
}

function PasswordConfirmationField({ label }: { label: string }) {
  return (
    <FormField id="password_confirmation" label={label}>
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
  const { error, handleSubmit, pending, submitLabel } = useAuthForm(mode);
  const { fields, tryWithoutAccount } = authCopy;
  const { name, password, passwordConfirmation } = fields;
  const {
    title,
    passwordAutoComplete,
    alternativePrompt,
    alternativeLabel,
    alternativeHref,
    showRegisterFields,
  } = authCopy[mode];
  const { email, tagline } = commonCopy;

  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="flex min-h-screen items-center justify-center bg-muted/20 px-4 py-10 md:px-6"
    >
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-none md:p-8">
        <header className="mb-6 flex flex-col gap-1">
          <Text variant="eyebrow">{tagline}</Text>
          <Text variant="title" as="h1">
            {title}
          </Text>
          <Text variant="muted">{authCopy.formDescription}</Text>
        </header>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          {showRegisterFields && <NameField label={name} />}
          <FormField id="email" label={email}>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </FormField>
          <FormField id="password" label={password}>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={passwordAutoComplete}
              minLength={8}
              required
            />
          </FormField>
          {showRegisterFields && <PasswordConfirmationField label={passwordConfirmation} />}
          {error && <Text variant="error">{error}</Text>}
          <Button type="submit" disabled={pending}>
            {submitLabel}
          </Button>
        </form>
        <div className="mt-6 flex flex-col gap-2 border-t pt-4">
          <Text variant="muted" as="p">
            {alternativePrompt + " "}
            <Link
              className="font-medium text-foreground underline underline-offset-4"
              href={alternativeHref}
            >
              {alternativeLabel}
            </Link>
          </Text>
          <Text variant="muted" as="p">
            <Link
              className="font-medium text-foreground underline underline-offset-4"
              href="/prueba"
            >
              {tryWithoutAccount}
            </Link>
          </Text>
        </div>
      </div>
    </main>
  );
}
