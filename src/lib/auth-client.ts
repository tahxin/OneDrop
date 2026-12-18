import { createAuthClient } from "better-auth/client";
import { jwtClient } from "better-auth/client/plugins";

const TOKEN_KEY = "lifelink_jwt";

export function getJwt(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setJwt(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearJwt(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000",
  plugins: [jwtClient()],
  fetchOptions: {
    onSuccess: (ctx) => {
      const token = ctx.response.headers.get("set-auth-jwt");
      if (token) setJwt(token);
    },
    auth: {
      type: "Bearer",
      token: () => getJwt() ?? "",
    },
  },
});

export async function syncJwt(): Promise<void> {
  const result = await authClient.token();
  const token = (result.data as { token?: string } | null | undefined)?.token;
  if (token) setJwt(token);
}
