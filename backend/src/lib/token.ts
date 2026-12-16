import jwt from "jsonwebtoken";
import { env } from "../config.js";

type TokenPayload = { sub: string };

export function signToken(userId: string): string {
  const payload: TokenPayload = { sub: userId };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d" });
}

/** Returns the user id, or null when the token is missing, expired or forged. */
export function readTokenUserId(token: string): string | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    return decoded.sub;
  } catch {
    return null;
  }
}
