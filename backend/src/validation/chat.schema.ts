import { z } from "zod";
import { moneyRupees } from "./transaction.schema.js";

// What the composer sends: a message on its own, or a message carrying the
// "Can I afford this?" request whose maths the server does in paise.
export const affordSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Describe what you want to buy")
    .max(120, "Keep it under 120 characters"),
  amount: moneyRupees,
});

export const sendMessageSchema = z.object({
  conversationId: z.string().trim().min(1, "Unknown conversation").optional(),
  content: z.string().trim().min(1, "Type a message").max(2000, "Keep it under 2000 characters"),
  afford: affordSchema.optional(),
});

// Conversation ids arrive as route params and as an optional body field.
export const conversationIdSchema = z.string().trim().min(1, "Unknown conversation");

export type AffordInput = z.infer<typeof affordSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
