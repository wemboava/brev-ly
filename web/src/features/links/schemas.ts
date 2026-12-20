import { z } from "zod";

export const linkFormSchema = z.object({
  originalUrl: z
    .string()
    .url("Informe uma URL válida (ex.: https://exemplo.com)"),
  shortUrl: z
    .string()
    .min(3, "O código deve ter pelo menos 3 caracteres")
    .max(50, "O código deve ter no máximo 50 caracteres")
    .regex(/^[a-zA-Z0-9_-]+$/, "Use apenas letras, números, _ e -"),
});

export type LinkFormData = z.infer<typeof linkFormSchema>;

const SLUG_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";

export function generateRandomSlug(length = 6) {
  let slug = "";
  for (let i = 0; i < length; i += 1) {
    slug += SLUG_CHARS[Math.floor(Math.random() * SLUG_CHARS.length)];
  }
  return slug;
}
