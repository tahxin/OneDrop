import { expect, test } from "@playwright/test";

import {
  adminCredentialsAvailable,
  cardWithText,
  createRegisteredDonorContext,
  createRequestViaUI,
  loginAsAdmin,
  uniqueSuffix,
} from "./helpers";

test.describe("admin flows", () => {
  test.beforeEach(() => {
    test.skip(
      !adminCredentialsAvailable(),
      "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run admin Playwright flows.",
    );
  });

  test("admin signs in and can navigate the admin dashboard", async ({ page }) => {
    await loginAsAdmin(page);

    await expect(page.getByText("Total donors", { exact: true })).toBeVisible();
    await expect(page.getByText("Total requests", { exact: true })).toBeVisible();
    await expect(page.getByText("Total funding", { exact: true })).toBeVisible();

    for (const label of ["Manage requests", "Users", "Site content", "Messages"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
    }

    await page.getByRole("link", { name: "Users", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/users$/);
    await expect(page.getByRole("heading", { name: "User management" })).toBeVisible();
  });

  test("admin can promote, block, unblock, and demote a donor", async ({ browser }) => {
    const donorContext = await createRegisteredDonorContext(browser);
    const donor = donorContext.donor;
    await donorContext.context.close();

    const adminContext = await browser.newContext();
    const page = await adminContext.newPage();
    await loginAsAdmin(page);
    await page.goto("/dashboard/users");
    await expect(page.getByRole("heading", { name: "User management" })).toBeVisible();

    const row = page.getByRole("row").filter({ hasText: donor.email });
    await expect(row).toBeVisible();

    const roleSelect = () => row.locator('[data-slot="select-trigger"]').nth(0);
    const statusSelect = () => row.locator('[data-slot="select-trigger"]').nth(1);

    await roleSelect().click();
    await page.getByRole("option", { name: /^volunteer$/i }).click();
    await expect(page.getByText("User role updated")).toBeVisible();
    await expect(roleSelect()).toContainText(/volunteer/i);

    await statusSelect().click();
    await page.getByRole("option", { name: /^blocked$/i }).click();
    await expect(page.getByText("User status updated")).toBeVisible();
    await expect(statusSelect()).toContainText(/blocked/i);

    const donorLoginContext = await browser.newContext();
    const donorLoginPage = await donorLoginContext.newPage();
    await donorLoginPage.goto("/login");
    await donorLoginPage.locator("#login-email").fill(donor.email);
    await donorLoginPage.locator("#login-password").fill(donor.password);
    await donorLoginPage.getByRole("button", { name: "Sign in" }).click();
    await expect(donorLoginPage.getByText(/blocked/i)).toBeVisible();
    await expect(donorLoginPage).toHaveURL(/\/login$/);

    await statusSelect().click();
    await page.getByRole("option", { name: /^active$/i }).click();
    await expect(page.getByText("User status updated")).toBeVisible();
    await expect(statusSelect()).toContainText(/active/i);

    await roleSelect().click();
    await page.getByRole("option", { name: /^donor$/i }).click();
    await expect(page.getByText("User role updated")).toBeVisible();
    await expect(roleSelect()).toContainText(/donor/i);

    await donorLoginPage.locator("#login-password").fill(donor.password);
    await donorLoginPage.getByRole("button", { name: "Sign in" }).click();
    await expect(donorLoginPage).toHaveURL(/\/dashboard$/);
    await expect(donorLoginPage.getByRole("heading", { name: /Welcome back/ })).toBeVisible();

    await donorLoginContext.close();
    await adminContext.close();
  });

  test("admin can start, complete, and filter a donation request", async ({ browser }) => {
    const ownerContext = await createRegisteredDonorContext(browser);
    const request = await createRequestViaUI(ownerContext.page, {
      bloodGroup: "B+",
      district: "Barishal",
      upazila: "Bakerganj",
    });
    await ownerContext.context.close();

    const adminContext = await browser.newContext();
    const page = await adminContext.newPage();
    await loginAsAdmin(page);
    await page.goto("/dashboard/requests");
    await expect(page.getByRole("heading", { name: "Manage donation requests" })).toBeVisible();

    const card = () => cardWithText(page, request.recipientName);
    await expect(card()).toBeVisible();
    await expect(card().getByText("Pending", { exact: true })).toBeVisible();

    await card().getByRole("button", { name: "Start donation" }).click();
    await expect(page.getByText("Status updated")).toBeVisible();
    await expect(card().getByText("In progress", { exact: true })).toBeVisible();

    await card().getByRole("button", { name: "Mark done" }).click();
    await expect(card().getByText("Completed", { exact: true })).toBeVisible();

    // Filter the list to completed requests and confirm this request is shown.
    await page.locator('[data-slot="select-trigger"]').first().click();
    await page.getByRole("option", { name: /^Completed$/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/requests$/);
    await expect(card()).toBeVisible();
    await expect(card().getByText("Completed", { exact: true })).toBeVisible();

    await card().getByRole("button", { name: "Details" }).click();
    const details = page.getByRole("dialog");
    await expect(details.getByRole("heading", { name: "Donation request details" })).toBeVisible();
    await expect(details.getByText(request.recipientName, { exact: true })).toBeVisible();

    await adminContext.close();
  });

  test("admin can edit site content and see it on the public home page", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/dashboard/content");
    await expect(page.getByRole("heading", { name: "Site content" })).toBeVisible();

    const heroInput = page.locator("#content-heroTitle");
    await expect(heroInput).toBeVisible();
    const originalTitle = await heroInput.inputValue();
    const newTitle = `OneDrop E2E ${uniqueSuffix()}`;

    try {
      await heroInput.fill(newTitle);
      await page.getByRole("button", { name: "Save content" }).click();
      await expect(page.getByText("Site content updated")).toBeVisible();

      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1, name: newTitle })).toBeVisible();
    } finally {
      await page.goto("/dashboard/content");
      await expect(page.locator("#content-heroTitle")).toBeVisible();
      await page.locator("#content-heroTitle").fill(originalTitle);
      await page.getByRole("button", { name: "Save content" }).click();
      await expect(page.getByText("Site content updated")).toBeVisible();
    }
  });

  test("visitor contact message appears in admin inbox, can be marked read and deleted", async ({
    browser,
  }) => {
    const messageText = `E2E contact message ${uniqueSuffix()}`;
    const visitorName = `E2E Visitor ${uniqueSuffix()}`;

    const visitorContext = await browser.newContext();
    const visitorPage = await visitorContext.newPage();
    await visitorPage.goto("/contact");
    await expect(visitorPage.getByRole("heading", { name: "Contact OneDrop" })).toBeVisible();
    await visitorPage.locator("#contact-name").fill(visitorName);
    await visitorPage.locator("#contact-email").fill("e2e.visitor@example.com");
    await visitorPage.locator("#contact-message").fill(messageText);
    await visitorPage.getByRole("button", { name: "Send message" }).click();
    await expect(
      visitorPage.getByText("Thanks! Your message reached the OneDrop team."),
    ).toBeVisible();
    await visitorContext.close();

    const adminContext = await browser.newContext();
    const page = await adminContext.newPage();
    await loginAsAdmin(page);
    await page.goto("/dashboard/contacts");
    await expect(page.getByRole("heading", { name: "Message inbox" })).toBeVisible();

    const messageCard = cardWithText(page, messageText);
    await expect(messageCard).toBeVisible();
    await expect(messageCard.getByText("Unread", { exact: true })).toBeVisible();

    await messageCard.getByRole("button", { name: "Mark read" }).click();
    await expect(messageCard.getByText("Read", { exact: true })).toBeVisible();

    await messageCard.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Message deleted")).toBeVisible();
    await expect(page.getByText(messageText, { exact: true })).toHaveCount(0);

    await adminContext.close();
  });
});
