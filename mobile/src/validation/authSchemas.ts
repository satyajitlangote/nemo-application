import { z } from "zod";

const emailField = z.string().trim().min(1, "Enter your email").email("Enter a valid email");

// Money fields stay as strings while typing; the API is sent a number and the
// backend's money service is what turns rupees into paise.
const rupeesField = z
  .string()
  .trim()
  .min(1, "Enter an amount")
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 45000 or 45000.50");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: emailField,
  password: z.string().min(8, "Use at least 8 characters"),
});

export const profileSetupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  monthlyIncome: rupeesField,
  monthlyExpense: rupeesField,
  incomeFrequency: z.enum(["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"]),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ProfileSetupFormValues = z.infer<typeof profileSetupSchema>;
