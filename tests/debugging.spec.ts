import { test, expect } from "@playwright/test";
test("v2 debugging labs reveal repairs after a diagnosis", async ({ page }) => {
  for (const day of [1, 5, 22, 60, 90, 120]) {
    await page.goto("/#/Lab/" + day);
    await expect(
      page.getByRole("heading", { name: "Find the bug" }),
    ).toBeVisible();
    await page
      .getByLabel("Your diagnosis and regression test")
      .fill("Check a boundary case");
    await page.getByText("Compare diagnosis and repair").click();
    await expect(
      page
        .getByText("Compare diagnosis and repair")
        .locator("..")
        .locator("pre"),
    ).toBeVisible();
  }
});
