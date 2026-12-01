import type { AuthFormCopy } from "@/types";
import { commonCopy } from "@/shared/copy/copy";

export const authCopy: AuthFormCopy = {
  fields: {
    name: "Nombre",
    password: "Contraseña",
    passwordConfirmation: "Confirmar contraseña",
  },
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
