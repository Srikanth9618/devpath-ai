import { expect, test } from "@playwright/test";
test("guided recall retains independent answers on the final day", async ({
  page,
}) => {
  await page.goto("/#/Guided/120/0");
  await page.getByRole("button", { name: "Recall", exact: true }).click();
  const answer = page.getByLabel("Your answer or implementation evidence");
  const compare = page.getByRole("button", { name: "Compare with reference" });
  await expect(compare).toBeDisabled();
  await answer.fill("My independent explanation");
  await expect(page.locator(".save")).toHaveText("Saved locally");
  await compare.click();
  await page.reload();
  await page.getByRole("button", { name: "Recall", exact: true }).click();
  await expect(answer).toHaveValue("My independent explanation");
});
