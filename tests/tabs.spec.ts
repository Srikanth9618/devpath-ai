import { test, expect } from "@playwright/test";
test("tabs share new notes without losing existing work", async ({
  page: a,
  context,
}) => {
  await a.goto("/#/Lesson/2");
  const b = await context.newPage();
  await b.goto("/#/Lesson/3");
  await b.locator("textarea").waitFor();
  await a.locator("textarea").fill("loops");
  await b.locator("textarea").fill("sets");
  await expect(a.locator(".save")).toHaveText("Saved locally");
  await expect(b.locator(".save")).toHaveText("Saved locally");
  await a.reload();
  await a.goto("/#/Notes");
  await expect(a.getByText("loops", { exact: true }).last()).toBeVisible();
  await expect(a.getByText("sets", { exact: true }).last()).toBeVisible();
});
