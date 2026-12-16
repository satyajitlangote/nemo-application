import { z } from "zod";

const emailField = z
  .string({ required_error: "Enter your email" })
  .trim()
  .min(1, "Enter your email")
  .email("Enter a valid email")
  .max(120);

export const registerSchema = z.object({
  name: z.string({ required_error: "Enter your name" }).trim().min(2, "Enter your name").max(60),
  email: emailField,
  password: z
    .string({ required_error: "Enter your password" })
    .min(8, "Use at least 8 characters")
    .max(72),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ required_error: "Enter your password" }).min(1, "Enter your password"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
