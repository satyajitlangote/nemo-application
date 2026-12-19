import { z } from "zod";

// Profile, password and financial forms. Money stays a string while typing;
// blank is allowed everywhere and means unknown - the server keeps null,
// never zero.

const money = z.string().refine((value) => value === "" || /^\d{1,9}(\.\d{1,2})?$/.test(value), {
  message: "Enter a number like 50000",
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Name is too long"),
  income: money,
  expense: money,
  frequency: z.enum(["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"], {
    message: "Pick how often you are paid",
  }),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Use at least 8 characters").max(72, "Password is too long"),
    confirm: z.string().min(1, "Re-enter the new password"),
  })
  .refine((values) => values.newPassword === values.confirm, {
    message: "Passwords don't match",
    path: ["confirm"],
  });

export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>;
