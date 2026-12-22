import { expect, test, type Page } from "@playwright/test";
import { DESKTOP, NAV_LABELS, PHONE } from "./pages";

const menuButton = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: "Menu" });
const menuPanel = (page: Page) =>
  page.getByRole("banner").getByRole("navigation", { name: "Menu" });

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("the header is 56px tall", async ({ page }) => {
    await page.goto("/");
    const box = await page.getByRole("banner").boundingBox();
    expect(box?.height).toBe(56);
  });

  test("Menu opens a full-width panel with every page, Résumé and the theme switch", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(menuPanel(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");

    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    const panel = menuPanel(page);
    await expect(panel).toBeVisible();
    expect((await panel.boundingBox())?.width).toBe(PHONE.width);

    for (const label of NAV_LABELS) {
      await expect(panel.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(panel.getByRole("link", { name: /résumé/i })).toBeVisible();
    const themeSwitch = panel.getByRole("button", { name: "Dark theme" });
    await expect(themeSwitch).toBeVisible();
    await themeSwitch.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("the phone menu links to the résumé and contact pages", async ({
    page,
  }) => {
    await page.goto("/");
    for (const label of ["Résumé", "Contact"]) {
      await menuButton(page).click();
      await menuPanel(page).getByRole("link", { name: label }).click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(label);
    }
  });

  test("the current page is marked in the panel", async ({ page }) => {
    await page.goto("/projects");
    await menuButton(page).click();
    await expect(
      menuPanel(page).getByRole("link", { name: "Projects" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("Escape closes the panel and returns focus to Menu", async ({
    page,
  }) => {
    await page.goto("/");
    await menuButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(menuPanel(page)).toBeVisible();

    // Focus moves into the panel in visual order, then Escape brings it back.
    await page.keyboard.press("Tab");
    await expect(
      menuPanel(page).getByRole("link", { name: NAV_LABELS[0] }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menuPanel(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("tabbing past the last item closes the panel", async ({ page }) => {
    await page.goto("/");
    await menuButton(page).click();
    const themeSwitch = menuPanel(page).getByRole("button", {
      name: "Dark theme",
    });
    await themeSwitch.focus();
    await page.keyboard.press("Tab");
    await expect(menuPanel(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  });

  test("Space toggles the panel too", async ({ page }) => {
    await page.goto("/");
    await menuButton(page).focus();
    await page.keyboard.press("Space");
    await expect(menuPanel(page)).toBeVisible();
    await page.keyboard.press("Space");
    await expect(menuPanel(page)).toBeHidden();
  });

  test("clicking outside closes the panel", async ({ page }) => {
    await page.goto("/");
    await menuButton(page).click();
    // Near the bottom of the screen, well below the open panel.
    await page.mouse.click(PHONE.width / 2, PHONE.height - 20);
    await expect(menuPanel(page)).toBeHidden();
  });
});

test("desktop shows the nav inline, with no Menu button", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/");
  await expect(menuButton(page)).toBeHidden();
  for (const label of NAV_LABELS) {
    await expect(
      page.getByRole("banner").getByRole("link", { name: label }),
    ).toBeVisible();
  }
});
