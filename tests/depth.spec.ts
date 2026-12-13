import { test, expect } from "@playwright/test";
test("topic scenario, code reasoning and combined search", async ({
  page: p,
}) => {
  await p.goto("/#/Concept/3/0");
  await p.getByText("Compare your approach").click();
  await expect(p.locator("main")).toContainText("deque.popleft");
  await p.getByText("Expected output and reasoning").click();
  await expect(p.getByText(/Lowercasing and removing/)).toBeVisible();
  await p.getByLabel("Search academy").fill("deque.popleft");
  await p.locator("academy-search select").first().selectOption("Python");
  await p.locator("academy-search").getByText("Lists", { exact: true }).click();
  await expect(p).toHaveURL(/Concept\/3\/0/);
  await p.getByLabel("Search academy").fill("Angular data table");
  await p
    .locator("academy-search")
    .getByText("Angular data table", { exact: true })
    .click();
  await expect(p.locator(".machine details[open]")).toHaveCount(1);
});
test("readiness evidence, lab corrections and milestone links", async ({
  page: p,
}) => {
  await p.goto("/#/Assessments/28");
  await p.getByText(/Readiness evidence/).click();
  await p.locator("article select").first().selectOption("Independent");
  await p.getByLabel("Evidence", { exact: true }).first().fill("Built the API");
  await p.goto("/#/Analytics");
  await p
    .locator("summary")
    .filter({ hasText: "Concept understanding" })
    .click();
  await expect(p.getByText("Built the API")).toBeVisible();
  await p.goto("/#/Lab/7");
  await p.getByText("Review findings").click();
  await expect(p.getByText("Correction sketch")).toBeVisible();
  await p
    .getByLabel("Search academy")
    .fill("Controlled read-only tool workflow");
  await p
    .locator("academy-search")
    .getByText("Controlled read-only tool workflow", { exact: true })
    .click();
  await expect(p.locator("main>details[open]")).toHaveCount(1);
});
