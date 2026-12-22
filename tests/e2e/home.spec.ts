import { expect, test, type Page } from "@playwright/test";
import { DESKTOP, PHONE } from "./pages";

const STATEMENT =
  "I’m Kyle Chu, a computer science student at Cornell interested in building reliable backend systems and AI products/platforms.";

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

  test("headshot is a 192px square with alt text, served as AVIF or WebP", async ({
    page,
  }) => {
    await expect(headshot(page)).toHaveAttribute("alt", /Kyle Chu/);
    const box = await headshot(page).boundingBox();
    expect(box).toMatchObject({ width: 192, height: 192 });
    await expect(
      hero(page).locator('picture source[type="image/avif"]'),
    ).toHaveCount(1);
  });

  test("headshot is sharp on a high-resolution screen", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: DESKTOP,
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.goto("/");
    // The file the browser picked, not naturalWidth, which srcset scales.
    const file = await headshot(page).evaluate(
      async (img: HTMLImageElement) => {
        await img.decode();
        const blob = await (await fetch(img.currentSrc)).blob();
        return {
          width: (await createImageBitmap(blob)).width,
          size: blob.size,
        };
      },
    );
    expect(file.width).toBeGreaterThanOrEqual(192 * 2);
    // Default compression (3 KB) smeared the hair and skin.
    expect(file.size).toBeGreaterThan(6_000);
    await context.close();
  });

  test("portrait stays in full color without transitions", async ({ page }) => {
    const filter = () =>
      headshot(page).evaluate((img) => getComputedStyle(img).filter);
    await expect(headshot(page)).toHaveCSS("transition-duration", "0s");
    expect(await filter()).toBe("none");

    await headshot(page).hover();
    await expect.poll(filter).toBe("none");

    await expect(hero(page).locator("a:has(img)")).toHaveCount(0);
    await headshot(page).click();
    await expect(page).toHaveURL("/");
  });

  test("statement is one labeled serif heading revealed word by word", async ({
    page,
  }) => {
    const h1 = statement(page);
    await expect(h1).toBeVisible();
    expect(
      await h1.evaluate((el) => getComputedStyle(el).fontFamily),
    ).toContain("Noto Serif Display");

    await expect(h1).toHaveText(STATEMENT);
    await expect(h1.getByText("Kyle", { exact: true })).toHaveCSS(
      "font-weight",
      "700",
    );
    const words = h1.locator("[data-word]");
    const delays = await words.evaluateAll((spans) =>
      spans.map((span) => getComputedStyle(span).animationDelay),
    );
    expect(delays).toEqual(STATEMENT.split(" ").map((_, i) => `${i / 20}s`));
    expect(
      await words
        .first()
        .evaluate((s) => getComputedStyle(s).animationDuration),
    ).toBe("0.6s");

    // Plain words are hidden from screen readers; the heading's label speaks.
    const hidden = await h1.locator('[aria-hidden="true"] [data-word]').count();
    expect(hidden).toBe(delays.length);
  });

  test("specialties are italic text without links", async ({ page }) => {
    const heading = statement(page);
    await expect(heading.getByRole("link")).toHaveCount(0);
    for (const phrase of ["backend systems", "AI products/platforms."]) {
      await expect(heading.getByText(phrase, { exact: true })).toHaveCSS(
        "font-style",
        "italic",
      );
    }
  });

  test("Now card uses the full width for status text", async ({ page }) => {
    const card = page.getByRole("main").locator("[data-now]");
    const label = card.locator("p").first();
    await expect(label).toHaveText(/^\s*NOW · [A-Z]{3} \d{4}\s*$/);
    await expect(label.locator("[aria-hidden]")).toBeVisible();
    expect(
      await label.evaluate((el) => getComputedStyle(el).fontFamily),
    ).toContain("JetBrains Mono");
    await expect(card.locator("p").last()).toHaveCSS("text-wrap-style", "auto");
    await expect(card).toContainText("looking for new-grad roles");
  });

  test("View Projects, Résumé, LinkedIn and GitHub buttons", async ({
    page,
  }) => {
    const main = page.getByRole("main");
    await expect(
      main.getByRole("link", { name: "View Projects" }),
    ).toHaveAttribute("href", "/projects");
    await expect(main.getByRole("link", { name: /^Résumé/ })).toHaveAttribute(
      "href",
      "/resume",
    );
    for (const [name, href] of [
      ["LinkedIn", "https://www.linkedin.com/in/kych2204/"],
      ["GitHub", "https://github.com/kych23"],
    ]) {
      const link = hero(page).getByRole("link", {
        name: `${name} (opens in a new tab)`,
      });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
    }
  });

  test("Statline and LoRA cards sit 2 across, each with its results chart", async ({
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

    await expect(cards.nth(0).getByRole("img")).toHaveAccessibleName(
      /^Average error.*Statline 2\.56/,
    );
    await expect(cards.nth(1).getByRole("img")).toHaveAccessibleName(
      /^Validation accuracy.*SST-2: paper 95\.1, mine 94\.4/,
    );
    await expect(
      cards.nth(0).getByRole("link", { name: /Project Breakdown/ }),
    ).toHaveAttribute("href", "/projects/statline");
    await expect(
      cards.nth(0).getByRole("link", { name: /^GitHub ?: Statline/ }),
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

  test("headshot stacks above the statement at 128px", async ({ page }) => {
    await page.goto("/");
    const photo = await headshot(page).boundingBox();
    const text = await statement(page).boundingBox();
    expect(photo).toMatchObject({ width: 128, height: 128 });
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

for (const viewport of [DESKTOP, PHONE, { width: 320, height: 640 }]) {
  test(`hero and Now card align at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const heading = await statement(page).boundingBox();
    const card = await page.locator("[data-now]").boundingBox();
    expect(heading).toMatchObject({ x: card!.x, width: card!.width });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(viewport.width);
  });
}
