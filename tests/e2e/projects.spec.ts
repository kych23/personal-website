import { test, expect, type Page } from "@playwright/test";
import { DESKTOP } from "./pages";

const OTHER = [
  "Syllaparse",
  "Video Game Reviews Analysis",
  "Sentiment Text Analysis",
  "Latte Link",
];

const featured = (page: Page) =>
  page.getByRole("region", { name: "Project breakdowns" });
const others = (page: Page) =>
  page
    .getByRole("region", { name: "Other projects" })
    .locator("li[data-project]");
const other = (page: Page, title: string) =>
  others(page).filter({ has: page.getByRole("heading", { name: title }) });

test.use({ viewport: DESKTOP });
test.beforeEach(async ({ page }) => {
  await page.goto("/projects");
});

test("featured cards come first: Statline, then LoRA", async ({ page }) => {
  const cards = featured(page).locator("article");
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0).getByRole("heading")).toHaveText("Statline");
  await expect(cards.nth(1).getByRole("heading")).toHaveText(
    "LoRA, reimplemented",
  );
  // The same card as Home: lift on hover, and named links.
  await expect(cards.first()).toHaveClass(/card-lift/);
  await expect(
    cards
      .first()
      .getByRole("link", { name: /^Project Breakdown ?: Statline$/ }),
  ).toHaveAttribute("href", "/projects/statline");

  const otherBox = (await page
    .getByRole("region", { name: "Other projects" })
    .boundingBox())!;
  const lastCard = (await cards.last().boundingBox())!;
  expect(otherBox.y).toBeGreaterThan(lastCard.y + lastCard.height);
});

test("other projects list in order, each with an outcome and mono stack", async ({
  page,
}) => {
  await expect(others(page)).toHaveCount(OTHER.length);
  const titles = await others(page).getByRole("heading").allTextContents();
  expect(titles.map((t) => t.trim())).toEqual(OTHER);
  for (const title of OTHER) {
    await expect(other(page, title).locator("[data-outcome]")).not.toBeEmpty();
    const stack = other(page, title).locator("[data-stack]");
    await expect(stack).not.toBeEmpty();
    await expect(stack).toHaveCSS("font-family", /JetBrains Mono/);
  }
});

test("only Syllaparse is tagged, as Prototype · Team", async ({ page }) => {
  await expect(others(page).locator("[data-tag]")).toHaveCount(1);
  await expect(other(page, "Syllaparse").locator("[data-tag]")).toHaveText(
    "Prototype · Team",
  );
});

test("Syllaparse lists the stack its repo uses", async ({ page }) => {
  await expect(other(page, "Syllaparse").locator("[data-stack]")).toHaveText(
    "Next.js · FastAPI · PostgreSQL · GPT-5 mini",
  );
});

test("team projects say so; the solo one doesn't", async ({ page }) => {
  await expect(other(page, "Syllaparse").locator("[data-team]")).toContainText(
    "Team of 2",
  );
  await expect(
    other(page, "Sentiment Text Analysis").locator("[data-team]"),
  ).toContainText("Team of 3");
  await expect(other(page, "Latte Link").locator("[data-team]")).toContainText(
    "one other",
  );
  await expect(
    other(page, "Video Game Reviews Analysis").locator(
      "[data-team], [data-tag]",
    ),
  ).toHaveCount(0);
});

test("each source link names its destination and project", async ({ page }) => {
  for (const title of OTHER) {
    const link = other(page, title).getByRole("link", {
      name: new RegExp(`^GitHub ?: ${title}`),
    });
    await expect(link).toHaveAttribute("href", /^https:\/\/github\.com\//);
  }
});

test("every link on the page has a distinct, descriptive name", async ({
  page,
}) => {
  const names = (
    await page
      .locator("main")
      .getByRole("link")
      .evaluateAll((links) =>
        links.map((link) =>
          (link as HTMLElement).innerText.replace(/\s+/g, " "),
        ),
      )
  ).map((name) => name.trim());
  expect(new Set(names).size).toBe(names.length);
  for (const name of names) {
    expect(name).not.toMatch(/^(GitHub|Source|Link|here)$/i);
  }
});

test("CUDorms is not shown", async ({ page }) => {
  await expect(page.locator("main")).not.toContainText("CUDorms");
});
