import { expect, test } from "@playwright/test";

import { API_URL } from "./helpers";

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByRole("link", { name: "Join as a donor" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Search donors" }).first()).toBeVisible();
});

test("search donors page loads and shows empty state before search", async ({ page }) => {
  const response = await page.goto("/search");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByRole("heading", { name: "Search blood donors" })).toBeVisible();
  await expect(page.getByText("Use the search form above to find donors. No donor data is shown before searching.")).toBeVisible();
});

test("public donation requests page loads", async ({ page }) => {
  const response = await page.goto("/donation-requests");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByRole("heading", { name: "Find donation requests" })).toBeVisible();
});

test("login page loads", async ({ page }) => {
  const response = await page.goto("/login");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByText("Welcome back")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("backend health endpoint responds", async ({ request }) => {
  const response = await request.get(`${API_URL}/api/health`);
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.success).toBe(true);
});
