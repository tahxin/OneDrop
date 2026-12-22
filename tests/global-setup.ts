import type { FullConfig } from "@playwright/test";

/**
 * Warm the dev server before the suite starts. In development, Next.js compiles
 * each route on first request; a cold compile can exceed short URL-assertion
 * timeouts even though the app itself is fine. Production builds precompile all
 * routes, so this only affects local runs against `next dev`.
 */
export default async function globalSetup(_config: FullConfig): Promise<void> {
  const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
  const routes = [
    "/",
    "/register",
    "/login",
    "/dashboard",
    "/funds",
    "/search",
    "/donation-requests",
  ];

  const results = await Promise.allSettled(
    routes.map((route) =>
      fetch(`${baseURL}${route}`, { redirect: "manual" }).then(() => undefined),
    ),
  );

  for (const [index, result] of results.entries()) {
    if (result.status === "rejected") {
      console.warn(`E2E warmup: ${routes[index]} did not respond (${String(result.reason)})`);
    }
  }
}
