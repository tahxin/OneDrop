import { expect, test } from "@playwright/test";

import {
  adminCredentialsAvailable,
  cardWithText,
  createRegisteredDonorContext,
  createRequestViaUI,
  login,
  loginAsAdmin,
  requestRow,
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

    for (const label of ["All Blood Donation Request", "All Users", "Site Content", "Messages"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
    }

    await page.getByRole("link", { name: "All Users", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/all-users$/);
    await expect(page.getByRole("heading", { name: "All users" })).toBeVisible();
  });

  test("admin can promote, block, unblock, and demote a donor", async ({ browser }) => {
    const donorContext = await createRegisteredDonorContext(browser);
    const donor = donorContext.donor;
    await donorContext.context.close();

    const adminContext = await browser.newContext();
    const page = await adminContext.newPage();
    await loginAsAdmin(page);
    await page.goto("/dashboard/all-users");
    await expect(page.getByRole("heading", { name: "All users" })).toBeVisible();

    const row = () => page.getByRole("row").filter({ hasText: donor.email });
    await expect(row()).toBeVisible();

    await row().getByRole("button", { name: "Make Volunteer" }).click();
    await expect(page.getByText("User role updated").first()).toBeVisible();
    await expect(row().getByText("volunteer", { exact: true })).toBeVisible();

    await row().getByRole("button", { name: "Make Admin" }).click();
    await expect(page.getByText("User role updated").first()).toBeVisible();
    await expect(row().getByText("admin", { exact: true })).toBeVisible();

    await row().getByRole("button", { name: "Make Donor" }).click();
    await expect(page.getByText("User role updated").first()).toBeVisible();
    await expect(row().getByText("donor", { exact: true })).toBeVisible();

    await row().getByRole("button", { name: "Block" }).click();
    await expect(page.getByText("User status updated").first()).toBeVisible();
    await expect(row().getByText("blocked", { exact: true })).toBeVisible();

    // Filter by blocked status and confirm the request filter is applied.
    await page.locator('[data-slot="select-trigger"]').first().click();
    await page.getByRole("option", { name: /^Blocked$/i }).click();
    await expect(row()).toBeVisible();

    const donorLoginContext = await browser.newContext();
    const donorLoginPage = await donorLoginContext.newPage();
    await donorLoginPage.goto("/login");
    await donorLoginPage.locator("#login-email").fill(donor.email);
    await donorLoginPage.locator("#login-password").fill(donor.password);
    await donorLoginPage.getByRole("button", { name: "Sign in" }).click();
    await expect(donorLoginPage.getByText(/blocked/i).first()).toBeVisible();
    await expect(donorLoginPage).toHaveURL(/\/login$/);

    await row().getByRole("button", { name: "Unblock" }).click();
    await expect(page.getByText("User status updated").first()).toBeVisible();

    await page.locator('[data-slot="select-trigger"]').first().click();
    await page.getByRole("option", { name: /^All statuses$/i }).click();
    await expect(row().getByText("active", { exact: true })).toBeVisible();

    await donorLoginPage.locator("#login-password").fill(donor.password);
    await donorLoginPage.getByRole("button", { name: "Sign in" }).click();
    await expect(donorLoginPage).toHaveURL(/\/dashboard$/);
    await expect(donorLoginPage.getByRole("heading", { name: /Welcome back/ })).toBeVisible();

    await donorLoginContext.close();
    await adminContext.close();
  });

  test("admin can filter, complete, view, and delete any donation request", async ({ browser }) => {
    const ownerContext = await createRegisteredDonorContext(browser);
    const request = await createRequestViaUI(ownerContext.page, {
      bloodGroup: "B+",
      district: "Barishal",
      upazila: "Bakerganj",
    });
    await ownerContext.context.close();

    const donorContext = await createRegisteredDonorContext(browser);
    const donorPage = donorContext.page;
    await donorPage.goto(
      "/donation-requests?district=Barishal&upazila=Bakerganj&bloodGroup=B%2B",
    );
    const publicCard = cardWithText(donorPage, request.recipientName);
    await expect(publicCard).toBeVisible();
    await publicCard.getByRole("link", { name: "View", exact: true }).click();
    await expect(donorPage.getByRole("heading", { name: request.recipientName })).toBeVisible();
    await donorPage.getByRole("button", { name: "Donate", exact: true }).click();
    const dialog = donorPage.getByRole("dialog");
    await dialog.getByRole("button", { name: "Confirm donation" }).click();
    await expect(donorPage.getByText("In progress", { exact: true })).toBeVisible();

    const adminContext = await browser.newContext();
    const page = await adminContext.newPage();
    await loginAsAdmin(page);
    await page.goto("/dashboard/all-blood-donation-request");
    await expect(
      page.getByRole("heading", { name: "All blood donation requests" }),
    ).toBeVisible();

    const row = () => requestRow(page, request.recipientName);
    await expect(row()).toBeVisible();
    await expect(row().getByText("In progress", { exact: true })).toBeVisible();
    await expect(row().getByText(donorContext.donor.name, { exact: true })).toBeVisible();
    await expect(row().getByText(donorContext.donor.email, { exact: true })).toBeVisible();

    await row().getByRole("button", { name: "Done" }).click();
    await expect(page.getByText("Status updated").first()).toBeVisible();
    await expect(row().getByText("Completed", { exact: true })).toBeVisible();

    // Filter the list to completed requests and confirm this request is shown.
    await page.locator('[data-slot="select-trigger"]').first().click();
    await page.getByRole("option", { name: /^Completed$/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/all-blood-donation-request$/);
    await expect(row()).toBeVisible();
    await expect(row().getByText("Completed", { exact: true })).toBeVisible();

    await row().getByRole("link", { name: "View", exact: true }).click();
    await expect(page).toHaveURL(/\/donation-requests\/[a-f0-9]+$/);
    await expect(page.getByRole("heading", { name: request.recipientName })).toBeVisible();
    await expect(page.getByText(request.hospitalName, { exact: true })).toBeVisible();

    await page.goto("/dashboard/all-blood-donation-request");
    await requestRow(page, request.recipientName)
      .getByRole("button", { name: "Delete" })
      .click();
    await expect(page.getByRole("heading", { name: "Delete this request?" })).toBeVisible();
    await page.getByRole("button", { name: "Delete request" }).click();
    await expect(page.getByText("Request deleted").first()).toBeVisible();
    await expect(page.getByText(request.recipientName, { exact: true })).toHaveCount(0);

    await adminContext.close();
    await donorContext.context.close();
  });

  test("volunteer can view, filter, and update status but cannot edit or delete", async ({
    browser,
  }) => {
    const ownerContext = await createRegisteredDonorContext(browser);
    const request = await createRequestViaUI(ownerContext.page, {
      bloodGroup: "O+",
      district: "Khulna",
      upazila: "Dighalia",
    });
    await ownerContext.context.close();

    const donorContext = await createRegisteredDonorContext(browser);
    const donorPage = donorContext.page;
    await donorPage.goto(
      "/donation-requests?district=Khulna&upazila=Dighalia&bloodGroup=O%2B",
    );
    const publicCard = cardWithText(donorPage, request.recipientName);
    await expect(publicCard).toBeVisible();
    await publicCard.getByRole("link", { name: "View", exact: true }).click();
    await donorPage.getByRole("button", { name: "Donate", exact: true }).click();
    await donorPage.getByRole("dialog").getByRole("button", { name: "Confirm donation" }).click();
    await expect(donorPage.getByText("In progress", { exact: true })).toBeVisible();

    const adminContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    await loginAsAdmin(adminPage);
    await adminPage.goto("/dashboard/all-users");
    const userRow = () => adminPage.getByRole("row").filter({ hasText: donorContext.donor.email });
    await expect(userRow()).toBeVisible();
    await userRow().getByRole("button", { name: "Make Volunteer" }).click();
    await expect(adminPage.getByText("User role updated").first()).toBeVisible();
    await adminContext.close();
    await donorContext.context.close();

    const volunteerContext = await browser.newContext();
    const volunteerPage = await volunteerContext.newPage();
    await login(volunteerPage, donorContext.donor.email, donorContext.donor.password);
    await volunteerPage.goto("/dashboard/all-blood-donation-request");
    await expect(
      volunteerPage.getByRole("heading", { name: "All blood donation requests" }),
    ).toBeVisible();

    const row = () => requestRow(volunteerPage, request.recipientName);
    await expect(row()).toBeVisible();
    await expect(row().getByRole("link", { name: "View", exact: true })).toHaveCount(0);
    await expect(row().getByRole("link", { name: "Edit", exact: true })).toHaveCount(0);
    await expect(row().getByRole("button", { name: "Delete" })).toHaveCount(0);
    await expect(row().getByRole("button", { name: "Done" })).toBeVisible();

    await row().getByRole("button", { name: "Done" }).click();
    await expect(volunteerPage.getByText("Status updated").first()).toBeVisible();
    await expect(row().getByText("Completed", { exact: true })).toBeVisible();

    await volunteerContext.close();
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
