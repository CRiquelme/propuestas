"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { SyntheticEvent } from "react";
import { login, register } from "@/features/auth/api";
import { authCopy, type AuthMode } from "@/features/auth/lib/auth-copy";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export function useAuthForm(mode: AuthMode) {
  const router = useRouter();
  const { genericError } = authCopy;
  const { pendingLabel, submitLabel } = authCopy[mode];
  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const field = (name: string): string => {
        const value = data.get(name);
        return typeof value === "string" ? value : "";
      };
      return mode === "login"
        ? login(apiUrl, field("email"), field("password"))
        : register(
            apiUrl,
            field("name"),
            field("email"),
            field("password"),
            field("password_confirmation"),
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
