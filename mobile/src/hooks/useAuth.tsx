import { ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { SessionExpiredError } from "../services/api";
import {
  Profile,
  PublicUser,
  fetchCurrentUser,
  fetchProfile,
  loginUser,
  registerUser,
  saveProfile,
  signOut as clearSession,
} from "../services/auth";
import { readIntroSeen, writeIntroSeen } from "../services/preferences";
import { AuthContext, AuthStatus, ProfileInput } from "./auth-context";

export { useAuth } from "./auth-context";
export type { AuthStatus, AuthValue, ProfileInput } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [introSeen, setIntroSeen] = useState(false);
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);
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
        const profile = await fetchProfile().catch(() => undefined);
        if (cancelled) return;
        setUser(found);
        setNeedsProfileSetup(profile === null);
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
    const profile = await fetchProfile().catch(() => undefined);
    if (profile === null) {
      setNeedsProfileSetup(true);
    }
    setUser(found);
    setSessionNotice(null);
    setStatus("signedIn");
  }, []);

  const signUp = useCallback(async (input: { name: string; email: string; password: string }) => {
    const found = await registerUser(input);
    // A brand new account never has a profile, so skip the extra round trip.
    setUser(found);
    setNeedsProfileSetup(true);
    setSessionNotice(null);
    setStatus("signedIn");
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setUser(null);
    setNeedsProfileSetup(false);
    setSessionNotice(null);
    setStatus("signedOut");
  }, []);

  const completeIntro = useCallback(async () => {
    await writeIntroSeen();
    setIntroSeen(true);
  }, []);

  const completeProfile = useCallback((profile: Profile) => {
    setUser((current) => (current ? { ...current, name: profile.name } : current));
    setNeedsProfileSetup(false);
  }, []);

  const saveSetup = useCallback(
    async (input: ProfileInput) => {
      const profile = await saveProfile(input);
      completeProfile(profile);
    },
    [completeProfile],
  );

  const dismissNotice = useCallback(() => setSessionNotice(null), []);

  const value = useMemo(
    () => ({
      user,
      status,
      introSeen,
      needsProfileSetup,
      sessionNotice,
      signIn,
      signUp,
      signOut,
      completeIntro,
      completeProfile,
      saveSetup,
      dismissNotice,
    }),
    [
      user,
      status,
      introSeen,
      needsProfileSetup,
      sessionNotice,
      signIn,
      signUp,
      signOut,
      completeIntro,
      completeProfile,
      saveSetup,
      dismissNotice,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
