import { test, expect } from "@playwright/test";
test("career stage and milestone persist", async ({ page: p }) => {
  await p.goto("/#/Career");
  await p.getByText("Add application").click();
  await p.getByText("New application", { exact: false }).click();
  await p.getByLabel("Company").fill("Example");
  await p.getByLabel("Stage").selectOption("Applied");
  await expect(p.getByLabel("Stage")).toHaveCount(1);
  await p.goto("/#/Projects");
  await p.locator("summary").first().click();
  await p.getByLabel("Measured results").first().fill("one fixture");
  await p.getByText("Toggle complete").first().click();
  await expect(p.locator("summary").first()).toContainText("✓");
  await expect(p.locator(".save")).toHaveText("Saved locally");
  await p.reload();
  await expect(p.locator("summary").first()).toContainText("✓");
  await p.goto("/#/Career");
  await expect(p.getByText("Example · Applied")).toBeVisible();
});
test("replace backup restores original text and strips raw HTML preview", async ({
  page: p,
}) => {
  await p.goto("/#/Lesson/1");
  const note = p.locator("textarea");
  await note.fill("Original **note** <img src=x onerror=alert(1)>");
  await p.getByText("Markdown preview").click();
  await expect(p.locator(".md strong")).toHaveText("note");
  await expect(p.locator(".md img")).toHaveCount(0);
  await p.goto("/#/Settings");
  const download = p.waitForEvent("download");
  await p.getByText("Export all").click();
  const file = await (await download).path();
  await p.goto("/#/Lesson/1");
  await note.fill("New value");
  await p.goto("/#/Settings");
  await p.getByLabel("Import mode").selectOption("Replace");
  const dialog = p.waitForEvent("dialog");
  const upload = p.locator("[type=file]").setInputFiles(file);
  await (await dialog).accept();
  await upload;
  await expect(p.locator(".save")).toHaveText("Saved locally");
  await p.goto("/#/Lesson/1");
  await expect(note).toHaveValue(/Original/);
});
test("timer pause and manual log", async ({ page: p }) => {
  await p.goto("/#/Timer");
  await p.getByLabel("Manual minutes").fill("2");
  await p.getByText("Log time").click();
  await expect(p.getByText(/120 seconds logged/)).toBeVisible();
  await p.getByText("Start timer").click();
  await expect(p.locator("article h2")).not.toHaveText("0 seconds");
  await p.getByText("Pause", { exact: true }).click();
  await expect(p.getByText("Resume")).toBeVisible();
  await expect(p.locator(".save")).toHaveText("Saved locally");
  const time = await p.locator("article h2").innerText();
  await p.reload();
  await expect(p.locator("article h2")).toHaveText(time);
  await p.getByText("Resume").click();
  await p.getByText("Stop & save").click();
  await expect(p.getByText(/2 sessions/)).toBeVisible();
});
test("all weekly bundles and DSA references", async ({ page: p }) => {
  await p.goto("/");
  for (let i = 1; i <= 120; i += 7) {
    await p.goto("/#/DSA/" + i);
    await expect(p.locator("article h2")).toBeVisible();
    await p.getByText("Reference solutions").click();
    await expect(
      p
        .locator("article details[open]")
        .filter({ hasText: "Reference solutions" })
        .locator("pre")
        .first(),
    ).toContainText("def solve");
  }
});
