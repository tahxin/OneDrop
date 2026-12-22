import { expect, type Browser, type Locator, type Page } from "@playwright/test";

export const API_URL = process.env.E2E_API_URL ?? "http://localhost:5000";
export const TEST_PASSWORD = "OneDropTest!123";

export function uniqueSuffix(): string {
  return `${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
}

export function futureDate(days = 14): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export interface DonorData {
  name: string;
  email: string;
  password: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export interface RequestData {
  recipientName: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

export function getAdminCredentials() {
  const email = process.env.E2E_ADMIN_EMAIL;
  const password = process.env.E2E_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error(
      "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run admin Playwright flows.",
    );
  }
  return { email, password };
}

export function adminCredentialsAvailable(): boolean {
  return Boolean(process.env.E2E_ADMIN_EMAIL && process.env.E2E_ADMIN_PASSWORD);
}

export async function selectOption(page: Page, triggerId: string, optionName: string) {
  const trigger = page.locator(`#${triggerId}:visible`).first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const option = page.getByRole("option", { name: optionName, exact: true });
  await expect(option).toBeVisible();
  await option.click();
}

export function cardWithText(page: Page, text: string): Locator {
  return page.locator('[data-slot="card"]').filter({ hasText: text }).first();
}

export function requestRow(page: Page, text: string): Locator {
  return page.getByRole("row").filter({ hasText: text }).first();
}

export async function fillRegistrationForm(
  page: Page,
  overrides: Partial<DonorData> = {},
): Promise<DonorData> {
  const suffix = uniqueSuffix();
  const donor: DonorData = {
    name: `E2E Donor ${suffix}`,
    email: `e2e.donor.${suffix}@example.com`,
    password: TEST_PASSWORD,
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Savar",
    ...overrides,
  };

  await expect(page.locator("#register-name:visible")).toHaveCount(1);
  await page.locator("#register-name:visible").fill(donor.name);
  await page.locator("#register-email:visible").fill(donor.email);
  await page.locator("#register-password:visible").fill(donor.password);
  await page.locator("#register-confirm:visible").fill(donor.password);
  await selectOption(page, "register-blood", donor.bloodGroup);
  await selectOption(page, "register-district", donor.district);
  await selectOption(page, "register-upazila", donor.upazila);
  await page.getByRole("button", { name: "Create account" }).click();
  return donor;
}

export async function registerDonor(
  page: Page,
  overrides: Partial<DonorData> = {},
): Promise<DonorData> {
  await page.goto("/register");
  const donor = await fillRegistrationForm(page, overrides);

  await expect(page).toHaveURL(/\/dashboard(?:\?.*)?$/);
  await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();
  return donor;
}

export async function login(
  page: Page,
  email: string,
  password: string,
  expectedUrl: RegExp = /\/dashboard(?:\?.*)?$/,
) {
  await page.goto("/login");
  await expect(page.locator("#login-email")).toBeVisible();
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(expectedUrl);
}

export async function loginAsAdmin(page: Page) {
  const { email, password } = getAdminCredentials();
  await login(page, email, password);
  await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();
}

export async function signOutViaAccountMenu(page: Page) {
  await page.getByRole("button", { name: "Open account menu" }).click();
  await page.getByRole("menuitem", { name: "Logout" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
}

export async function createRequestViaUI(
  page: Page,
  overrides: Partial<RequestData> = {},
): Promise<RequestData> {
  const suffix = uniqueSuffix();
  const request: RequestData = {
    recipientName: `E2E Patient ${suffix}`,
    hospitalName: "OneDrop Test Hospital",
    fullAddress: "House 12, Road 4, Savar, Dhaka",
    bloodGroup: "A+",
    district: "Dhaka",
    upazila: "Savar",
    donationDate: futureDate(14),
    donationTime: "10:30",
    requestMessage: `E2E request ${suffix}. Please respond through OneDrop.`,
    ...overrides,
  };

  await page.goto("/dashboard/create-donation-request");
  await expect(page.getByRole("heading", { name: "Create a donation request" })).toBeVisible();
  await expect(page.locator("#recipient-name:visible")).toHaveCount(1);
  await page.locator("#recipient-name:visible").fill(request.recipientName);
  await selectOption(page, "request-blood", request.bloodGroup);
  await selectOption(page, "request-district", request.district);
  await selectOption(page, "request-upazila", request.upazila);
  await page.locator("#hospital:visible").fill(request.hospitalName);
  await page.locator("#full-address:visible").fill(request.fullAddress);
  await page.locator("#donation-date:visible").fill(request.donationDate);
  await page.locator("#donation-time:visible").fill(request.donationTime);
  await page.locator("#request-message:visible").fill(request.requestMessage);
  await page.getByRole("button", { name: "Submit request" }).click();

  await expect(page).toHaveURL(/\/dashboard\/my-donation-requests$/);
  await expect(page.getByText(request.recipientName, { exact: true })).toBeVisible();
  return request;
}

export async function createRegisteredDonorContext(
  browser: Browser,
  overrides: Partial<DonorData> = {},
) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const donor = await registerDonor(page, overrides);
  return { context, page, donor };
}

export async function openAdminPage(page: Page, path: string) {
  await loginAsAdmin(page);
  await page.goto(path);
}
