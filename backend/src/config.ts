import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

// Fails at startup with a clear message instead of a confusing crash later.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is missing"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  PORT: z.coerce.number().default(4000),
  GEMINI_API_KEY: z.string().default(""),
  // 3.8/3.7 flash answer 503 "high demand" or hang on the free tier; the
  // 3.1 flash-lite build responds reliably, so it is the default.
  GEMINI_MODEL: z.string().default("gemini-3.1-flash-lite"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
