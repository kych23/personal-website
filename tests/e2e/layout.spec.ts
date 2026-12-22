import { expect, test } from "@playwright/test";
import { PAGES } from "./pages";

// Widths from the PRD quality checklist.
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 1366, height: 768 },
  { width: 1512, height: 982 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    for (const path of PAGES) {
      test(`${path} has no horizontal scroll`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
      });
    }
  });
}
