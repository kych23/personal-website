import { expect, test } from "@playwright/test";
import { DESKTOP, PAGES } from "./pages";

test.use({ viewport: DESKTOP });

for (const path of PAGES) {
  test.describe(`from ${path}`, () => {
    test("Task 2: one click on Résumé opens the PDF in a new tab", async ({
      page,
    }) => {
      await page.goto(path);
      const resume = page
        .getByRole("banner")
        .getByRole("link", { name: /résumé/i });

      // Headless Chromium downloads PDFs instead of rendering them, so check
      // the two halves separately: the click opens a new tab, and the link
      // target is served as a PDF.
      const [newTab] = await Promise.all([
        page.waitForEvent("popup"),
        resume.click(),
      ]);
      expect(newTab).toBeTruthy();

      const href = await resume.getAttribute("href");
      expect(href).toMatch(/\/Kyle_Chu_Resume\.pdf$/);
      const response = await page.request.get(href!);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
    });

    test("Task 3: email and LinkedIn are each one click away", async ({
      page,
    }) => {
      await page.goto(path);

      const email = page.locator('a[href="mailto:kyleghchu@gmail.com"]');
      const linkedin = page.locator(
        'a[href="https://www.linkedin.com/in/kych2204/"]',
      );
      for (const link of [email.first(), linkedin.first()]) {
        await link.scrollIntoViewIfNeeded();
        await expect(link).toBeVisible();
        await expect(link).toHaveAccessibleName(/.+/);
      }
    });
  });
}
