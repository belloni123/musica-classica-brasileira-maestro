import { z } from "zod";

export const passwordRule = z
  .string()
  .min(10)
  .max(128)
  .regex(/[a-z]/)
  .regex(/[A-Z]/)
  .regex(/[0-9]/);

export const signUpSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    password: passwordRule,
    confirmation: z.string(),
  })
  .refine((value) => value.password === value.confirmation, { path: ["confirmation"] });

export function parseSignUpFormData(formData: FormData) {
  return signUpSchema.safeParse({
    fullName: String(formData.get("full_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmation: String(formData.get("confirmation") ?? ""),
  });
}

// Durante o período de testes, quem se cadastra recebe acesso completo ao catálogo.
export const SELF_SIGN_UP_ROLE = "subscriber_individual" as const;
