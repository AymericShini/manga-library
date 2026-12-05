import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("visitors of the new private list see that there is no public list", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Manga Library" })).toBeVisible();
  await expect(page.getByText("There is no public list here.")).toBeVisible();
  expect(problems).toEqual([]);
});

test("the public page fits the screen without sideways scrolling", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("There is no public list here.")).toBeVisible();
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

test("the public page has no WCAG 2.2 AA violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("There is no public list here.")).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
