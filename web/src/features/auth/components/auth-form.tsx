"use client";
import Link from "next/link";
import { FormField } from "@/components/form-field";
import { Text } from "@/components/text";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { preventBlurOnMouseDown } from "@/features/auth/hooks/auth-form-helpers";
import { useAuthForm } from "@/features/auth/hooks/use-auth-form";
import { messages } from "@/i18n/es";
import type { AuthMode } from "@/types";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const {
    error,
    nameError,
    emailError,
    passwordError,
    passwordConfirmationError,
    nameInvalid,
    emailInvalid,
    passwordInvalid,
    passwordConfirmationInvalid,
    nameDescribedBy,
    emailDescribedBy,
    passwordDescribedBy,
    passwordConfirmationDescribedBy,
    handleSubmit,
    handleFieldChange,
    handleFieldBlur,
    nameInputRef,
    emailInputRef,
    pending,
    submitLabel,
  } = useAuthForm(mode);
  const { fields, tryWithoutAccount, requiredFieldsHint } = messages.auth;
  const { name, password, passwordConfirmation } = fields;
  const {
    title,
    passwordAutoComplete,
    alternativePrompt,
    alternativeLabel,
    alternativeHref,
    showRegisterFields,
  } = messages.auth[mode];
  const { email } = messages.common;

  return (
    <main
      id="contenido-principal"
      tabIndex={-1}
      className="flex min-h-screen items-center justify-center bg-muted/20 px-4 py-10 md:px-6"
    >
      <div className="w-full max-w-md rounded-xl border bg-card p-6 shadow-none md:p-8">
        <header className="mb-6 flex flex-col gap-1">
          <Text variant="title" as="h1">
            {title}
          </Text>
          <Text variant="muted" as="p">
            {requiredFieldsHint}
          </Text>
        </header>
        <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
          {showRegisterFields && (
            <FormField id="name" label={name} error={nameError} required>
              <Input
                ref={nameInputRef}
                id="name"
                name="name"
                autoComplete="name"
                required
                maxLength={255}
                aria-invalid={nameInvalid}
                aria-describedby={nameDescribedBy}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
              />
            </FormField>
          )}
          <FormField id="email" label={email} error={emailError} required>
            <Input
              ref={emailInputRef}
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              required
              aria-invalid={emailInvalid}
              aria-describedby={emailDescribedBy}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
            />
          </FormField>
          <FormField id="password" label={password} error={passwordError} required>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={passwordAutoComplete}
              required
              aria-invalid={passwordInvalid}
              aria-describedby={passwordDescribedBy}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
            />
          </FormField>
          {showRegisterFields && (
            <FormField
              id="password_confirmation"
              label={passwordConfirmation}
              error={passwordConfirmationError}
              required
            >
              <Input
                id="password_confirmation"
                name="password_confirmation"
                type="password"
                autoComplete="new-password"
                required
                aria-invalid={passwordConfirmationInvalid}
                aria-describedby={passwordConfirmationDescribedBy}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
              />
            </FormField>
          )}
          {error && <Text variant="error">{error}</Text>}
          <Button type="submit" disabled={pending} onMouseDown={preventBlurOnMouseDown}>
            {submitLabel}
          </Button>
        </form>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4">
          <div className="min-w-0">
            <Text variant="muted" as="p">
              {alternativePrompt + " "}
              <Link
                className="font-medium text-foreground underline underline-offset-4"
                href={alternativeHref}
              >
                {alternativeLabel}
              </Link>
            </Text>
          </div>
          <div className="shrink-0">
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
      </div>
    </main>
  );
}
