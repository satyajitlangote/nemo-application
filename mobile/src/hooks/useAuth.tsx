import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { SessionExpiredError } from "../services/api";
import {
  PublicUser,
  fetchCurrentUser,
  loginUser,
  registerUser,
  signOut as clearSession,
} from "../services/auth";
import { readIntroSeen, writeIntroSeen } from "../services/preferences";
import { cancelAllReminders } from "../services/notifications";
import { AuthContext, AuthStatus } from "./auth-context";

export { useAuth } from "./auth-context";
export type { AuthStatus, AuthValue } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [introSeen, setIntroSeen] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  // Launch: read the local flag first, then ask the API who we are. A bad or
  // missing token just means "signed out"; only an expired one is worth saying.
  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const seen = await readIntroSeen();
      if (cancelled) return;
      setIntroSeen(seen);

      try {
        const found = await fetchCurrentUser();
        if (cancelled) return;
        setUser(found);
        setStatus("signedIn");
      } catch (cause) {
        if (cancelled) return;
        if (cause instanceof SessionExpiredError) setSessionNotice(cause.message);
        setStatus("signedOut");
      }
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (input: { email: string; password: string }) => {
    const found = await loginUser(input);
    setUser(found);
    setSessionNotice(null);
    setStatus("signedIn");
  }, []);

  const signUp = useCallback(async (input: { name: string; email: string; password: string }) => {
    const found = await registerUser(input);
    setUser(found);
    setSessionNotice(null);
    setStatus("signedIn");
  }, []);

  const signOut = useCallback(async () => {
    // Reminders belong to the session; nobody should be nudged after leaving.
    await cancelAllReminders();
    await clearSession();
    setUser(null);
    setSessionNotice(null);
    setStatus("signedOut");
  }, []);

  const completeIntro = useCallback(async () => {
    await writeIntroSeen();
    setIntroSeen(true);
  }, []);

  const updateUserName = useCallback((name: string) => {
    setUser((current) => (current ? { ...current, name } : current));
  }, []);

  const dismissNotice = useCallback(() => setSessionNotice(null), []);

  const value = useMemo(
    () => ({
      user,
      status,
      introSeen,
      sessionNotice,
      signIn,
      signUp,
      signOut,
      completeIntro,
      updateUserName,
      dismissNotice,
    }),
    [
      user,
      status,
      introSeen,
      sessionNotice,
      signIn,
      signUp,
      signOut,
      completeIntro,
      updateUserName,
      dismissNotice,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
