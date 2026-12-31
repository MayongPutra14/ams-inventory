import { z } from "zod";

/** Login form contract: { email, password } per POST /auth/login. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format alamat email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
});

export const loginDefaultValues = { email: "", password: "", remember: false };
