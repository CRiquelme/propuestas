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
  showRegisterFields: boolean;
};

type AuthFormCopy = Record<AuthMode, AuthCopy> & {
  fields: {
    name: string;
    password: string;
    passwordConfirmation: string;
  };
  formDescription: string;
  tryWithoutAccount: string;
  genericError: string;
};

export const authCopy: AuthFormCopy = {
  fields: {
    name: "Nombre",
    password: "Contraseña",
    passwordConfirmation: "Confirmar contraseña",
  },
  formDescription: "Ingresa tus datos para continuar.",
  tryWithoutAccount: "Probar sin cuenta",
  genericError: "No se pudo completar la solicitud.",
  login: {
    title: "Iniciar sesión",
    submitLabel: "Entrar",
    pendingLabel: "Enviando…",
    passwordAutoComplete: "current-password",
    alternativePrompt: "¿No tienes cuenta?",
    alternativeLabel: "Regístrate",
    alternativeHref: "/register",
    showRegisterFields: false,
  },
  register: {
    title: commonCopy.createAccount,
    submitLabel: commonCopy.createAccount,
    pendingLabel: "Enviando…",
    passwordAutoComplete: "new-password",
    alternativePrompt: "¿Ya tienes cuenta?",
    alternativeLabel: "Inicia sesión",
    alternativeHref: "/login",
    showRegisterFields: true,
  },
};
