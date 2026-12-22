import { test, expect, type Page } from "@playwright/test";
import { DESKTOP, DEVICES, PHONE } from "./pages";

const URL = "/projects/lora";
const SECTIONS = [
  "Problem",
  "What I built",
  "Decision and tradeoff",
  "Result",
  "Limitations",
];
const FOREST = "rgb(44, 92, 56)";

const contents = (page: Page) =>
  page.getByRole("navigation", { name: "Contents" });
const figure = (page: Page) => page.locator("figure", { hasText: "FIG. 1" });

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto(URL);
  });

  test("the role line is the only place that says who presented", async ({
    page,
  }) => {
    await expect(page.locator(".case-study")).not.toContainText("presented");
  });

  test("the benchmark and its three tasks are explained before the results", async ({
    page,
  }) => {
    // The outcome line comes before the definitions, so it names no task.
    await expect(page.locator("[data-outcome]")).not.toContainText(
      /SST-2|QNLI|RTE/,
    );
    await expect(page.locator(".case-study")).toContainText(
      "three tasks from GLUE, a standard set of language-understanding tests: SST-2 (is a movie review positive or negative?), QNLI (does a sentence answer a question?) and RTE (does one sentence follow from another?)",
    );
  });

  test("title, outcome and a mono facts row open the page", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "LoRA, reimplemented",
    );
    await expect(page.locator("[data-outcome]")).toContainText(
      "0.24% of RoBERTa-base’s parameters",
    );
    const facts = page.locator("[data-facts]");
    const terms = await facts.locator("dt").allTextContents();
    expect(terms.map((t) => t.trim())).toEqual([
      "Role",
      "When",
      "Stack",
      "Links",
    ]);
    await expect(facts.locator("dd").first()).toHaveText(
      "Team project (Cornell CS 4782); I wrote the entire implementation and presented it",
    );
    await expect(facts.locator("dt").first()).toHaveCSS(
      "font-family",
      /JetBrains Mono/,
    );
    await expect(facts.getByRole("link", { name: /^GitHub/ })).toHaveAttribute(
      "href",
      "https://github.com/kych23/LoRA_Re-implementation",
    );
    await expect(facts.getByRole("link", { name: /^Poster/ })).toHaveCount(0);
  });

  test("a sticky contents list sits left of the reading column", async ({
    page,
  }) => {
    const links = contents(page).getByRole("link");
    expect((await links.allTextContents()).map((t) => t.trim())).toEqual(
      SECTIONS,
    );
    const nav = (await contents(page).boundingBox())!;
    const column = (await page.locator("[data-reading]").boundingBox())!;
    expect(nav.x + nav.width).toBeLessThanOrEqual(column.x);
    expect(column.width).toBeLessThanOrEqual(640);

    await page
      .getByRole("heading", { level: 2, name: "Result" })
      .scrollIntoViewIfNeeded();
    // The list itself stays on screen; its grid cell spans the whole article.
    await expect(contents(page).getByRole("list")).toBeInViewport();
  });

  for (const motion of ["no-preference", "reduce"] as const) {
    test(`contents links respect motion preference (${motion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      const link = contents(page).getByRole("link", {
        name: "Decision and tradeoff",
      });
      await link.click();
      await expect(page).toHaveURL(/#decision-and-tradeoff$/);
      await expect(page.locator("html")).toHaveCSS(
        "scroll-behavior",
        motion === "reduce" ? "auto" : "smooth",
      );
      await expect(link).toHaveAttribute("aria-current", "location");
      const target = page.locator("h2:target");
      await expect(target).toBeInViewport();
      await expect
        .poll(() =>
          target.evaluate((el) =>
            Math.abs(
              el.getBoundingClientRect().top -
                parseFloat(
                  getComputedStyle(document.documentElement).scrollPaddingTop,
                ),
            ),
          ),
        )
        .toBeLessThan(1);
    });
  }

  test("the section in view is marked in forest", async ({ page }) => {
    await page
      .getByRole("heading", { level: 2, name: "Decision and tradeoff" })
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    const current = contents(page).getByRole("link", {
      name: "Decision and tradeoff",
    });
    await expect(current).toHaveAttribute("aria-current", "location");
    await expect(current).toHaveCSS("color", FOREST);
    await expect(
      contents(page).getByRole("link", { name: "Problem" }),
    ).not.toHaveAttribute("aria-current");
  });

  test("FIG. 1 is a labeled dot plot with a text version", async ({ page }) => {
    await expect(figure(page).locator("figcaption")).toContainText(
      "FIG. 1 Validation accuracy by task",
    );
    const plot = figure(page).locator("svg:visible");
    for (const task of ["SST-2", "QNLI", "RTE"]) {
      await expect(plot).toContainText(task);
    }
    for (const value of ["95.1", "94.4", "93.3", "92.8", "86.6", "80.1"]) {
      await expect(plot).toContainText(value);
    }
    // Result filled forest; the paper's baseline an open gray ring.
    const mine = plot.locator("[data-mark=result]");
    const paper = plot.locator("[data-mark=baseline]");
    await expect(mine).toHaveCount(3);
    await expect(paper).toHaveCount(3);
    await expect(mine.first()).toHaveCSS("fill", FOREST);
    await expect(paper.first()).toHaveCSS("fill", "none");
    await expect(paper.first()).not.toHaveCSS("stroke", FOREST);
    // No legend box: the series are named on the plot itself.
    await expect(plot).toContainText("Paper");
    await expect(plot).toContainText("Mine");

    const textVersion = figure(page).getByRole("link", {
      name: /text version/i,
    });
    const target = (await textVersion.getAttribute("href"))!;
    const table = page.locator(`${target} table`);
    await expect(table).toContainText("SST-2");
    await expect(table).toContainText("94.4");
  });

  test("trainable parameters are shown apart, adapters only", async ({
    page,
  }) => {
    const params = page.locator("[data-stat]", { hasText: "294,912" });
    await expect(params).toContainText("294,912");
    await expect(params).toContainText("0.24%");
    // 124,647,170 is all of RobertaForSequenceClassification, head included.
    await expect(params).toContainText("The full fine-tune count includes it.");
    // Not inside the accuracy figure.
    await expect(figure(page).locator("[data-stat]")).toHaveCount(0);
  });

  test("the copy follows the fact ledger", async ({ page }) => {
    const text = await page.locator("main").innerText();
    expect(text).toContain("0.1 point behind it on QNLI");
    expect(text).not.toMatch(/matched or beat/i);
    // The poster on this page names the cause of the RTE gap; so must the text.
    expect(text).toContain("MNLI");
    expect(text).not.toMatch(/unexplained/i);
    // The paper reports a median, and we trained two tasks for fewer epochs.
    expect(text).toContain("median of five seeds");
    expect(text).toContain("trained SST-2 for 10 epochs instead of");
    expect(text).toContain("QNLI for 10 instead of 25");
  });

  test("the previous link says Previous once", async ({ page }) => {
    const link = page
      .getByRole("navigation", { name: "More project breakdowns" })
      .getByRole("link", { name: "Previous Statline", exact: true });
    await expect(link).toHaveText("Previous ← Statline");
  });

  test("previous and next follow the Projects order", async ({
    page,
    request,
  }) => {
    // The case studies that exist, in the order the Projects page lists them.
    await page.goto("/projects");
    const hrefs = await page
      .getByRole("link", { name: /^Project Breakdown/ })
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
    const studies: string[] = [];
    for (const href of hrefs) {
      if ((await request.get(href)).ok()) studies.push(href);
    }
    expect(studies).toContain(URL);

    for (const [i, href] of studies.entries()) {
      await page.goto(href);
      const more = page.getByRole("navigation", {
        name: "More project breakdowns",
      });
      const previous = more.getByRole("link", { name: /^Previous/ });
      const next = more.getByRole("link", { name: /^Next/ });
      if (i === 0) await expect(previous).toHaveCount(0);
      else await expect(previous).toHaveAttribute("href", studies[i - 1]);
      if (i === studies.length - 1) await expect(next).toHaveCount(0);
      else await expect(next).toHaveAttribute("href", studies[i + 1]);
    }
  });

  test("title, description and its own Open Graph image", async ({
    page,
    request,
  }) => {
    await expect(page).toHaveTitle("LoRA, reimplemented · Kyle Chu");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "A from-scratch PyTorch reimplementation of LoRA, a way to fine-tune large models cheaply.",
    );
    const og = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(og).toMatch(/\/og\/lora\.png$/);
    const response = await request.get(new globalThis.URL(og!).pathname);
    expect(response.status()).toBe(200);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("one column, no contents list", async ({ page }) => {
    await page.goto(URL);
    await expect(contents(page)).toBeHidden();
    const column = (await page.locator("[data-reading]").boundingBox())!;
    expect(column.width).toBeGreaterThan(PHONE.width * 0.8);
  });

  test("the figure and table fit without scrolling sideways", async ({
    page,
  }) => {
    await page.goto(URL);
    const column = (await page.locator("[data-reading]").boundingBox())!;
    for (const part of [
      figure(page).locator("svg:visible"),
      page.locator("#fig-1-data table"),
    ]) {
      const box = (await part.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(
        column.x + column.width + 1,
      );
    }
  });
});

for (const [device, viewport] of DEVICES) {
  test(`the project poster closes the breakdown (${device})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(URL);
    const poster = page.locator("[data-poster]");
    const image = poster.getByRole("img", { name: /poster/i });
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    const box = (await image.boundingBox())!;
    const column = (await page.locator("[data-reading]").boundingBox())!;
    expect(Math.abs(box.width - column.width)).toBeLessThanOrEqual(1);
    // Cropped to the poster, and not stretched.
    const natural = await image.evaluate(
      (img: HTMLImageElement) => img.naturalWidth / img.naturalHeight,
    );
    expect(box.width / box.height).toBeCloseTo(natural, 1);
    await expect(poster.locator("figcaption")).not.toBeEmpty();
    // It follows the whole write-up.
    const writeUp = (await page.locator(".case-study").boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(writeUp.y + writeUp.height);
  });
}

test("no figure label spills out of its drawing on a phone", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  for (const url of ["/projects/statline", "/projects/lora"]) {
    await page.goto(url);
    const spilled = await page
      .locator("figure svg:visible")
      .evaluateAll((svgs) =>
        svgs.flatMap((svg) => {
          const frame = svg.getBoundingClientRect();
          return [...svg.querySelectorAll("text")]
            .filter((text) => {
              const box = text.getBoundingClientRect();
              return (
                box.left < frame.left - 0.5 || box.right > frame.right + 0.5
              );
            })
            .map((text) => text.textContent);
        }),
      );
    expect(spilled, url).toEqual([]);
  }
});
