import { expect, test } from "@playwright/test";

import {
  cardWithText,
  createRegisteredDonorContext,
  createRequestViaUI,
  fillRegistrationForm,
  registerDonor,
  requestRow,
  selectOption,
  signOutViaAccountMenu,
} from "./helpers";

test.describe("public and donor user flows", () => {
  test("visitor can search donation requests from the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const header = page.locator("header");
    await expect(header.getByRole("link", { name: "Donation Requests", exact: true })).toBeVisible();
    await expect(header.getByRole("link", { name: "Log in", exact: true })).toBeVisible();
    await expect(header.getByRole("link", { name: "Funding", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Join as a donor" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Search Donors", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Talk to the OneDrop team." })).toBeVisible();
    await expect(page.locator("#contact a[href^='tel:']").first()).toBeVisible();

    await selectOption(page, "home-district", "Dhaka");
    await selectOption(page, "home-blood", "A+");
    await page.getByRole("button", { name: "Search requests" }).click();

    await expect(page).toHaveURL(/\/donation-requests\?/);
    const url = new URL(page.url());
    expect(url.searchParams.get("district")).toBe("Dhaka");
    expect(url.searchParams.get("bloodGroup")).toBe("A+");

    await expect(page.getByRole("heading", { name: "Find donation requests" })).toBeVisible();
    await expect(page.locator("#search-district")).toContainText("Dhaka");
    await expect(page.locator("#search-blood")).toContainText("A+");
  });

  test("donor registration restores session on reload, updates profile, and signs out from account menu", async ({
    page,
  }) => {
    const donor = await registerDonor(page);

    await page.reload();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Recent donation requests" })).toHaveCount(0);
    const token = await page.evaluate(() => localStorage.getItem("onedrop_jwt"));
    expect(token).toBeTruthy();

    await page.goto("/dashboard/profile");
    await expect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();
    await expect(page.locator("#profile-name")).toBeDisabled();
    await expect(page.locator("#profile-email")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Edit", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save changes" })).toHaveCount(0);

    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await expect(page.locator("#profile-name")).toBeEnabled();
    await expect(page.locator("#profile-email")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible();

    const updatedName = `${donor.name} Updated`;
    await page.locator("#profile-name").fill(updatedName);
    await selectOption(page, "profile-blood", "B+");
    await selectOption(page, "profile-district", "Chattogram");
    await selectOption(page, "profile-upazila", "Patiya");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Profile updated")).toBeVisible();
    await expect(page.getByRole("button", { name: "Edit", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save changes" })).toHaveCount(0);
    await expect(page.locator("#profile-name")).toBeDisabled();

    await page.reload();
    await expect(page.locator("#profile-name")).toHaveValue(updatedName);
    await expect(page.locator("#profile-blood")).toContainText("B+");
    await expect(page.locator("#profile-district")).toContainText("Chattogram");
    await expect(page.locator("#profile-upazila")).toContainText("Patiya");

    await page.goto("/");
    const header = page.locator("header");
    await expect(header.getByRole("link", { name: "Funding", exact: true })).toBeVisible();
    await expect(header.getByRole("link", { name: "Log in", exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Open account menu" }).click();
    await expect(page.getByRole("menuitem", { name: "Profile" })).toHaveCount(0);
    await page.getByRole("menuitem", { name: "Dashboard" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole("link", { name: "Profile", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/profile$/);
    await expect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();

    await page.goto("/");
    await signOutViaAccountMenu(page);
    const tokenAfterLogout = await page.evaluate(() => localStorage.getItem("onedrop_jwt"));
    expect(tokenAfterLogout).toBeNull();
  });

  test("protected dashboard redirects to login and returns to the requested page", async ({
    page,
  }) => {
    const donor = await registerDonor(page);
    await page.goto("/");
    await signOutViaAccountMenu(page);

    await page.goto("/dashboard/profile");
    await expect(page).toHaveURL(/\/login\?redirect=/);
    const redirect = new URL(page.url()).searchParams.get("redirect");
    expect(redirect).toBe("/dashboard/profile");

    await page.locator("#login-email").fill(donor.email);
    await page.locator("#login-password").fill(donor.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/dashboard\/profile$/);
    await expect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();
  });

  test("donor can create, edit, view dashboard recent table, and delete a donation request", async ({
    page,
  }) => {
    const donor = await registerDonor(page);
    await page.goto("/dashboard/create-donation-request");
    await expect(page.locator("#requester-name:visible")).toHaveValue(donor.name);
    await expect(page.locator("#requester-name:visible")).toHaveAttribute("readonly", "");
    await expect(page.locator("#requester-email:visible")).toHaveValue(donor.email);
    await expect(page.locator("#requester-email:visible")).toHaveAttribute("readonly", "");
    const request = await createRequestViaUI(page, {
      bloodGroup: "O-",
      district: "Rajshahi",
      upazila: "Bagha",
      hospitalName: "Rajshahi Test Hospital",
    });

    const row = () => requestRow(page, request.recipientName);
    await expect(row().getByText("Pending", { exact: true })).toBeVisible();
    await expect(row().getByRole("button", { name: "Done" })).toHaveCount(0);
    await expect(row().getByRole("button", { name: "Cancel" })).toHaveCount(0);

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Welcome back/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Recent donation requests" })).toBeVisible();
    await expect(requestRow(page, request.recipientName)).toBeVisible();
    await page.getByRole("link", { name: "View my all request" }).click();
    await expect(page).toHaveURL(/\/dashboard\/my-donation-requests$/);

    await row().getByRole("link", { name: "Edit", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/edit-donation-request\//);
    await expect(page.getByRole("heading", { name: "Edit donation request" })).toBeVisible();
    await expect(page.locator("#edit-requester-name")).toHaveValue(donor.name);
    await expect(page.locator("#edit-requester-name")).toHaveAttribute("readonly", "");
    const updatedName = `${request.recipientName} Updated`;
    const updatedHospital = "Rajshahi Updated Hospital";
    await page.locator("#edit-recipient").fill(updatedName);
    await page.locator("#edit-hospital").fill(updatedHospital);
    await page.getByRole("button", { name: "Update donation request" }).click();
    await expect(page.getByText("Request updated")).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard\/my-donation-requests$/);

    const updatedRow = () => requestRow(page, updatedName);
    await expect(updatedRow()).toBeVisible();
    await updatedRow().getByRole("link", { name: "View", exact: true }).click();
    await expect(page).toHaveURL(/\/donation-requests\//);
    await expect(page.getByRole("heading", { name: updatedName })).toBeVisible();
    await expect(page.getByText(updatedHospital, { exact: true }).first()).toBeVisible();
    await expect(page.locator("dd", { hasText: request.requestMessage }).first()).toBeVisible();

    await page.goto("/dashboard/my-donation-requests");
    await requestRow(page, updatedName).getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("heading", { name: "Delete this request?" })).toBeVisible();
    await page.getByRole("button", { name: "Delete request" }).click();
    await expect(page.getByText("Request deleted")).toBeVisible();
    await expect(page.getByText(updatedName, { exact: true })).toHaveCount(0);
    await expect(page.getByText("No requests found for this filter.")).toBeVisible();
  });

  test("visitor views a request, logs in, donates, and owner sees the donor and completes it", async ({
    browser,
  }) => {
    const donorContext = await createRegisteredDonorContext(browser);
    const donor = donorContext.donor;
    await donorContext.context.close();

    const ownerContext = await createRegisteredDonorContext(browser);
    const ownerPage = ownerContext.page;
    const owner = ownerContext.donor;
    const request = await createRequestViaUI(ownerPage, {
      bloodGroup: "AB-",
      district: "Khulna",
      upazila: "Dighalia",
    });

    const visitorContext = await browser.newContext();
    const page = await visitorContext.newPage();
    await page.goto("/donation-requests");
    await selectOption(page, "search-district", "Khulna");
    await selectOption(page, "search-upazila", "Dighalia");
    await selectOption(page, "search-blood", "AB-");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page).toHaveURL(/district=Khulna/);

    const publicCard = cardWithText(page, request.recipientName);
    await expect(publicCard).toBeVisible();
    await expect(publicCard.getByRole("button", { name: "I can donate" })).toHaveCount(0);
    await publicCard.getByRole("link", { name: "View", exact: true }).click();

    await expect(page).toHaveURL(/\/login\?redirect=/);
    const redirect = new URL(page.url()).searchParams.get("redirect");
    expect(redirect).toContain("/donation-requests/");

    await page.locator("#login-email").fill(donor.email);
    await page.locator("#login-password").fill(donor.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/donation-requests\/[a-f0-9]+$/);
    await expect(page.getByRole("heading", { name: request.recipientName })).toBeVisible();
    await expect(page.getByText(request.hospitalName, { exact: true })).toBeVisible();
    await expect(page.getByText(request.fullAddress, { exact: true })).toBeVisible();
    await expect(page.getByText(owner.email, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Donate", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Confirm donation" })).toBeVisible();
    await expect(dialog.locator("#donate-name")).toHaveValue(donor.name);
    await expect(dialog.locator("#donate-email")).toHaveValue(donor.email);
    await expect(dialog.locator("#donate-name")).toHaveAttribute("readonly", "");
    await expect(dialog.locator("#donate-email")).toHaveAttribute("readonly", "");
    await dialog.getByRole("button", { name: "Confirm donation" }).click();
    await expect(page.getByText("In progress", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("main").getByText(donor.name, { exact: true }).first()).toBeVisible();

    await page.goto("/dashboard/donations");
    const donatedCard = cardWithText(page, request.recipientName);
    await expect(donatedCard).toBeVisible();
    await expect(donatedCard.getByText("In progress", { exact: true })).toBeVisible();
    await donatedCard.getByRole("button", { name: "View details" }).click();
    const details = page.getByRole("dialog");
    await expect(details.getByRole("heading", { name: "Donation request details" })).toBeVisible();
    await expect(details.getByText(donor.name, { exact: true })).toBeVisible();

    // The owner sees the request move to in-progress with donor info and status actions.
    await ownerPage.goto("/dashboard/my-donation-requests");
    const ownerRow = () => requestRow(ownerPage, request.recipientName);
    await expect(ownerRow()).toBeVisible();
    await expect(ownerRow().getByText("In progress", { exact: true })).toBeVisible();
    await expect(ownerRow().getByText(donor.name, { exact: true })).toBeVisible();
    await expect(ownerRow().getByText(donor.email, { exact: true })).toBeVisible();
    await expect(ownerRow().getByRole("button", { name: "Done" })).toBeVisible();
    await expect(ownerRow().getByRole("button", { name: "Cancel" })).toBeVisible();

    await ownerRow().getByRole("button", { name: "Done" }).click();
    await expect(ownerPage.getByText("Request status updated")).toBeVisible();
    await expect(ownerRow().getByText("Completed", { exact: true })).toBeVisible();
    await expect(ownerRow().getByRole("button", { name: "Done" })).toHaveCount(0);
    await expect(ownerRow().getByRole("button", { name: "Cancel" })).toHaveCount(0);
    await expect(ownerRow().getByRole("link", { name: "Edit", exact: true })).toBeVisible();

    await visitorContext.close();
    await ownerContext.context.close();
  });

  test("visitor can register from a request details page and returns to donate", async ({
    browser,
  }) => {
    const ownerContext = await createRegisteredDonorContext(browser);
    const request = await createRequestViaUI(ownerContext.page, {
      bloodGroup: "B-",
      district: "Chattogram",
      upazila: "Hathazari",
    });
    await ownerContext.context.close();

    const visitorContext = await browser.newContext();
    const page = await visitorContext.newPage();
    await page.goto("/donation-requests?district=Chattogram&bloodGroup=B-");
    const publicCard = cardWithText(page, request.recipientName);
    await expect(publicCard).toBeVisible();
    await publicCard.getByRole("link", { name: "View", exact: true }).click();

    await expect(page).toHaveURL(/\/login\?redirect=/);
    const loginRedirect = new URL(page.url()).searchParams.get("redirect") ?? "";
    expect(loginRedirect).toContain("/donation-requests/");

    await page.getByRole("link", { name: "Create a donor account" }).click();
    await expect(page).toHaveURL(/\/register\?redirect=/);
    const donor = await fillRegistrationForm(page);

    await expect(page).toHaveURL(/\/donation-requests\/[a-f0-9]+$/);
    await expect(page.getByRole("heading", { name: request.recipientName })).toBeVisible();
    await page.getByRole("button", { name: "Donate", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("#donate-name")).toHaveValue(donor.name);
    await dialog.getByRole("button", { name: "Confirm donation" }).click();
    await expect(page.getByText("In progress", { exact: true })).toBeVisible();

    await page.goto("/dashboard/donations");
    const donatedCard = cardWithText(page, request.recipientName);
    await expect(donatedCard).toBeVisible();
    await expect(donatedCard.getByText("In progress", { exact: true })).toBeVisible();
    await donatedCard.getByRole("button", { name: "View details" }).click();
    await expect(page.getByRole("dialog").getByText(donor.name, { exact: true })).toBeVisible();

    await visitorContext.close();
  });

  test("donor search finds a newly registered donor by blood group and location", async ({
    page,
  }) => {
    const donor = await registerDonor(page, {
      bloodGroup: "O-",
      district: "Sylhet",
      upazila: "Balaganj",
    });

    await page.goto("/search");
    await expect(page.getByRole("heading", { name: "Search blood donors" })).toBeVisible();

    await page.getByRole("button", { name: "Search", exact: true }).click();
    await expect(page.getByText("Select at least one filter before searching.")).toBeVisible();

    await selectOption(page, "bloodGroup", "O-");
    await selectOption(page, "district", "Sylhet");
    await selectOption(page, "upazila", "Balaganj");
    await page.getByRole("button", { name: "Search", exact: true }).click();

    const resultCard = cardWithText(page, donor.name);
    await expect(resultCard).toBeVisible();
    await expect(resultCard.getByText("O-", { exact: true })).toBeVisible();
    await expect(resultCard.getByText("Balaganj, Sylhet", { exact: true })).toBeVisible();
  });

  test("donor cannot open admin-only dashboard pages", async ({ page }) => {
    await registerDonor(page);
    for (const path of [
      "/dashboard/all-users",
      "/dashboard/content",
      "/dashboard/contacts",
      "/dashboard/all-blood-donation-request",
    ]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/dashboard$/);
    }
  });

  test("funding page is private and supports quick amount controls", async ({ page }) => {
    await page.goto("/funds");
    await expect(page).toHaveURL(/\/login\?redirect=/);
    const redirect = new URL(page.url()).searchParams.get("redirect");
    expect(redirect).toBe("/funds");

    await registerDonor(page);
    await page.goto("/funds");
    await expect(page.getByRole("heading", { name: "Support the donation network" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Give Fund", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "৳1,000" }).click();
    await expect(page.locator("#fund-amount")).toHaveValue("1000");
    await expect(page.getByRole("button", { name: "Continue to payment" })).toBeVisible();
  });

  test("signed-in donor completes a mocked contribution and sees payment states", async ({
    page,
  }) => {
    await registerDonor(page);
    const tranId = `E2E-MOCK-${Date.now()}`;
    let initBody: { amount?: number } | undefined;
    let validateBody: { tran_id?: string } | undefined;

    await page.route("**/api/funds/init", async (route) => {
      initBody = route.request().postDataJSON() as { amount?: number };
      const successUrl = new URL(
        `/payment/success?tran_id=${tranId}&mock=true`,
        page.url(),
      ).toString();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { url: successUrl, transactionId: tranId, mocked: true, gateway: "mock" },
        }),
      });
    });

    await page.route("**/api/funds/validate", async (route) => {
      validateBody = route.request().postDataJSON() as { tran_id?: string };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            id: "e2e-fund",
            userName: "E2E Donor",
            amount: 750,
            date: new Date().toISOString(),
            paymentStatus: "success",
          },
          message: "Payment confirmed",
        }),
      });
    });

    await page.goto("/funds");
    await expect(page.getByRole("heading", { name: "Support the donation network" })).toBeVisible();
    await page.locator("#fund-amount").fill("750");
    await page.getByRole("button", { name: "Continue to payment" }).click();

    await expect(page).toHaveURL(new RegExp(`/payment/success\\?tran_id=${tranId}`));
    await expect(page.getByText("Thank you for your support!", { exact: true })).toBeVisible();
    await expect(page.getByText("Payment confirmed", { exact: true })).toBeVisible();
    await expect(page.getByText(`Transaction: ${tranId}`)).toBeVisible();
    expect(initBody?.amount).toBe(750);
    expect(validateBody?.tran_id).toBe(tranId);

    await page.goto("/payment/fail?tran_id=E2E-FAIL-1");
    await expect(page.getByText("Payment not completed", { exact: true })).toBeVisible();
    await expect(
      page.getByText("The payment was canceled or could not be completed."),
    ).toBeVisible();
    await expect(page.getByText("Transaction: E2E-FAIL-1")).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to funding" })).toBeVisible();

    await page.goto("/payment/success");
    await expect(page.getByText("Payment not completed", { exact: true })).toBeVisible();
    await expect(
      page.getByText("No transaction reference was returned by the payment gateway."),
    ).toBeVisible();
  });
});
