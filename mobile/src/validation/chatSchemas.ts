import { z } from "zod";

// The composer's text: trimmed and capped here so a blank or oversized
// question never reaches the server. Money stays a string in the form -
// the server owns every conversion and every calculation.

export const chatMessageSchema = z.object({
  content: z.string().trim().min(1, "Type a message").max(2000, "Keep it under 2000 characters"),
});

export type ChatMessageForm = z.infer<typeof chatMessageSchema>;

export const affordFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Describe what you want to buy")
    .max(120, "Keep it under 120 characters"),
  amount: z
    .string()
    .trim()
    .min(1, "Enter an amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 2500 or 2500.50"),
});

export type AffordFormValues = z.infer<typeof affordFormSchema>;
