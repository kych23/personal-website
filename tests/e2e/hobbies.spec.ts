import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { DESKTOP, PHONE } from "./pages";

const HOBBIES = [
  "Building PCs and keyboards",
  "Gaming",
  "Golf",
  "Sports",
  "Cooking",
  "Eating",
];
const TABLET = { width: 820, height: 1180 };

const section = (page: Page) =>
  page.getByRole("region", { name: "Outside of work" });
const cards = (page: Page) => section(page).locator("[data-card]");
const card = (page: Page, name: string) =>
  section(page).locator("[data-card]", {
    has: page.getByRole("heading", { name, exact: true }),
  });
const toggle = (page: Page, name: string) =>
  card(page, name).getByRole("button", { name, exact: true });

async function ready(page: Page) {
  await section(page).scrollIntoViewIfNeeded();
  await expect(section(page).locator("[data-grid]")).toHaveAttribute(
    "data-ready",
    "true",
  );
}

/** Rounded boxes of every card once the layout has settled. */
async function settled(page: Page) {
  let last = "";
  await expect
    .poll(async () => {
      const boxes = await cards(page).evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return [r.x, r.y, r.width, r.height].map(Math.round);
        }),
      );
      const now = JSON.stringify(boxes);
      const still = now === last;
      last = now;
      return still;
    })
    .toBe(true);
  return JSON.parse(last) as number[][];
}

/** How many cards share the first card's row. */
async function columns(page: Page) {
  const boxes = await settled(page);
  return boxes.filter(([, y]) => y === boxes[0][1]).length;
}

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto("/about");
    await ready(page);
  });

  test("six hobby cards with an icon tile, a serif name and a line", async ({
    page,
  }) => {
    await expect(cards(page)).toHaveCount(6);
    for (const [index, name] of HOBBIES.entries()) {
      const item = cards(page).nth(index);
      const heading = item.getByRole("heading", { level: 3 });
      await expect(heading).toHaveText(name);
      await expect(heading).toHaveCSS("font-family", /Noto Serif Display/);
      await expect(item.locator("[data-icon] svg")).toBeVisible();
      await expect(item.locator("[data-line]")).not.toBeEmpty();
    }
    expect(await columns(page)).toBe(3);
  });

  test("an open card grows to 2×2 and the grid fills three full rows", async ({
    page,
  }) => {
    const closed = await settled(page);
    const [colX, colWidth] = [
      [...new Set(closed.map(([x]) => x))].sort((a, b) => a - b),
      closed[0][2],
    ];

    // From the left column it grows right; from the right column, left.
    for (const [name, index, startColumn] of [
      ["Building PCs and keyboards", 0, 0],
      ["Golf", 2, 1],
      ["Sports", 3, 0],
      ["Cooking", 4, 0],
    ] as const) {
      await toggle(page, name).click();
      // A hovered card lifts 2 px; measure the resting layout.
      await page.mouse.move(0, 0);
      const boxes = await settled(page);
      const [x, , width] = boxes[index];
      expect(Math.abs(x - colX[startColumn]), name).toBeLessThanOrEqual(1);
      expect(width, name).toBeGreaterThan(colWidth * 2);

      // Every card sits on a column line, and no two overlap.
      for (const [i, a] of boxes.entries()) {
        // Within a pixel, for the tail of the easing.
        expect(
          colX.some((x) => Math.abs(x - a[0]) <= 1),
          `${name}: card ${i}`,
        ).toBe(true);
        for (const b of boxes.slice(i + 1)) {
          const apart =
            a[0] + a[2] <= b[0] ||
            b[0] + b[2] <= a[0] ||
            a[1] + a[3] <= b[1] ||
            b[1] + b[3] <= a[1];
          expect(apart, name).toBe(true);
        }
      }
      // Five single cards and one 2×2 on three columns, with no overlap,
      // fill the grid exactly when their tops span three rows.
      expect(new Set(boxes.map(([, y]) => y)).size, name).toBe(3);

      await page.keyboard.press("Escape");
    }
  });

  test("opening moves focus to Close; Close and Escape return it", async ({
    page,
  }) => {
    await toggle(page, "Gaming").click();
    const close = card(page, "Gaming").getByRole("button", {
      name: "Close Gaming",
    });
    await expect(close).toBeFocused();
    await expect(toggle(page, "Gaming")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(card(page, "Gaming")).toContainText("top 3% in Overwatch");

    await close.click();
    await expect(toggle(page, "Gaming")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(toggle(page, "Gaming")).toBeFocused();

    await toggle(page, "Gaming").press("Enter");
    await expect(close).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(toggle(page, "Gaming")).toBeFocused();
    await expect(card(page, "Gaming")).not.toContainText("top 3% in Overwatch");
  });

  test("a closed card shows a + that opens it; an open card shows none", async ({
    page,
  }) => {
    for (const name of HOBBIES) {
      const cue = card(page, name).locator("[data-cue]");
      await expect(cue).toHaveText("+");
      await expect(cue).toBeVisible();
      // The button already says it expands, so the mark stays silent.
      await expect(cue).toHaveAttribute("aria-hidden", "true");
    }
    // Clicking the mark itself must reach the card's button.
    const box = (await card(page, "Golf").locator("[data-cue]").boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    expect(
      await page.evaluate(
        ([x, y]) => getComputedStyle(document.elementFromPoint(x, y)!).cursor,
        [x, y],
      ),
    ).toBe("pointer");
    await page.mouse.click(x, y);
    await expect(toggle(page, "Golf")).toHaveAttribute("aria-expanded", "true");
    await expect(card(page, "Golf").locator("[data-cue]")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(card(page, "Golf").locator("[data-cue]")).toBeVisible();
  });

  test("a hovered card turns its border forest", async ({ page }) => {
    await card(page, "Gaming").hover();
    await expect(card(page, "Gaming")).toHaveCSS(
      "border-top-color",
      "rgb(44, 92, 56)",
    );
  });

  test("only one card is open at a time", async ({ page }) => {
    await toggle(page, "Cooking").click();
    await toggle(page, "Eating").click();
    await expect(toggle(page, "Cooking")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(toggle(page, "Eating")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(section(page).locator("[data-open]")).toHaveCount(1);
  });

  test("an open card shows its photos and paragraph", async ({ page }) => {
    await toggle(page, "Cooking").click();
    const photos = card(page, "Cooking").locator("img");
    await expect(photos).toHaveCount(3);
    for (const photo of await photos.all()) {
      await expect(photo).toHaveAttribute("alt", /\w/);
    }
    await expect(card(page, "Cooking")).toContainText("regular rotation");
  });

  test("the golf swing clip plays only on click", async ({ page }) => {
    await toggle(page, "Golf").click();
    const video = card(page, "Golf").locator("video");
    await expect(video).toHaveAttribute("poster", "/videos/golf-poster.jpg");
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).not.toHaveAttribute("autoplay");
    expect(
      await video.evaluate((v: HTMLVideoElement) => [v.muted, v.paused]),
    ).toEqual([true, true]);
  });

  test("an open card passes axe", async ({ page }) => {
    await toggle(page, "Golf").click();
    // Scan the finished state, not a half-faded frame mid-animation.
    await settled(page);
    await expect(page.locator("#hobby-golf")).toHaveCSS("opacity", "1");
    const { violations } = await new AxeBuilder({ page })
      .include("[data-grid]")
      .analyze();
    expect(violations).toEqual([]);
  });
});

test("two columns on a tablet", async ({ page }) => {
  await page.setViewportSize(TABLET);
  await page.goto("/about");
  await ready(page);
  expect(await columns(page)).toBe(2);
});

test("one column on a phone, and an open card stays in place", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/about");
  await ready(page);
  expect(await columns(page)).toBe(1);
  await toggle(page, "Sports").click();
  const boxes = await settled(page);
  const tops = boxes.map(([, y]) => y);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
  await expect(
    card(page, "Sports").getByRole("button", { name: "Close Sports" }),
  ).toBeFocused();
});

for (const [motion, slides] of [
  ["no-preference", true],
  ["reduce", false],
] as const) {
  test(`with motion ${motion}, the other cards ${slides ? "slide" : "jump"}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.setViewportSize(DESKTOP);
    await page.goto("/about");
    await ready(page);
    // Opening Building pushes Gaming from the middle column to the right.
    const gaming = card(page, "Gaming");
    const before = (await gaming.boundingBox())!.x;
    await toggle(page, "Building PCs and keyboards").click();
    const firstFrame = await gaming.evaluate(
      (el) =>
        new Promise<number>((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(el.getBoundingClientRect().x)),
          ),
        ),
    );
    const after = (await settled(page))[1][0];
    expect(after).toBeGreaterThan(before);
    // Sliding means an early frame sits between the two positions.
    expect(Math.round(firstFrame) < after - 2).toBe(slides);
  });
}
