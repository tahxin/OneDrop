import { createAuthClient } from "better-auth/client";
import { jwtClient } from "better-auth/client/plugins";

const TOKEN_KEY = "onedrop_jwt";
const SESSION_KEY = "onedrop_session_token";

export function getJwt(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setJwt(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function getSessionToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SESSION_KEY);
}

export function setSessionToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, token);
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(SESSION_KEY);
}

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  plugins: [jwtClient()],
  fetchOptions: {
    credentials: "omit",
    onSuccess: (ctx) => {
      const sessionToken = ctx.response.headers.get("set-auth-token");
      if (sessionToken) setSessionToken(sessionToken);
      const token = ctx.response.headers.get("set-auth-jwt");
      if (token) setJwt(token);
    },
    auth: {
      type: "Bearer",
      token: () => getSessionToken() ?? "",
    },
  },
});

export async function syncJwt(): Promise<void> {
  const result = await authClient.token();
  const token = (result.data as { token?: string } | null | undefined)?.token;
  if (!token) {
    throw new Error("Could not establish your session. Please try again.");
  }
  setJwt(token);
}
