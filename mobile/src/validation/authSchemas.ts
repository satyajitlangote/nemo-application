import { z } from "zod";

const emailField = z.string().trim().min(1, "Enter your email").email("Enter a valid email");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: emailField,
  password: z.string().min(8, "Use at least 8 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
