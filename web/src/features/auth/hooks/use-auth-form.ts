"use client";
import type { AuthMode } from "@/types";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { SyntheticEvent } from "react";
import { login, register } from "@/features/auth/api";
import { loginFormSchema, registerFormSchema } from "@/features/auth/api/schemas/auth";
import { firstZodMessage } from "@/lib/api-request";
import { authCopy } from "@/features/auth/lib/copy/auth-copy";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

function field(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === "string" ? value : "";
}

export function useAuthForm(mode: AuthMode) {
  const router = useRouter();
  const { genericError } = authCopy;
  const { pendingLabel, submitLabel } = authCopy[mode];
  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (mode === "login") {
        const parsed = loginFormSchema.safeParse({
          email: field(data, "email"),
          password: field(data, "password"),
        });
        if (!parsed.success) throw new Error(firstZodMessage(parsed.error));
        return login(apiUrl, parsed.data.email, parsed.data.password);
      }
      const parsed = registerFormSchema.safeParse({
        name: field(data, "name"),
        email: field(data, "email"),
        password: field(data, "password"),
        password_confirmation: field(data, "password_confirmation"),
      });
      if (!parsed.success) throw new Error(firstZodMessage(parsed.error));
      return register(
        apiUrl,
        parsed.data.name,
        parsed.data.email,
        parsed.data.password,
        parsed.data.password_confirmation,
      );
    },
    onSuccess: () => {
      router.push("/proposals");
      router.refresh();
    },
  });
  const failure: unknown = mutation.error;
  const submit = (data: FormData): void => {
    mutation.mutate(data);
  };
  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    submit(new FormData(event.currentTarget));
  };
  return {
    error:
      failure instanceof Error
        ? failure.message
        : failure === null || failure === undefined
          ? ""
          : genericError,
    pending: mutation.isPending,
    submitLabel: mutation.isPending ? pendingLabel : submitLabel,
    submit,
    handleSubmit,
  };
}
