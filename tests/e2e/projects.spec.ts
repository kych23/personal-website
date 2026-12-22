import { test, expect, type Page } from "@playwright/test";
import { DESKTOP, DEVICES } from "./pages";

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

test("the featured cards explain their acronyms", async ({ page }) => {
  const cards = featured(page).locator("article");
  await expect(cards.nth(0)).toContainText("Claude connector (MCP)");
  await expect(cards.nth(1)).toContainText(
    "LoRA, a way to fine-tune large models cheaply",
  );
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

for (const [device, viewport] of DEVICES) {
  for (const path of ["/", "/projects"]) {
    test(`featured cards on ${path} open their breakdown from anywhere (${device})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      for (const slug of ["statline", "lora"]) {
        const card = () =>
          page
            .locator("article.card-lift")
            .filter({ has: page.locator(`a[href="/projects/${slug}"]`) });
        // The chart, the meta line, the title, the outcome and the empty corner.
        await page.goto(path);
        const corner = (await card().boundingBox())!;
        const spots = [
          card().getByRole("img"),
          card().locator("h3"),
          card().locator("p").first(),
          card().locator("p").last(),
        ];
        for (const spot of spots) {
          await page.goto(path);
          await spot.scrollIntoViewIfNeeded();
          const { x, y } = (await spot.boundingBox())!;
          await page.mouse.click(x + 5, y + 5);
          await expect(page).toHaveURL(new RegExp(`/projects/${slug}/?$`));
        }
        await page.goto(path);
        await card().click({
          position: { x: corner.width - 6, y: corner.height - 6 },
        });
        await expect(page).toHaveURL(new RegExp(`/projects/${slug}/?$`));
      }
    });
  }
}

for (const [device, viewport] of DEVICES) {
  test(`each featured card opens with its results chart (${device})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const cards = featured(page).locator("article");
    const charts = [
      { name: /^Average error/, results: ["2.56"], baselines: 3 },
      { name: /^Validation accuracy/, results: ["94.4", "80.1"], baselines: 3 },
    ];
    for (const [index, { name, results, baselines }] of charts.entries()) {
      const card = cards.nth(index);
      const chart = card.getByRole("img", { name });
      await expect(chart).toHaveCount(1);
      await expect(chart.locator("[data-mark=baseline]")).toHaveCount(
        baselines,
      );
      for (const value of results) await expect(chart).toContainText(value);

      // Above the text, inside the card, and drawn at a readable size.
      const [box, title, cardBox] = await Promise.all([
        chart.boundingBox(),
        card.getByRole("heading").boundingBox(),
        card.boundingBox(),
      ]);
      expect(box!.y + box!.height).toBeLessThan(title!.y);
      expect(box!.x).toBeGreaterThanOrEqual(cardBox!.x);
      expect(box!.x + box!.width).toBeLessThanOrEqual(
        cardBox!.x + cardBox!.width,
      );
      const scale = await chart.evaluate(
        (svg: SVGSVGElement) =>
          svg.getBoundingClientRect().width / svg.viewBox.baseVal.width,
      );
      expect(scale).toBeGreaterThan(0.9);
    }
  });
}

test("the featured card titles line up", async ({ page }) => {
  const titles = featured(page).locator("article h3");
  const [a, b] = await Promise.all([
    titles.nth(0).boundingBox(),
    titles.nth(1).boundingBox(),
  ]);
  expect(Math.abs(a!.y - b!.y)).toBeLessThanOrEqual(1);
});

test("the GitHub link on a card still opens the repository", async ({
  page,
}) => {
  await page
    .context()
    .route("https://github.com/**", (route) => route.fulfill({ body: "repo" }));
  const link = featured(page).getByRole("link", {
    name: /^GitHub ?: Statline/,
  });
  const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
  await expect(popup).toHaveURL("https://github.com/kych23/statline");
  await expect(page).toHaveURL(/\/projects\/?$/);
});
