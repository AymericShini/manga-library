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
  await page.getByLabel("Display name").fill("x".repeat(41));
  await page.getByRole("button", { name: "Send request" }).click();
  const email = page.getByLabel("Email");
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription("Error: Enter a valid email, such as name@example.com.");
  await expect(page.getByText("Error: Enter a display name of up to 40 characters.")).toBeVisible();
  await fitsScreen(page);
  await noViolations(page);
});

test("sending with required fields empty marks each one and sends nothing", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/sign-up")) sent.push(request.method());
  });
  await page.goto("/sign-up");
  await page.getByRole("button", { name: "Send request" }).click();
  const email = page.getByLabel("Email");
  const name = page.getByLabel("Display name");
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription("Error: Enter your email.");
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription(/Error: Enter a display name\.$/);
  await expect(email).toHaveCSS(
    "border-top-color",
    await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--color-error)";
      document.body.append(probe);
      return getComputedStyle(probe).color;
    }),
  );
  await expect(page.getByLabel("Note for the admin (optional)")).not.toHaveAttribute("aria-invalid", "true");
  expect(sent).toEqual([]);
  await email.fill("ana@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
  await noViolations(page);
});

test("leaving a required field empty marks it at once, even with nothing typed", async ({ page }) => {
  await page.goto("/sign-up");
  const email = page.getByLabel("Email");
  await email.focus();
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
  await page.keyboard.press("Tab");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription("Error: Enter your email.");
  await expect(page.getByText("Email: Error: Enter your email.")).toBeAttached();
  await expect(page.getByLabel("Display name")).not.toHaveAttribute("aria-invalid", "true");
});

test("a server error is not blamed on the connection", async ({ page }) => {
  await page.route("**/api/sign-up", (route) => route.fulfill({ status: 502, body: "Bad Gateway" }));
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Display name").fill("Ana");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Error: Your request could not be saved. Try again in a few minutes.",
  );
  await expect(page.getByLabel("Email")).toHaveValue("ana@example.com");
});

test("an unreachable server is blamed on the connection", async ({ page }) => {
  await page.route("**/api/sign-up", (route) => route.abort("internetdisconnected"));
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Display name").fill("Ana");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("alert")).toHaveText(
    "Error: Your request could not be sent. Check your connection, then try again.",
  );
});

test("emptying a field that had a format error asks for a value instead", async ({ page }) => {
  await page.goto("/sign-up");
  const email = page.getByLabel("Email");
  await email.fill("not-an-email");
  await page.getByLabel("Display name").fill("Ana");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(email).toHaveAccessibleDescription("Error: Enter a valid email, such as name@example.com.");
  await email.fill("");
  await page.keyboard.press("Tab");
  await expect(email).toHaveAccessibleDescription("Error: Enter your email.");
});

test("an error fixed before it is announced is never announced", async ({ page }) => {
  await page.goto("/sign-up");
  const email = page.getByLabel("Email");
  await email.focus();
  await page.keyboard.press("Tab");
  await email.fill("ana@example.com");
  await page.waitForTimeout(800);
  await expect(page.locator('[aria-live="polite"]')).toHaveText("");
});
