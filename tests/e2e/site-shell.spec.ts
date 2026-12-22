import { expect, test, type Locator, type Page } from "@playwright/test";
import { DESKTOP, DEVICES } from "./pages";

// Website tweaks, round 1: Global and Header/footer.

const footer = (page: Page) => page.getByRole("contentinfo");

async function hasLoadedFont(page: Page, family: string) {
  return page.evaluate(async (name) => {
    await document.fonts.ready;
    return Array.from(document.fonts).some(
      (face) =>
        face.family.replace(/["']/g, "") === name && face.status === "loaded",
    );
  }, family);
}

for (const [device, viewport] of DEVICES) {
  test.describe(`on ${device}`, () => {
    test.use({ viewport });

    test("the footer links read LinkedIn, Email and GitHub", async ({
      page,
    }) => {
      await page.goto("/");
      const links = footer(page).getByRole("link");
      await expect(links).toHaveCount(3);
      await expect(links.nth(0)).toHaveAccessibleName(/^LinkedIn\b/);
      await expect(links.nth(0)).toHaveAttribute(
        "href",
        "https://www.linkedin.com/in/kych2204/",
      );
      await expect(links.nth(1)).toHaveAccessibleName("Email");
      await expect(links.nth(1)).toHaveAttribute(
        "href",
        "mailto:kyleghchu@gmail.com",
      );
      await expect(links.nth(2)).toHaveAccessibleName(/^GitHub\b/);
      await expect(links.nth(2)).toHaveAttribute(
        "href",
        "https://github.com/kych23",
      );
    });

    test("the footer says when the site was last updated", async ({ page }) => {
      await page.goto("/");
      const line = footer(page).locator("[data-last-updated]");
      await expect(line).toHaveText(
        /^\s*Last updated: (January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\s*$/,
      );
      await expect(line.locator("time")).toHaveAttribute(
        "datetime",
        /^20\d\d-(0[1-9]|1[0-2])$/,
      );
    });
  });
}

test.describe("type", () => {
  test.use({ viewport: DESKTOP });

  test("body text is IBM Plex Sans at 450, a touch above Regular", async ({
    page,
  }) => {
    await page.goto("/about");
    const paragraph = page.getByRole("main").locator("p").first();
    await expect(paragraph).toHaveCSS("font-weight", "450");
    await expect(paragraph).toHaveCSS("font-family", /IBM Plex Sans Variable/);
    // The variable file actually loaded, so 450 isn't rounded to 400 or 500.
    expect(await hasLoadedFont(page, "IBM Plex Sans Variable")).toBe(true);
  });

  test("headings are Noto Serif Display Medium 500", async ({ page }) => {
    await page.goto("/projects/statline");
    // A page title, and a Markdown heading styled by the case-study body.
    for (const heading of [
      page.getByRole("heading", { level: 1 }),
      page.locator(".case-study h2").first(),
    ]) {
      await expect(heading).toHaveCSS("font-family", /Noto Serif Display/);
      await expect(heading).toHaveCSS("font-weight", "500");
    }
    expect(await hasLoadedFont(page, "Noto Serif Display")).toBe(true);
    await expect(page.locator("[data-section-link]").first()).toHaveCSS(
      "font-weight",
      "500",
    );
  });

  test("header nav is level with body text; buttons stay 14px", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Projects" })).toHaveCSS(
      "font-size",
      "16px",
    );
    await expect(nav.getByRole("link", { name: /Résumé/ })).toHaveCSS(
      "font-size",
      "16px",
    );
    await expect(page.locator(".btn").first()).toHaveCSS("font-size", "14px");
    await expect(page.locator("[data-menu-button]")).toHaveCSS(
      "font-weight",
      "500",
    );
  });
});

test.describe("clicking a control leaves no text caret or selection", () => {
  test.use({ viewport: DESKTOP });

  /** Double-click the first word of `target`, as a visitor clicking fast
   *  would, and return whatever text ended up selected. */
  async function doubleClickSelects(page: Page, target: Locator) {
    // Keep link clicks on this page.
    await page.evaluate(() =>
      document.addEventListener(
        "click",
        (event) => {
          if ((event.target as Element).closest("a")) event.preventDefault();
        },
        true,
      ),
    );
    await target.scrollIntoViewIfNeeded();
    // Aim at the middle of the first word, wherever the line wraps; a
    // control with no text (a map pin) is clicked in its middle.
    const word = await target.evaluate((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node && !node.textContent!.trim()) node = walker.nextNode();
      if (!node) {
        const box = el.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      }
      const start = node.textContent!.search(/\S/);
      const range = document.createRange();
      range.setStart(node, start);
      range.setEnd(node, start + 2);
      const rect = range.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    });
    await page.mouse.dblclick(word.x, word.y);
    return page.evaluate(() => getSelection()!.toString().trim());
  }

  const controls: [string, string, (page: Page) => Locator][] = [
    ["a homepage button", "/", (page) => page.locator(".btn").first()],
    [
      "a nav link",
      "/",
      (page) =>
        page
          .getByRole("navigation", { name: "Main" })
          .getByRole("link", { name: "Projects" }),
    ],
    [
      "a selected work card",
      "/",
      (page) => page.locator(".card-lift h3").first(),
    ],
    [
      "a map pin",
      "/about",
      (page) => page.locator("[data-map][data-ready] button").first(),
    ],
    [
      "an outside-of-work card",
      "/about",
      (page) => page.locator("[data-grid][data-ready] [data-line]").first(),
    ],
  ];

  for (const [name, path, locate] of controls) {
    test(name, async ({ page }) => {
      await page.goto(path);
      const target = locate(page);
      expect(await doubleClickSelects(page, target)).toBe("");
      await expect(target).toHaveCSS("caret-color", "rgba(0, 0, 0, 0)");
    });
  }

  test("prose stays selectable, caret and all", async ({ page }) => {
    await page.goto("/about");
    const paragraph = page.getByRole("main").locator("p").first();
    expect(await doubleClickSelects(page, paragraph)).not.toBe("");
    await expect(paragraph).not.toHaveCSS("caret-color", "rgba(0, 0, 0, 0)");
  });
});

test("only the résumé page turns off Chrome's translate prompt", async ({
  page,
}) => {
  const optOut = page.locator(
    'head meta[name="google"][content="notranslate"]',
  );
  await page.goto("/resume");
  await expect(optOut).toHaveCount(1);
  await page.goto("/experience");
  await expect(optOut).toHaveCount(0);
});
