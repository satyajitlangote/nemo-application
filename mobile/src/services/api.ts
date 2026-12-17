import { Platform } from "react-native";
import { clearToken, readToken } from "./token";

// On the Android emulator the host machine is 10.0.2.2, not 127.0.0.1.
// Set EXPO_PUBLIC_API_URL in .env to point somewhere else.
const DEFAULT_BASE_URL =
  Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://127.0.0.1:4000";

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

/** Thrown when the stored token is no longer accepted by the API. */
export class SessionExpiredError extends ApiError {
  constructor() {
    super("Your session expired. Please sign in again.", 401);
    this.name = "SessionExpiredError";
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
  /** Multipart upload (a PDF statement); takes over the body entirely. */
  formData?: FormData;
};

// Signing in and signing up are allowed to answer 401; that is a wrong
// password, not a dead session.
function isAuthAttempt(path: string): boolean {
  return path.startsWith("/api/auth/login") || path.startsWith("/api/auth/register");
}

async function callApi(
  path: string,
  options: RequestOptions,
  token: string | null,
): Promise<Response> {
  const isUpload = options.formData !== undefined;
  try {
    return await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        // A multipart body must bring its own boundary, so no JSON content type.
        ...(isUpload ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body:
        options.formData ?? (options.body === undefined ? undefined : JSON.stringify(options.body)),
    });
  } catch {
    // fetch only rejects for transport problems, never for an HTTP status.
    throw new ApiError("Can't reach Nemo. Check your connection.", 0);
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = await readToken();
  const response = await callApi(path, options, token);

  // A rejected token means the session is over: drop it so the next launch
  // does not retry with the same dead credentials.
  if (response.status === 401 && token && !isAuthAttempt(path)) {
    await clearToken();
    throw new SessionExpiredError();
  }

  const payload = (await response.json().catch(() => null)) as { error?: string } | null;

  if (!response.ok) {
    throw new ApiError(
      payload?.error ?? "Could not reach Nemo. Check your connection.",
      response.status,
    );
  }

  return payload as T;
}
