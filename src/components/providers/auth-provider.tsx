"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { apiFetch } from "@/lib/api";
import { authClient, clearAuthTokens, getJwt, syncJwt } from "@/lib/auth-client";
import type { User } from "@/lib/types";

interface SignInInput {
  email: string;
  password: string;
}

interface SignUpInput extends SignInInput {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  avatar?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFrom(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Authentication failed";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getJwt()) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await apiFetch<User>("/api/me");
      setUser(response.data);
    } catch {
      clearAuthTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback(
    async (input: SignInInput) => {
      const result = await authClient.signIn.email(input);
      if (result.error) {
        throw new Error(result.error.message ?? "Invalid email or password");
      }
      await syncJwt();
      setLoading(true);
      await refresh();
    },
    [refresh],
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const result = await authClient.signUp.email({
        ...input,
        image: input.avatar,
      });
      if (result.error) {
        throw new Error(result.error.message ?? "Registration failed");
      }
      await syncJwt();
      setLoading(true);
      await refresh();
    },
    [refresh],
  );

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, refresh, signIn, signUp, signOut, setUser }),
    [user, loading, refresh, signIn, signUp, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}

export { messageFrom };
