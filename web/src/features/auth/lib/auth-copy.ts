import { commonCopy } from "@/lib/copy";

export type AuthMode = "login" | "register";

export type AuthCopy = {
  title: string;
  submitLabel: string;
  pendingLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  alternativePrompt: string;
  alternativeLabel: string;
  alternativeHref: "/login" | "/register";
};

export const authCopy: Record<AuthMode, AuthCopy> = {
  login: {
    title: "Iniciar sesión",
    submitLabel: "Entrar",
    pendingLabel: "Enviando…",
    passwordAutoComplete: "current-password",
    alternativePrompt: "¿No tienes cuenta?",
    alternativeLabel: "Regístrate",
    alternativeHref: "/register",
  },
  register: {
    title: commonCopy.createAccount,
    submitLabel: commonCopy.createAccount,
    pendingLabel: "Enviando…",
    passwordAutoComplete: "new-password",
    alternativePrompt: "¿Ya tienes cuenta?",
    alternativeLabel: "Inicia sesión",
    alternativeHref: "/login",
  },
};
