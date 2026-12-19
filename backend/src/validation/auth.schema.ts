import { z } from "zod";

const emailField = z
  .string({ required_error: "Enter your email" })
  .trim()
  .min(1, "Enter your email")
  .email("Enter a valid email")
  .max(120);

const newPasswordField = z
  .string({ required_error: "Enter a password" })
  .min(8, "Use at least 8 characters")
  .max(72);

export const registerSchema = z.object({
  name: z.string({ required_error: "Enter your name" }).trim().min(2, "Enter your name").max(60),
  email: emailField,
  password: newPasswordField,
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ required_error: "Enter your password" }).min(1, "Enter your password"),
});

// Email stays the login identity and is not editable here; only the name is.
export const updateProfileSchema = z.object({
  name: z.string({ required_error: "Enter your name" }).trim().min(2, "Enter your name").max(60),
});

// A wrong current password answers 400, never 401: the session itself is
// still valid and the client would otherwise treat it as an expiry.
export const changePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: "Enter your current password" })
    .min(1, "Enter your current password"),
  newPassword: newPasswordField,
});

export const deleteAccountSchema = z.object({
  password: z.string({ required_error: "Enter your password" }).min(1, "Enter your password"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
