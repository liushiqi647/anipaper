import { expect, test } from "@playwright/test";

test("login page offers email otp flow", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel(/email/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /send code/i })).toBeVisible();
});

test("points page requires login or shows login prompt", async ({ page }) => {
  await page.goto("/points");
  await expect(page.getByText(/login/i)).toBeVisible();
});
