import { test, expect, Page } from "@playwright/test";
test.use({ serviceWorkers: "block" });
test("private sync between devices and safe retry", async ({
  browser,
  page,
}) => {
  test.setTimeout(60000);
  let content = Buffer.from('{"version":1,"data":{}}').toString("base64");
  let writes = 0,
    privateRepo = true,
    stale = false;
  async function connect(p: Page) {
    await p.route("https://api.github.com/**", async (route) => {
      const req = route.request();
      if (req.method() === "PUT") {
        if (stale) return route.fulfill({ status: 409, json: {} });
        expect(req.postDataJSON().sha).toEqual("a".repeat(40));
        content = req.postDataJSON().content;
        writes++;
        return route.fulfill({ json: {} });
      }
      return route.fulfill({
        json: req.url().endsWith("learning.json")
          ? {
              type: "file",
              sha: "a".repeat(40),
              encoding: "base64",
              size: content.length,
              content,
            }
          : { private: privateRepo, id: 1495227806 },
      });
    });
    await p.goto("/#/Settings");
    await p.getByLabel("GitHub sync token").fill("github_pat_fixture");
    p.once("dialog", (d) => d.accept());
    await p.getByText("Connect and sync", { exact: true }).click();
  }
  const mobile = await browser.newPage({
    baseURL: "http://127.0.0.1:4173",
    serviceWorkers: "block",
    viewport: { width: 375, height: 812 },
  });
  try {
    await page.goto("/#/Concept/1/0");
    await page.locator("textarea").fill("first ₹");
    await connect(page);
    await expect(
      page.getByText("Synced with GitHub", { exact: true }),
    ).toBeVisible();
    expect(writes).toBe(1);
    await connect(mobile);
    await expect(
      mobile.getByText("Synced with GitHub", { exact: true }),
    ).toBeVisible();
    await mobile.goto("/#/Concept/1/0");
    await expect(mobile.locator("textarea")).toHaveValue("first ₹");
    await mobile.locator("textarea").fill("second");
    await mobile.goto("/#/Settings");
    stale = true;
    await mobile.getByText("Sync now", { exact: true }).click();
    await expect(mobile.getByText(/Another update occurred/)).toBeVisible();
    stale = false;
    await mobile.getByText("Sync now", { exact: true }).click();
    await expect(
      mobile.getByText("Synced with GitHub", { exact: true }),
    ).toBeVisible();
    await page.getByText("Sync now", { exact: true }).click();
    await expect(page.getByText("Sync now", { exact: true })).toBeEnabled();
    await page.goto("/#/Concept/1/0");
    await expect(page.locator("textarea")).toHaveValue("second");
    privateRepo = false;
    await page.goto("/#/Settings");
    await page.getByText("Sync now", { exact: true }).click();
    await expect(page.getByText(/not the expected private/)).toBeVisible();
    expect(writes).toBe(2);
    await page.reload();
    await expect(page.getByLabel("GitHub sync token")).toHaveValue("");
    await page.goto("/#/Today");
    await expect(page.getByText(/GitHub disconnected/)).toBeVisible();
  } finally {
    await mobile.close();
  }
});
