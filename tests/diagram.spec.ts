import { test, expect } from "@playwright/test";
test("trace a Python reference using the keyboard", async ({ page }) => {
  await page.goto("/#/Concept/3/0");
  await page
    .locator("main")
    .getByText(/Choose a stage|Loading Python references/)
    .first()
    .scrollIntoViewIfNeeded();
  const flow = page.locator("study-flow");
  await flow.getByRole("button", { name: "Rebind" }).press("Enter");
  await expect(flow).toContainText("leaves a pointing");
});
