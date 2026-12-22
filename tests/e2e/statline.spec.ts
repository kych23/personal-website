import { test, expect, type Page } from "@playwright/test";
import { DESKTOP, PHONE } from "./pages";

const URL = "/projects/statline";
const FOREST = "rgb(44, 92, 56)";

// Rows of FIG. 1 and the value each must show; the README's backtest table.
const ROWS = {
  "Season-to-date average": "3.01",
  "Prior-season average": "3.17",
  "Blend (best baseline)": "2.75",
  Statline: "2.56",
};

const figure = (page: Page) => page.locator("figure", { hasText: "FIG. 1" });
const plot = (page: Page) => figure(page).locator("svg:visible");
const main = (page: Page) => page.locator("main");

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("PPR is explained where it first appears", async ({ page }) => {
    const text = (await page.locator(".case-study").innerText()).replace(
      /\s+/g,
      " ",
    );
    const definition = "PPR (point per reception: each catch adds a point)";
    expect(text).toContain(definition);
    expect(text.indexOf("PPR")).toBe(text.indexOf(definition));
  });

  test("the decision is calibrated ranges", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 2, name: "Decision and tradeoff" }),
    ).toBeVisible();
    await expect(main(page)).toContainText(
      "about 80% of real outcomes should land inside it",
    );
    // Coverage by position, before and after calibration: a rerun of the
    // kych23/statline backtest on 2026-12-21.
    await expect(main(page)).toContainText(
      "from 73% for quarterbacks to 82% for tight ends",
    );
    await expect(main(page)).toContainText("between 76% and 81%");
    await expect(main(page)).toContainText("a less decisive answer in return");
    await expect(main(page)).not.toContainText("OAuth proxy");
  });

  test("the results table stays closed until its text version is opened", async ({
    page,
  }) => {
    const table = page.locator("#fig-1-data table");
    await expect(table).toBeHidden();
    await figure(page)
      .getByRole("link", { name: /text version/i })
      .click();
    await expect(table).toBeVisible();
    await expect(table).toBeInViewport();
  });

  test("the results table also opens from its own label", async ({ page }) => {
    await page.getByText("Results table", { exact: true }).click();
    await expect(page.locator("#fig-1-data table")).toBeVisible();
  });

  test("FIG. 1 plots each method's error, Statline lowest and in forest", async ({
    page,
  }) => {
    await expect(figure(page).locator("figcaption")).toContainText(
      "2022–2025 seasons",
    );
    // Each value sits in its own row.
    for (const [method, value] of Object.entries(ROWS)) {
      await expect(
        plot(page).locator("[data-row]", { hasText: method }),
      ).toContainText(value);
    }

    const result = plot(page).locator("[data-mark=result]");
    await expect(result).toHaveCount(1);
    await expect(result).toHaveCSS("fill", FOREST);
    const baselines = plot(page).locator("[data-mark=baseline]");
    await expect(baselines).toHaveCount(3);
    for (const ring of await baselines.all()) {
      await expect(ring).toHaveCSS("fill", "none");
    }
    // Lower error sits further left.
    const resultX = Number(await result.getAttribute("cx"));
    for (const ring of await baselines.all()) {
      expect(resultX).toBeLessThan(Number(await ring.getAttribute("cx")));
    }

    const target = (await figure(page)
      .getByRole("link", { name: /text version/i })
      .getAttribute("href"))!;
    for (const value of Object.values(ROWS)) {
      await expect(page.locator(`${target} table`)).toContainText(value);
    }
  });

  test("coverage and the walk-forward seasons are stated", async ({ page }) => {
    await expect(page.locator("[data-stat]", { hasText: "80%" })).toContainText(
      /10th.+90th/,
    );
    await expect(main(page)).toContainText(
      "6.9% lower than the best baseline’s",
    );
    await expect(main(page)).toContainText("from 2022 to 2025");
  });

  test("the README's limitations are shown", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 2, name: "Limitations" }),
    ).toBeVisible();
    await expect(main(page)).toContainText(
      "Rookies get no preseason projections",
    );
    await expect(main(page)).toContainText("quarterbacks (76% coverage)");
  });

  test("facts link the source and the connector setup", async ({ page }) => {
    const facts = page.locator("[data-facts]");
    await expect(facts).toContainText("Solo");
    await expect(facts.getByRole("link", { name: /^GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/kych23/statline",
    );
    await expect(
      facts.getByRole("link", { name: /^Try it in Claude/ }),
    ).toHaveAttribute("href", "https://github.com/kych23/statline#try-it");
  });

  test("Statline leads to LoRA", async ({ page }) => {
    const more = page.getByRole("navigation", {
      name: "More project breakdowns",
    });
    await expect(more.getByRole("link", { name: /Previous/ })).toHaveCount(0);
    const next = more.getByRole("link", {
      name: "Next LoRA, reimplemented",
      exact: true,
    });
    await expect(next).toHaveAttribute("href", "/projects/lora");
    await expect(next).toHaveText("Next LoRA, reimplemented →");
  });

  test("title, description and Open Graph image", async ({ page, request }) => {
    await expect(page).toHaveTitle("Statline · Kyle Chu");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Fantasy football projections inside Claude, through a connector (MCP), with 6.9% lower error than the best simple baseline.",
    );
    const og = (await page
      .locator('meta[property="og:image"]')
      .getAttribute("content"))!;
    expect(og).toMatch(/\/og\/statline\.png$/);
    expect((await request.get(new globalThis.URL(og).pathname)).status()).toBe(
      200,
    );
  });
});

test("on a phone, no mark lands on its row label", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(URL);
  for (const row of await plot(page).locator("[data-row]").all()) {
    const label = (await row.locator("[data-label]").boundingBox())!;
    const mark = (await row.locator("circle").boundingBox())!;
    expect(mark.x).toBeGreaterThan(label.x + label.width);
  }
});
