import { createContext, useContext } from "react";
import { Profile, PublicUser } from "../services/auth";

export type AuthStatus = "checking" | "signedOut" | "signedIn";

export type ProfileInput = {
  name: string;
  monthlyIncome: number;
  monthlyExpense: number;
  incomeFrequency: Profile["incomeFrequency"];
};

export type AuthValue = {
  user: PublicUser | null;
  status: AuthStatus;
  introSeen: boolean;
  needsProfileSetup: boolean;
  /** Set when a stored token was rejected, so Login can explain the bounce. */
  sessionNotice: string | null;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  completeIntro: () => Promise<void>;
  completeProfile: (profile: Profile) => void;
  saveSetup: (input: ProfileInput) => Promise<void>;
  dismissNotice: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return value;
}
