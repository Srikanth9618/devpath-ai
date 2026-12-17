import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("guest study and restore", async ({ page: p }) => {
  await p.goto("/");
  await p.getByText("Start learning").click();
  const note = p.locator("textarea");
  await note.fill("boundary conversion");
  await p.getByText("Complete concept", { exact: true }).click();
  await p.getByText("Bookmark", { exact: true }).click();
  await p.getByText("Complete day", { exact: true }).click();
  await expect(p.getByText("Reopen day")).toBeVisible();
  await expect(p.locator(".save")).toHaveText("Saved locally");
  await p.reload();
  await expect(note).toHaveValue("boundary conversion");
  await expect(p.getByText("Bookmarked", { exact: true })).toBeVisible();
  await note.fill("independent practice log");
  await p.goto("/#/Revision");
  await expect(p.getByText(/Due 20/)).toBeVisible();
  await p.goto("/#/DSA/1");
  await note.fill("hash map");
  await p.getByText("Mark practiced").click();
  await p.goto("/#/Interviews/1");
  await p.getByText("Reveal answer").click();
  await expect(p.getByText(/input\(\) returns/)).toBeVisible();
  await p.goto("/#/Timer");
  await p.getByText("Start timer").click();
  await expect(p.getByText(/[1-9]\d* seconds$/)).toBeVisible();
  await p.getByText("Stop & save").click();
  await p
    .getByRole("searchbox")
    .or(p.getByLabel("Search academy"))
    .fill("independent practice log");
  await expect(p.getByText("independent practice log")).toBeVisible();
  await p.goto("/#/Settings");
  await p.getByLabel("Theme").selectOption("Dark");
  const download = p.waitForEvent("download");
  await p.getByText("Export all").click();
  const file = await (await download).path();
  await p.getByLabel("Theme").selectOption("Light");
  const accepted = p.waitForEvent("dialog").then(dialog => dialog.accept());
  await p.locator("[type=file]").setInputFiles(file);
  await accepted;
  await expect(p.locator(".shell")).toHaveAttribute("data-theme", "Dark");
});
for (const width of [320, 375, 768, 1024, 1440])
  test("width " + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 900 });
    await p.goto("/");
    await expect(p.getByText("Learning dashboard")).toBeVisible();
    await p.screenshot({ path: "view" + width + ".png" });
    if (width < 951) {
      await p.getByLabel("Open navigation").click();
      await p.locator("aside").getByText("Roadmap").click();
    }
    for (const route of [
      "Dashboard",
      "Lesson/1",
      "Lesson/120",
      "Settings",
      "Career",
      "DSA",
      "Projects",
      "Analytics",
    ]) {
      await p.goto("/#/" + route);
      await expect(p.locator("h1")).toBeVisible();
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        route,
      ).toBeLessThanOrEqual(width);
    }
  });
test("dashboard accessibility", async ({ page }) => {
  await page.goto("/");
  await page.waitForSelector(".hero");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((x) => [x.id, x.nodes.map((n) => n.target)]),
  ).toEqual([]);
});
test("offline lesson", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForSelector(".hero");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await page.waitForSelector(".hero");
  await context.setOffline(true);
  await page.goto("/#/Lesson/88");
  await expect(page.getByText("What is a cache stampede?")).toBeVisible();
  await page.locator("textarea").fill("offline note");
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect(page.locator(".save")).toContainText("Saved locally");
  await page.reload();
  await expect(page.locator("textarea")).toHaveValue("offline note");
});
