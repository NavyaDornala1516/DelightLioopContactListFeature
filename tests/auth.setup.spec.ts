import { test, expect } from "@playwright/test";

test("auth setup - save login session", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("/", { timeout: 180000 });

  await page.getByPlaceholder("Enter your email").fill(process.env.TEST_EMAIL!);

  await page.locator('input[name="password"]').fill(process.env.TEST_PASSWORD!);

  await page.getByRole("button", { name: /sign in/i }).click();


  await expect(page.getByPlaceholder("Enter your email")).not.toBeVisible({
    timeout: 30000,
  });

  await page.context().storageState({
    path: "auth/auth.json",
  });
});
