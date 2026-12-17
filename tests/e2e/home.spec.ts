import { expect, test, type Page } from "@playwright/test";
import { DESKTOP, PHONE, tabTo } from "./pages";

const STATEMENT =
  "I’m Kyle Chu, a computer science student at Cornell building backend services and applied AI.";

// Words outside "backend services" and "applied AI".
const PLAIN_WORDS = STATEMENT.split(" ").length - 4;

const hero = (page: Page) => page.getByRole("main").locator("[data-hero]");
const headshot = (page: Page) => hero(page).getByRole("img");
const statement = (page: Page) =>
  page.getByRole("heading", { level: 1, name: STATEMENT });
const selectedWork = (page: Page) =>
  page.getByRole("region", { name: "Selected work" });

test.describe("on desktop", () => {
  test.use({ viewport: DESKTOP });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("headshot is a 140px square with alt text, served as AVIF or WebP", async ({
    page,
  }) => {
    await expect(headshot(page)).toHaveAttribute("alt", /Kyle Chu/);
    const box = await headshot(page).boundingBox();
    expect(box).toMatchObject({ width: 140, height: 140 });
    await expect(
      hero(page).locator('picture source[type="image/avif"]'),
    ).toHaveCount(1);
  });

  test("headshot is forest duotone, full color on hover and keyboard focus", async ({
    page,
  }) => {
    const filter = () =>
      headshot(page).evaluate((img) => getComputedStyle(img).filter);
    expect(await filter()).toContain("grayscale(1)");

    await headshot(page).hover();
    await expect.poll(filter).toBe("none");

    await page.mouse.move(0, 0);
    await expect.poll(filter).toContain("grayscale(1)");
    await tabTo(page, hero(page).getByRole("link", { name: /about/i }));
    await expect.poll(filter).toBe("none");
  });

  test("statement is one labeled serif heading revealed word by word", async ({
    page,
  }) => {
    const h1 = statement(page);
    await expect(h1).toBeVisible();
    expect(
      await h1.evaluate((el) => getComputedStyle(el).fontFamily),
    ).toContain("Noto Serif Display");

    // Every word outside the two links blurs in; the links stay sharp.
    const words = h1.locator("[data-word]");
    const delays = await words.evaluateAll((spans) =>
      spans.map((span) => getComputedStyle(span).animationDelay),
    );
    expect(delays.length).toBe(PLAIN_WORDS);
    expect(delays.slice(0, 3)).toEqual(["0s", "0.07s", "0.14s"]);
    expect(
      await words
        .first()
        .evaluate((s) => getComputedStyle(s).animationDuration),
    ).toBe("0.6s");

    // Plain words are hidden from screen readers; the heading's label speaks.
    const hidden = await h1.locator('[data-word][aria-hidden="true"]').count();
    expect(hidden).toBeGreaterThan(0);
  });

  test("statement links to the AWS role and the Statline case study", async ({
    page,
  }) => {
    await expect(
      statement(page).getByRole("link", { name: "backend services" }),
    ).toHaveAttribute("href", "/experience#aws");
    await expect(
      statement(page).getByRole("link", { name: "applied AI" }),
    ).toHaveAttribute("href", "/projects/statline");
  });

  test("Now card shows a NOW label and one line of status", async ({
    page,
  }) => {
    const card = page.getByRole("main").locator("[data-now]");
    const label = card.getByText(/^NOW · [A-Z]{3} \d{4}$/);
    await expect(label).toBeVisible();
    expect(
      await label.evaluate((el) => getComputedStyle(el).fontFamily),
    ).toContain("JetBrains Mono");
    await expect(card).toContainText("looking for new-grad roles");
  });

  test("View work and Résumé buttons", async ({ page }) => {
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "View work" })).toHaveAttribute(
      "href",
      "/projects",
    );
    await expect(main.getByRole("link", { name: /^Résumé/ })).toHaveAttribute(
      "href",
      "/Kyle_Chu_Resume.pdf",
    );
  });

  test("Statline and LoRA cards sit 2 across, without images until artifacts exist", async ({
    page,
  }) => {
    const cards = selectedWork(page).getByRole("article");
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0).getByRole("heading")).toHaveText("Statline");
    await expect(cards.nth(1).getByRole("heading")).toHaveText(
      "LoRA, reimplemented",
    );

    const [a, b] = await Promise.all([
      cards.nth(0).boundingBox(),
      cards.nth(1).boundingBox(),
    ]);
    expect(a!.y).toBe(b!.y);
    expect(b!.x).toBeGreaterThan(a!.x + a!.width);

    await expect(cards.getByRole("img")).toHaveCount(0);
    await expect(
      cards.nth(0).getByRole("link", { name: /case study/i }),
    ).toHaveAttribute("href", "/projects/statline");
    await expect(
      cards.nth(0).getByRole("link", { name: /source on github/i }),
    ).toHaveAttribute("href", "https://github.com/kych23/statline");
  });

  test("experience preview links to Experience", async ({ page }) => {
    const preview = page.getByRole("region", { name: "Experience" });
    await expect(preview).toContainText("Amazon Web Services");
    await expect(
      preview.getByRole("link", { name: /all experience/i }),
    ).toHaveAttribute("href", "/experience");
  });

  test("Home ships no React islands", async ({ page }) => {
    await expect(page.locator("astro-island")).toHaveCount(0);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("headshot stacks above the statement at 96px", async ({ page }) => {
    await page.goto("/");
    const photo = await headshot(page).boundingBox();
    const text = await statement(page).boundingBox();
    expect(photo).toMatchObject({ width: 96, height: 96 });
    expect(text!.y).toBeGreaterThanOrEqual(photo!.y + photo!.height);
  });

  test("project cards stack in one column", async ({ page }) => {
    await page.goto("/");
    const cards = selectedWork(page).getByRole("article");
    const [a, b] = await Promise.all([
      cards.nth(0).boundingBox(),
      cards.nth(1).boundingBox(),
    ]);
    expect(b!.y).toBeGreaterThanOrEqual(a!.y + a!.height);
  });
});

test("reduced motion shows the statement without animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const names = await statement(page)
    .locator("[data-word]")
    .evaluateAll((spans) =>
      spans.map((span) => getComputedStyle(span).animationName),
    );
  expect(new Set(names)).toEqual(new Set(["none"]));
});
