import bcrypt from "bcrypt";
import { HttpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";
import { signToken } from "../lib/token.js";
import type { LoginInput, RegisterInput } from "../validation/auth.schema.js";

export type PublicUser = { id: string; name: string; email: string };
export type AuthResult = { token: string; user: PublicUser };

const ROUNDS = 10;

function toPublicUser(user: { id: string; name: string; email: string }): PublicUser {
  return { id: user.id, name: user.name, email: user.email };
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new HttpError("An account with this email already exists.", 409);
  }

  const passwordHash = await bcrypt.hash(input.password, ROUNDS);
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash },
  });

  return { token: signToken(user.id), user: toPublicUser(user) };
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;

  if (!user || !passwordMatches) {
    throw new HttpError("Email or password is incorrect.", 401);
  }

  return { token: signToken(user.id), user: toPublicUser(user) };
}

export async function getPublicUser(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new HttpError("Account not found.", 404);
  }
  return toPublicUser(user);
}
