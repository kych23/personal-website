import { expect, test, type Page } from "@playwright/test";
import { THEME_STORAGE_KEY } from "../../src/lib/theme";
import { DESKTOP } from "./pages";

test.use({ viewport: DESKTOP });

// Page backgrounds from the PRD palette: #F9F8F6 (light), #1A1917 (dark).
const LIGHT_PAGE = "rgb(249, 248, 246)";
const DARK_PAGE = "rgb(26, 25, 23)";

const themeToggle = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: "Dark theme" });

const pageBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

const storedTheme = (page: Page) =>
  page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY);

// Device changes reach the page as an async "change" event, and the browser
// skips the event if the setting flips back before it next checks. Wait for
// the event itself; the site's own listener was added first, so it has run.
async function setDevice(page: Page, colorScheme: "light" | "dark") {
  await page.evaluate(() => {
    (window as unknown as { deviceChanged?: Promise<void> }).deviceChanged =
      new Promise((resolve) =>
        matchMedia("(prefers-color-scheme: dark)").addEventListener(
          "change",
          () => resolve(),
          { once: true },
        ),
      );
  });
  await page.emulateMedia({ colorScheme });
  await page.evaluate(
    () =>
      (window as unknown as { deviceChanged?: Promise<void> }).deviceChanged,
  );
}

test.describe("following the device", () => {
  test("light by default on a light device", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    expect(await pageBackground(page)).toBe(LIGHT_PAGE);
  });

  test("dark on a dark device", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    expect(await pageBackground(page)).toBe(DARK_PAGE);
  });

  test("follows a device change while the page is open", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => pageBackground(page)).toBe(DARK_PAGE);
  });
});

test.describe("the toggle", () => {
  test("is a labeled button that reports whether dark is on", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const toggle = themeToggle(page);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  test("overrides the device and is remembered across pages", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await themeToggle(page).click();
    expect(await pageBackground(page)).toBe(DARK_PAGE);

    await page.goto("/contact");
    expect(await pageBackground(page)).toBe(DARK_PAGE);
    await expect(themeToggle(page)).toHaveAttribute("aria-pressed", "true");
  });

  test("an override survives a device change", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await themeToggle(page).click();
    await setDevice(page, "dark");
    await setDevice(page, "light");
    expect(await pageBackground(page)).toBe(DARK_PAGE);
  });

  test("toggling back to the device setting clears the override", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    const toggle = themeToggle(page);

    await toggle.click();
    expect(await pageBackground(page)).toBe(LIGHT_PAGE);
    expect(await storedTheme(page)).toBe("light");

    await toggle.click();
    expect(await pageBackground(page)).toBe(DARK_PAGE);
    expect(await storedTheme(page)).toBeNull();

    // With no override, the site follows the device again.
    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(() => pageBackground(page)).toBe(LIGHT_PAGE);
  });
});

test.describe("no theme flash", () => {
  // Record the theme at the moment <body> is inserted, before anything in it
  // can paint. If it is already set, the first frame uses the right colors.
  async function themeWhenBodyAppears(page: Page) {
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        observer.disconnect();
        (window as unknown as { themeAtBody?: string }).themeAtBody =
          document.documentElement.dataset.theme;
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/");
    return page.evaluate(
      () => (window as unknown as { themeAtBody?: string }).themeAtBody,
    );
  }

  test("a dark device gets dark before the body renders", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await themeWhenBodyAppears(page)).toBe("dark");
  });

  test("a stored override applies before the body renders", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.addInitScript(
      (key) => localStorage.setItem(key, "dark"),
      THEME_STORAGE_KEY,
    );
    expect(await themeWhenBodyAppears(page)).toBe("dark");
  });
});
