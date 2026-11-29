import { z } from "zod";

export const authUserSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  email: z.email(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

export const loginFormSchema = z.object({
  email: z.email("Escribe un correo válido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const registerFormSchema = loginFormSchema
  .extend({
    name: z
      .string()
      .trim()
      .min(1, "Escribe tu nombre.")
      .max(255, "El nombre admite hasta 255 caracteres."),
    password_confirmation: z.string(),
  })
  .refine((value) => value.password === value.password_confirmation, {
    error: "Las contraseñas no coinciden.",
    path: ["password_confirmation"],
  });

export type LoginForm = z.infer<typeof loginFormSchema>;
export type RegisterForm = z.infer<typeof registerFormSchema>;
