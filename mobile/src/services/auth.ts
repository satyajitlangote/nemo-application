import { apiRequest } from "./api";
import { clearToken, saveToken } from "./token";

export type PublicUser = { id: string; name: string; email: string };

type AuthResponse = { token: string; user: PublicUser };

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<PublicUser> {
  const result = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: input,
  });
  await saveToken(result.token);
  return result.user;
}

export async function loginUser(input: { email: string; password: string }): Promise<PublicUser> {
  const result = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: input,
  });
  await saveToken(result.token);
  return result.user;
}

export async function fetchCurrentUser(): Promise<PublicUser> {
  const result = await apiRequest<{ user: PublicUser }>("/api/auth/me");
  return result.user;
}

/** Renames the account; the email stays the login identity. */
export async function updateProfile(input: { name: string }): Promise<PublicUser> {
  const result = await apiRequest<{ user: PublicUser }>("/api/auth/me", {
    method: "PATCH",
    body: input,
  });
  return result.user;
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await apiRequest<{ changed: boolean }>("/api/auth/password", {
    method: "POST",
    body: input,
  });
}

/** Irreversible: the server wipes the account and everything hanging off it. */
export async function deleteAccount(input: { password: string }): Promise<void> {
  await apiRequest<{ deleted: boolean }>("/api/auth/account", {
    method: "DELETE",
    body: input,
  });
}

export async function signOut(): Promise<void> {
  await clearToken();
}
