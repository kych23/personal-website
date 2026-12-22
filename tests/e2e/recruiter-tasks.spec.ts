import { expect, test, type Page } from "@playwright/test";
import { DEVICES, PAGES, tabTo } from "./pages";

// Written out here, not imported, so a wrong path in the site fails the test.
const RESUME_FILE = "Kyle_Chu_SoftwareEngineer_2027_Resume.pdf";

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

async function expectResumeOpens(page: Page, activate: () => Promise<void>) {
  await activate();
  await expect(page).toHaveURL(/\/resume\/?$/);
  await expect(page.locator('object[type="application/pdf"]')).toHaveAttribute(
    "data",
    new RegExp(`^/${RESUME_FILE}`),
  );
}

test("the embedded résumé can be opened separately or downloaded", async ({
  page,
}) => {
  await page.goto("/resume");
  const pdf = `/${RESUME_FILE}`;
  const open = page.getByRole("link", { name: /Open PDF/ });
  await expect(open).toHaveAttribute("href", pdf);
  await expect(open).toHaveAttribute("target", "_blank");
  const response = await page.request.get(pdf);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download PDF" }).click(),
  ]);
  expect(file.suggestedFilename()).toBe(RESUME_FILE);
  expect(await file.failure()).toBeNull();
});

test("Contact and About skip filler, and course tools match the résumé", async ({
  page,
}) => {
  await page.goto("/contact");
  await expect(page.locator("main h1 + ul")).toBeVisible();
  await expect(page.locator("main > p")).toHaveCount(0);
  await page.goto("/about");
  await expect(page.locator("[data-intro] p").last()).toHaveText(
    "Outside of work, I love spending time with friends and pursuing new hobbies.",
  );
  await page.goto("/experience");
  const role = page.locator("#cs-4670-ta");
  await expect(
    role.getByRole("list", { name: "Stack" }).locator("li"),
  ).toHaveText(["Python", "NumPy", "OpenCV", "SciPy"]);
  await expect(role).not.toContainText("PyTorch");
});

for (const [device, viewport] of DEVICES) {
  test.describe(`on ${device}`, () => {
    test.use({ viewport });

    test("download the résumé from Home using only the keyboard", async ({
      page,
    }) => {
      await page.goto("/");
      await tabTo(page, resumeLink(page));
      await expectResumeOpens(page, () => page.keyboard.press("Enter"));
      await tabTo(page, page.getByRole("link", { name: "Download PDF" }));
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        page.keyboard.press("Enter"),
      ]);
      expect(file.suggestedFilename()).toBe(RESUME_FILE);
      expect(await file.failure()).toBeNull();
    });

    for (const path of PAGES) {
      test.describe(`from ${path}`, () => {
        test("Task 2: one click on Résumé opens the embedded PDF in this tab", async ({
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
