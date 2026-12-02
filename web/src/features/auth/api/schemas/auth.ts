import { z } from "zod";
import { messages } from "@/i18n/es";

const v = messages.validation;

export const AUTH_NAME_MAX = 255;
export const AUTH_EMAIL_MAX = 255;
export const AUTH_PASSWORD_MIN = 8;

const requiredEmail = z
  .string()
  .trim()
  .min(1, v.emailRequired)
  .max(AUTH_EMAIL_MAX, v.emailMax)
  .transform((value) => value.toLowerCase())
  .pipe(z.email(v.emailInvalid));

export const loginFormSchema = z.object({
  email: requiredEmail,
  password: z.string().min(1, v.passwordRequired),
});

export const registerFieldsSchema = z.object({
  name: z.string().trim().min(1, v.nameRequired).max(AUTH_NAME_MAX, v.nameMax),
  email: requiredEmail,
  password: z.string().min(AUTH_PASSWORD_MIN, v.passwordMin),
  password_confirmation: z.string().min(1, v.passwordRequired),
});

export const registerFormSchema = registerFieldsSchema.refine(
  (value) => value.password === value.password_confirmation,
  {
    error: v.passwordConfirmation,
    path: ["password_confirmation"],
  },
);

export const authUserSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.email(),
});
