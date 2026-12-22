import { expect, test } from "@playwright/test";

import {
  cardWithText,
  createRegisteredDonorContext,
  createRequestViaUI,
  fillRegistrationForm,
  registerDonor,
  selectOption,
  signOutViaAccountMenu,
} from "./helpers";

test.describe("public and donor user flows", () => {
  test("visitor can search donation requests from the home page", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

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
    const token = await page.evaluate(() => localStorage.getItem("onedrop_jwt"));
    expect(token).toBeTruthy();

    await page.goto("/dashboard/profile");
    await expect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();

    const updatedName = `${donor.name} Updated`;
    await page.locator("#profile-name").fill(updatedName);
    await selectOption(page, "profile-blood", "B+");
    await selectOption(page, "profile-district", "Chattogram");
    await selectOption(page, "profile-upazila", "Patiya");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Profile updated")).toBeVisible();

    await page.reload();
    await expect(page.locator("#profile-name")).toHaveValue(updatedName);
    await expect(page.locator("#profile-blood")).toContainText("B+");
    await expect(page.locator("#profile-district")).toContainText("Chattogram");
    await expect(page.locator("#profile-upazila")).toContainText("Patiya");

    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Open account menu" }).click();
    await page.getByRole("menuitem", { name: "Profile" }).click();
    await expect(page).toHaveURL(/\/dashboard\/profile$/);
    await expect(page.getByRole("heading", { name: "Your profile" })).toBeVisible();

    await signOutViaAccountMenu(page);
    const tokenAfterLogout = await page.evaluate(() => localStorage.getItem("onedrop_jwt"));
    expect(tokenAfterLogout).toBeNull();
  });

  test("protected dashboard redirects to login and returns to the requested page", async ({
    page,
  }) => {
    const donor = await registerDonor(page);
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

  test("donor can create, edit, cancel, and delete a donation request", async ({ page }) => {
    await registerDonor(page);
    const request = await createRequestViaUI(page, {
      bloodGroup: "O-",
      district: "Rajshahi",
      upazila: "Bagha",
      hospitalName: "Rajshahi Test Hospital",
    });

    const card = () => cardWithText(page, request.recipientName);
    await expect(card().getByText("Pending", { exact: true })).toBeVisible();

    await card().getByRole("button", { name: "Edit" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Edit donation request" })).toBeVisible();
    const updatedName = `${request.recipientName} Updated`;
    const updatedHospital = "Rajshahi Updated Hospital";
    await dialog.locator("#edit-recipient").fill(updatedName);
    await dialog.locator("#edit-hospital").fill(updatedHospital);
    await dialog.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Request updated")).toBeVisible();

    const updatedCard = () => cardWithText(page, updatedName);
    await expect(updatedCard()).toBeVisible();
    await expect(updatedCard().getByText(updatedHospital, { exact: true })).toBeVisible();

    await updatedCard().getByRole("button", { name: "Mark in progress" }).click();
    await expect(page.getByText("Request status updated")).toBeVisible();
    await expect(updatedCard().getByText("In progress", { exact: true })).toBeVisible();

    await updatedCard().getByRole("button", { name: "Cancel" }).click();
    await expect(updatedCard().getByText("Canceled", { exact: true })).toBeVisible();

    // Closed requests cannot be edited by the API, so the UI should not offer Edit.
    await expect(updatedCard().getByRole("button", { name: "Edit" })).toHaveCount(0);

    await updatedCard().getByRole("button", { name: "Delete" }).click();
    await expect(page.getByRole("heading", { name: "Delete this request?" })).toBeVisible();
    await page.getByRole("button", { name: "Delete request" }).click();
    await expect(page.getByText("Request deleted")).toBeVisible();
    await expect(page.getByText(updatedName, { exact: true })).toHaveCount(0);
    await expect(page.getByText("No requests found for this filter.")).toBeVisible();
  });

  test("visitor logs in from a filtered request, donates, and owner sees the donor", async ({
    browser,
  }) => {
    const donorContext = await createRegisteredDonorContext(browser);
    const donor = donorContext.donor;
    await donorContext.context.close();

    const ownerContext = await createRegisteredDonorContext(browser);
    const ownerPage = ownerContext.page;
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
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/district=Khulna/);

    const publicCard = cardWithText(page, request.recipientName);
    await expect(publicCard).toBeVisible();
    await publicCard.getByRole("button", { name: "I can donate" }).click();

    await expect(page).toHaveURL(/\/login\?redirect=/);
    const redirect = new URL(page.url()).searchParams.get("redirect");
    expect(redirect).toContain("/donation-requests");
    expect(redirect).toContain("district=Khulna");
    expect(redirect).toContain("bloodGroup=AB-");

    await page.locator("#login-email").fill(donor.email);
    await page.locator("#login-password").fill(donor.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/donation-requests\?/);
    const returnedUrl = new URL(page.url());
    expect(returnedUrl.searchParams.get("district")).toBe("Khulna");
    expect(returnedUrl.searchParams.get("bloodGroup")).toBe("AB-");

    const returnedCard = cardWithText(page, request.recipientName);
    await expect(returnedCard).toBeVisible();
    await returnedCard.getByRole("button", { name: "I can donate" }).click();

    await expect(page).toHaveURL(/\/dashboard\/donations$/);
    const donatedCard = cardWithText(page, request.recipientName);
    await expect(donatedCard).toBeVisible();
    await expect(donatedCard.getByText("In progress", { exact: true })).toBeVisible();

    await donatedCard.getByRole("button", { name: "View details" }).click();
    const details = page.getByRole("dialog");
    await expect(details.getByRole("heading", { name: "Donation request details" })).toBeVisible();
    await expect(details.getByText(donor.name, { exact: true })).toBeVisible();

    // The owner sees the request move to in-progress and can see who claimed it.
    await ownerPage.goto("/dashboard/my-requests");
    const ownerCard = cardWithText(ownerPage, request.recipientName);
    await expect(ownerCard).toBeVisible();
    await expect(ownerCard.getByText("In progress", { exact: true })).toBeVisible();
    await ownerCard.getByRole("button", { name: "Details" }).click();
    const ownerDetails = ownerPage.getByRole("dialog");
    await expect(ownerDetails.getByText(donor.name, { exact: true })).toBeVisible();

    await visitorContext.close();
    await ownerContext.context.close();
  });

  test("visitor can register from a filtered request and returns to donate", async ({ browser }) => {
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
    await publicCard.getByRole("button", { name: "I can donate" }).click();

    await expect(page).toHaveURL(/\/login\?redirect=/);
    const loginRedirect = new URL(page.url()).searchParams.get("redirect") ?? "";
    expect(loginRedirect).toContain("/donation-requests?");
    expect(loginRedirect).toContain("district=Chattogram");
    expect(loginRedirect).toContain("bloodGroup=B-");

    await page.getByRole("link", { name: "Create a donor account" }).click();
    await expect(page).toHaveURL(/\/register\?redirect=/);
    const donor = await fillRegistrationForm(page);

    await expect(page).toHaveURL(/\/donation-requests\?/);
    const returnedUrl = new URL(page.url());
    expect(returnedUrl.searchParams.get("district")).toBe("Chattogram");
    expect(returnedUrl.searchParams.get("bloodGroup")).toBe("B-");

    const returnedCard = cardWithText(page, request.recipientName);
    await expect(returnedCard).toBeVisible();
    await returnedCard.getByRole("button", { name: "I can donate" }).click();

    await expect(page).toHaveURL(/\/dashboard\/donations$/);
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
      "/dashboard/users",
      "/dashboard/content",
      "/dashboard/contacts",
      "/dashboard/requests",
    ]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/dashboard$/);
    }
  });

  test("funding page validates sign-in and quick amount controls", async ({ page }) => {
    await page.goto("/funds");
    await expect(page.getByRole("heading", { name: "Support the donation network" })).toBeVisible();

    await page.getByRole("button", { name: "৳1,000" }).click();
    await expect(page.locator("#fund-amount")).toHaveValue("1000");

    await page.getByRole("button", { name: "Sign in to contribute" }).click();
    await expect(page.getByText("Sign in before making a contribution")).toBeVisible();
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
