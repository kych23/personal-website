import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DESKTOP, PAGES } from "./pages";

test.use({ viewport: DESKTOP });

// WCAG 2.1 A and AA, which includes text contrast (4.5:1 body, 3:1 large).
const WCAG_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of PAGES) {
    test(`${path} has no axe violations in ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute(
        "data-theme",
        colorScheme,
      );

      // Scan the settled page: mid-animation text (the Home blur-in) is
      // partly transparent and would fail contrast for the wrong reason.
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .every((animation) => animation.playState === "finished"),
      );

      const { violations } = await new AxeBuilder({ page })
        .withTags(WCAG_AA)
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}
