import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  PublicUser,
  fetchCurrentUser,
  loginUser,
  registerUser,
  signOut as clearSession,
} from "../services/auth";

type AuthStatus = "checking" | "signedOut" | "signedIn";

type AuthValue = {
  user: PublicUser | null;
  status: AuthStatus;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("checking");

  // On launch we ask the API who we are; a bad or missing token simply means
  // "signed out", which is not an error worth showing.
  useEffect(() => {
    let cancelled = false;

    fetchCurrentUser()
      .then((found) => {
        if (!cancelled) {
          setUser(found);
          setStatus("signedIn");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("signedOut");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (input: { email: string; password: string }) => {
    const found = await loginUser(input);
    setUser(found);
    setStatus("signedIn");
  }, []);

  const signUp = useCallback(async (input: { name: string; email: string; password: string }) => {
    const found = await registerUser(input);
    setUser(found);
    setStatus("signedIn");
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    setUser(null);
    setStatus("signedOut");
  }, []);

  const value = useMemo(
    () => ({ user, status, signIn, signUp, signOut }),
    [user, status, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return value;
}
