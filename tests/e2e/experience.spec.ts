import { test, expect, type Page } from "@playwright/test";
import { DESKTOP, DEVICES, PAGES, PHONE } from "./pages";

// Ids double as the anchors other pages link to (Home links to #aws).
const ROLE_IDS = ["aws", "cs-4670-ta", "nonlinear", "pi-delta-psi", "igem"];

const roles = (page: Page) => page.locator("[data-role]");
const role = (page: Page, id: string) => page.locator(`[data-role]#${id}`);

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto("/experience");
  });

  test("roles run newest first, each with its anchor", async ({ page }) => {
    await expect(roles(page)).toHaveCount(ROLE_IDS.length);
    const ids = await roles(page).evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual(ROLE_IDS);
  });

  test("every role tells problem, build and result, then stack tags", async ({
    page,
  }) => {
    for (const id of ROLE_IDS) {
      const entry = role(page, id);
      await expect(entry.getByRole("heading", { level: 2 })).toHaveCSS(
        "font-family",
        /Noto Serif Display/,
      );
      for (const label of ["The problem", "What I built", "Result"]) {
        const term = entry.locator("dt", { hasText: label });
        await expect(term).toHaveCSS("font-family", /JetBrains Mono/);
        await expect(term.locator("+ dd")).not.toBeEmpty();
      }
      const tags = entry.getByRole("list", { name: "Stack" }).locator("li");
      expect(await tags.count()).toBeGreaterThan(0);
      await expect(tags.first()).toHaveCSS("font-family", /JetBrains Mono/);
    }
  });

  test("the Amazon result shows the cleared figures in forest serif", async ({
    page,
  }) => {
    const figures = role(page, "aws").locator("[data-figure]");
    await expect(figures).toHaveCount(2);
    await expect(figures.nth(0)).toHaveText(/70%\s*less manual review/);
    await expect(figures.nth(1)).toHaveText(
      /88%\s*of employee sessions caught with zero false matches/,
    );
    const value = figures.first().locator("[data-figure-value]");
    await expect(value).toHaveCSS("font-family", /Noto Serif Display/);
    await expect(value).toHaveCSS("color", "rgb(44, 92, 56)");
  });

  test("a role whose figures are unverified shows an outcome sentence", async ({
    page,
  }) => {
    // None of these roles has a Verified fact-ledger row yet.
    for (const id of ["cs-4670-ta", "nonlinear", "pi-delta-psi", "igem"]) {
      const entry = role(page, id);
      await expect(entry.locator("[data-figure]")).toHaveCount(0);
      await expect(entry.locator("[data-outcome]")).not.toBeEmpty();
    }
  });

  test("dates and location sit in mono to the left of each role", async ({
    page,
  }) => {
    for (const id of ROLE_IDS) {
      const entry = role(page, id);
      const when = entry.locator("[data-when]");
      await expect(when).toHaveCSS("font-family", /JetBrains Mono/);
      const whenBox = (await when.boundingBox())!;
      const headingBox = (await entry
        .getByRole("heading", { level: 2 })
        .boundingBox())!;
      expect(whenBox.x + whenBox.width).toBeLessThan(headingBox.x);
    }
    await expect(role(page, "aws").locator("[data-when]")).toContainText(
      "JUN–AUG 2026",
    );
  });

  test("the rail has one dot per role, the newest in forest", async ({
    page,
  }) => {
    const dots = page.locator("[data-role] [data-dot]");
    await expect(dots).toHaveCount(ROLE_IDS.length);
    await expect(dots.first()).toHaveCSS("background-color", "rgb(44, 92, 56)");
    for (let i = 1; i < ROLE_IDS.length; i++) {
      await expect(dots.nth(i)).not.toHaveCSS(
        "background-color",
        "rgb(44, 92, 56)",
      );
    }
  });

  test("education, coursework and skills close the page", async ({ page }) => {
    const education = page.getByRole("region", { name: "Education" });
    await expect(education).toContainText("Cornell University");
    const groups = education.locator("[data-course-group]");
    const labels = await groups
      .locator("[data-course-group-label]")
      .allTextContents();
    expect(labels.map((l) => l.trim())).toEqual([
      "Systems",
      "AI and ML",
      "Foundations",
      "Data and design",
    ]);
    await expect(groups.locator("li")).toHaveCount(16);
    await expect(groups.locator("[data-course-group-label]").first()).toHaveCSS(
      "font-family",
      /JetBrains Mono/,
    );

    await expect(page.getByRole("region", { name: "Skills" })).toContainText(
      "Kotlin",
    );
    // Both come after the last role.
    const lastRole = (await roles(page).last().boundingBox())!;
    const educationBox = (await education.boundingBox())!;
    expect(educationBox.y).toBeGreaterThan(lastRole.y + lastRole.height);
  });

  test("reflections are not built yet", async ({ page }) => {
    await expect(page.getByRole("button", { name: /reflection/i })).toHaveCount(
      0,
    );
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("dates move above each role", async ({ page }) => {
    await page.goto("/experience");
    for (const id of ROLE_IDS) {
      const entry = role(page, id);
      const whenBox = (await entry.locator("[data-when]").boundingBox())!;
      const headingBox = (await entry
        .getByRole("heading", { level: 2 })
        .boundingBox())!;
      expect(whenBox.y + whenBox.height).toBeLessThanOrEqual(headingBox.y);
    }
  });
});

for (const [device, viewport] of DEVICES) {
  test(`Home's "backend services" link lands on the AWS role (${device})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("link", { name: "backend services" }).click();
    await expect(page).toHaveURL(/\/experience#aws$/);

    const heading = role(page, "aws").getByRole("heading", { level: 2 });
    await expect(heading).toBeInViewport();
    const header = (await page.locator("header").first().boundingBox())!;
    const headingBox = (await heading.boundingBox())!;
    expect(headingBox.y).toBeGreaterThanOrEqual(header.y + header.height);
  });
}

// Fact ledger: figures not yet Verified, and AWS details that were never
// cleared, must not reach any page.
const NOT_PUBLIC = [
  "170+",
  "20 person",
  "63%",
  "15+ firms",
  "200%",
  "$4,000",
  "85%",
  "Gold medal",
  "460 teams",
  "290,000",
  "10-minute",
  "450 stores",
];

for (const path of PAGES) {
  test(`${path} publishes no unverified figure`, async ({ page }) => {
    await page.goto(path);
    // A figure's value and label are separate blocks; read them as one line.
    const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    for (const figure of NOT_PUBLIC) expect(text).not.toContain(figure);
  });
}
