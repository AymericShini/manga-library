import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function noViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(wcag).analyze();
  expect(results.violations).toEqual([]);
}

async function fitsScreen(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(message.text());
  });
  return problems;
}

test("the login page offers sign in first, then asking to join", async ({ page }) => {
  const problems = watchConsole(page);
  await page.goto("/login");
  await expect(page.getByRole("heading", { level: 1, name: "Manga Library" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ask to join" })).toBeFocused();
  await fitsScreen(page);
  await noViolations(page);
  expect(problems).toEqual([]);
});

test("sign in says it opens soon and links to asking to join", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sign-in opens soon." })).toBeVisible();
  await fitsScreen(page);
  await noViolations(page);
  await page.getByRole("link", { name: "Ask to join" }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
});

test("a visitor asks to join and is told an admin will review it", async ({ page }, info) => {
  const problems = watchConsole(page);
  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { level: 1, name: "Ask to join" })).toBeVisible();
  await fitsScreen(page);
  await noViolations(page);
  await page.getByLabel("Email").fill(`reader-${info.project.name}@example.com`);
  await page.getByLabel("Display name").fill("Reader");
  await page.getByLabel("Note for the admin (optional)").fill("Hello");
  await expect(page.getByText("5 of 280 characters")).toBeVisible();
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Request sent" })).toBeFocused();
  await expect(page.getByRole("status")).toContainText("An admin will review your request.");
  await noViolations(page);
  expect(problems).toEqual([]);
});

test("asking again with the same email gets the same answer", async ({ page }, info) => {
  for (const email of [`again-${info.project.name}@example.com`, `AGAIN-${info.project.name}@example.com`]) {
    await page.goto("/sign-up");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Display name").fill("Again");
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Request sent" })).toBeVisible();
  }
});

test("wrong fields are named in words and the first one gets focus", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill("not-an-email");
  await page.getByRole("button", { name: "Send request" }).click();
  const email = page.getByLabel("Email");
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription("Error: Enter a valid email, such as name@example.com.");
  await expect(page.getByText("Error: Enter a display name of up to 40 characters.")).toBeVisible();
  await fitsScreen(page);
  await noViolations(page);
});
