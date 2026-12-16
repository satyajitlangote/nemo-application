import { apiRequest } from "./api";
import { clearToken, saveToken } from "./token";

export type PublicUser = { id: string; name: string; email: string };

export type IncomeFrequency = "WEEKLY" | "FORTNIGHTLY" | "MONTHLY" | "YEARLY";

export type Profile = {
  name: string;
  currency: string;
  monthlyIncomePaise: number;
  monthlyExpensePaise: number;
  incomeFrequency: IncomeFrequency;
};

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

/** Null means profile setup has not been finished yet. */
export async function fetchProfile(): Promise<Profile | null> {
  const result = await apiRequest<{ profile: Profile | null }>("/api/profile");
  return result.profile;
}

export async function saveProfile(input: {
  name: string;
  monthlyIncome: number;
  monthlyExpense: number;
  incomeFrequency: IncomeFrequency;
}): Promise<Profile> {
  const result = await apiRequest<{ profile: Profile }>("/api/profile", {
    method: "PUT",
    body: input,
  });
  return result.profile;
}

export async function signOut(): Promise<void> {
  await clearToken();
}
