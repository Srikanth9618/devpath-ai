import { test, expect } from "@playwright/test";
test("deep topic, review and reload", async ({ page }) => {
  await page.goto("/#/Concept/60/1");
  await expect(page.locator(".lesson")).toContainText("switchMap");
  await page.getByText("Complete day", { exact: true }).click();
  await page.goto("/#/Revision");
  await page.locator("summary").first().click();
  await page.getByText("Forgot", { exact: true }).click();
  await page.goto("/#/Library");
  await page.getByRole("combobox").selectOption("Weak");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).toContainText("Angular Signals");
});
test("measure local startup and visit the full navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.waitForSelector(".hero");
  console.log(
    "Local ms to visible dashboard including test wait",
    await page.evaluate(() => Math.round(performance.now())),
  );
  for (const a of await page.locator("aside a").all()) {
    await a.click();
    await expect(page.locator("main h1")).toBeVisible();
  }
  expect(errors).toEqual([]);
});
