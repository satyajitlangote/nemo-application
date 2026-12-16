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

export async function signOut(): Promise<void> {
  await clearToken();
}
