import { test, expect } from "@playwright/test";
test.use({ serviceWorkers: "block" });
test("only public day text is sent and another visitor can read it", async ({
  page,
  context,
}) => {
  let payload: Record<string, string> = {};
  let updates = 0;
  await context.route(
    "https://api.github.com/repos/Srikanth9618/devpath-quick-notes/**",
    async (route) => {
      const req = route.request();
      if (req.method() === "PUT") {
        payload = JSON.parse(
          Buffer.from(req.postDataJSON().content, "base64").toString(),
        );
        updates++;
        return route.fulfill({ json: { content: { sha: "new" } } });
      }
      return route.fulfill({
        json: {
          encoding: "base64",
          sha: "old",
          size: 40,
          content: Buffer.from(JSON.stringify(payload)).toString("base64"),
        },
      });
    },
  );
  await page.goto("/#/Lesson/1");
  await page.locator("textarea").fill("keep private");
  await page.goto("/#/Settings");
  await page
    .getByLabel("Public notes publisher token")
    .fill("github_pat_fixture");
  page.once("dialog", (d) => d.accept());
  await page.getByText("Enable public editing").click();
  await page.goto("/#/Lesson/1");
  await page.getByLabel(/Public text/).fill("today ₹");
  await page.getByText("Publish now", { exact: true }).click();
  await expect(page.getByText("Published to everyone")).toBeVisible();
  expect(payload).toEqual({ "1": "today ₹" });
  const visitor = await context.newPage();
  await visitor.goto("/#/Lesson/1");
  await expect(visitor.getByText("today ₹", { exact: true })).toBeVisible();
  await expect(visitor.getByText("Publish now")).toHaveCount(0);
  expect(updates).toBe(1);
});
