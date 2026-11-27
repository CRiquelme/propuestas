"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login, register } from "@/features/auth/api";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";

export function useAuthForm(mode: "login" | "register") {
  const router = useRouter();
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
  return {
    error:
      failure instanceof Error
        ? failure.message
        : failure === null || failure === undefined
          ? ""
          : "No se pudo completar la solicitud.",
    pending: mutation.isPending,
    submit: (data: FormData): void => {
      mutation.mutate(data);
    },
  };
}
