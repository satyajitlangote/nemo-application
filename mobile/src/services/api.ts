import { Platform } from "react-native";
import { readToken } from "./token";

// On the Android emulator the host machine is 10.0.2.2, not 127.0.0.1.
// Set EXPO_PUBLIC_API_URL in .env to point somewhere else.
const DEFAULT_BASE_URL = Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://127.0.0.1:4000";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_BASE_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** The message a screen should show for anything that was thrown. */
export function readErrorMessage(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  return "Something went wrong. Try again.";
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = await readToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  const payload = (await response.json().catch(() => null)) as { error?: string } | null;

  if (!response.ok) {
    throw new ApiError(payload?.error ?? "Could not reach Nemo. Check your connection.", response.status);
  }

  return payload as T;
}
