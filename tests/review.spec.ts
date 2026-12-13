import { test, expect } from "@playwright/test";
test("schedule, repeat and rate a DSA problem, then inspect monthly evidence", async ({
  page: p,
}) => {
  await p.goto("/#/DSA/3");
  await p.locator("textarea").fill("frequency counts");
  await p.getByText("Mark practiced").click();
  await p.getByText("Save another attempt").click();
  await expect(p.getByText(/Attempt history/)).toContainText("2");
  await p.goto("/#/Revision");
  await p.getByRole("button", { name: "DSA", exact: true }).click();
  await p.locator("summary").first().click();
  await p.getByText("Easy", { exact: true }).last().click();
  await expect(p.locator("article small")).toContainText("Easy");
  await expect(p.locator(".save")).toHaveText("Saved locally");
  await p.reload();
  await p.goto("/#/Analytics");
  await p.getByText("Months", { exact: true }).click();
  await p.locator("summary").filter({ hasText: "Month 1" }).click();
  await expect(p.getByText(/2 practice attempts/)).toBeVisible();
  await expect(p.getByText(/Recall 100%/)).toBeVisible();
});
