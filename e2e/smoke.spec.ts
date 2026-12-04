import { test, expect } from "@playwright/test";

test("home feed renders BlockedIn branding", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("BlockedIn")).toBeVisible();
});

test("login page shows Continue with Discord", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: /Continue with Discord/i })).toBeVisible();
});

test("jobs board renders", async ({ page }) => {
  await page.goto("/jobs");
  await expect(page.getByText("DemocracyCraft Jobs")).toBeVisible();
});
