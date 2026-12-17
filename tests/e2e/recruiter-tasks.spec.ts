import { expect, test, type Page } from "@playwright/test";
import { DEVICES, PAGES, tabTo } from "./pages";

// PRD Tasks 2 and 3, and Task 7: the same two tasks on a phone and with the
// keyboard only.
const resumeLink = (page: Page) =>
  page.getByRole("banner").getByRole("link", { name: /résumé/i });
const emailLink = (page: Page) =>
  page
    .locator('a[href="mailto:kyleghchu@gmail.com"]')
    .filter({ visible: true });
const linkedinLink = (page: Page) =>
  page
    .locator('a[href="https://www.linkedin.com/in/kych2204/"]')
    .filter({ visible: true });

// Headless Chromium downloads PDFs instead of rendering them, so check the two
// halves separately: activating the link opens a new tab, and the link target
// is served as a PDF.
async function expectResumeOpens(page: Page, activate: () => Promise<void>) {
  // Fails with a timeout if no new tab opens.
  await Promise.all([page.waitForEvent("popup"), activate()]);

  const href = await resumeLink(page).getAttribute("href");
  expect(href).toMatch(/\/Kyle_Chu_Resume\.pdf$/);
  const response = await page.request.get(href!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
}

for (const [device, viewport] of DEVICES) {
  test.describe(`on ${device}`, () => {
    test.use({ viewport });

    for (const path of PAGES) {
      test.describe(`from ${path}`, () => {
        test("Task 2: one click on Résumé opens the PDF in a new tab", async ({
          page,
        }) => {
          await page.goto(path);
          await expectResumeOpens(page, () => resumeLink(page).click());
        });

        test("Task 3: email and LinkedIn are each one click away", async ({
          page,
        }) => {
          await page.goto(path);
          for (const link of [
            emailLink(page).first(),
            linkedinLink(page).first(),
          ]) {
            await link.scrollIntoViewIfNeeded();
            await expect(link).toBeVisible();
            await expect(link).toHaveAccessibleName(/.+/);
          }
        });

        test("Task 7: Résumé opens with the keyboard only", async ({
          page,
        }) => {
          await page.goto(path);
          await tabTo(page, resumeLink(page));
          await expectResumeOpens(page, () => page.keyboard.press("Enter"));
        });

        test("Task 7: email and LinkedIn are reachable with the keyboard only", async ({
          page,
        }) => {
          await page.goto(path);
          await tabTo(page, emailLink(page).first());
          await expect(emailLink(page).first()).toBeInViewport();
          await page.goto(path);
          await tabTo(page, linkedinLink(page).first());
          await expect(linkedinLink(page).first()).toBeInViewport();
        });
      });
    }
  });
}
