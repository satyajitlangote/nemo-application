import { z } from "zod";
import { currentUtcMonth } from "../lib/month.js";

// "YYYY-MM". Optional in query strings so curl gets the current month, but
// the app always sends the month the user is looking at.
export const monthParamSchema = z.preprocess(
  (value) => (value === "" || value === undefined ? currentUtcMonth() : value),
  z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use a month like 2026-12"),
);
