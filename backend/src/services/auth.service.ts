import bcrypt from "bcrypt";
import { HttpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";
import { signToken } from "../lib/token.js";
import type {
  ChangePasswordInput,
  DeleteAccountInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../validation/auth.schema.js";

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

/** Renames the account; the email stays the login identity. */
export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new HttpError("Account not found.", 404);
  }
  const updated = await prisma.user.update({ where: { id: userId }, data: { name: input.name } });
  return toPublicUser(updated);
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new HttpError("Account not found.", 404);
  }
  const matches = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!matches) {
    throw new HttpError("Your current password is incorrect.", 400);
  }
  const passwordHash = await bcrypt.hash(input.newPassword, ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}

/**
 * Verifies the password one last time, then removes the account. Every
 * money row, conversation and statement hangs off the user with a
 * cascade, so this one delete wipes all of it.
 */
export async function deleteAccount(userId: string, input: DeleteAccountInput): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new HttpError("Account not found.", 404);
  }
  const matches = await bcrypt.compare(input.password, user.passwordHash);
  if (!matches) {
    throw new HttpError("That password is incorrect.", 400);
  }
  await prisma.user.delete({ where: { id: userId } });
}
