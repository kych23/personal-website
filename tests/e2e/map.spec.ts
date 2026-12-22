import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { DESKTOP, PHONE, tabTo } from "./pages";

// Spoken names, in pin order. Counts come from the places collection.
const PINS = [
  "Seattle, WA, 4 photos",
  "San Francisco, CA, 3 photos",
  "Toronto, Canada, 3 photos",
  "Ithaca, NY, 2 photos and 1 video",
  "Long Island, NY, no photos",
];

const map = (page: Page) =>
  page.getByRole("tabpanel", { name: "Map" }).locator("[data-map]");
const pin = (page: Page, name: string) =>
  map(page).getByRole("button", { name: new RegExp(`^${name}`) });
const popover = (page: Page) => page.getByRole("dialog");

async function ready(page: Page) {
  // The island hydrates once it scrolls into view.
  await map(page).scrollIntoViewIfNeeded();
  await expect(map(page)).toHaveAttribute("data-ready", "true");
}

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto("/about");
    await ready(page);
  });

  test("the map is a drawn outline, with no map service", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await page.reload();
    await ready(page);
    const outline = map(page).locator("svg[data-outline]");
    await expect(outline).toHaveAttribute("role", "img");
    expect(await outline.locator("path").count()).toBeGreaterThan(2);
    const origin = new URL(page.url()).origin;
    expect(requests.filter((url) => !url.startsWith(origin))).toEqual([]);
  });

  test("the frame leaves room above Seattle and trims the south", async ({
    page,
  }) => {
    const frame = (await map(page).boundingBox())!;
    const seattle = (await pin(page, "Seattle")
      .locator("[data-dot]")
      .boundingBox())!;
    const room = seattle.y - frame.y;
    expect(room / frame.height).toBeGreaterThan(0.14);
    // 960×518 before the crop.
    expect(frame.height / frame.width).toBeLessThan(0.52);
  });

  test("five pins with spoken names and a click area larger than the dot", async ({
    page,
  }) => {
    const pins = map(page).getByRole("button");
    await expect(pins).toHaveCount(PINS.length);
    for (const [index, name] of PINS.entries()) {
      await expect(pins.nth(index)).toHaveAccessibleName(name);
      const area = (await pins.nth(index).boundingBox())!;
      const dot = (await pins.nth(index).locator("[data-dot]").boundingBox())!;
      expect(area.width).toBeGreaterThanOrEqual(28);
      expect(area.height).toBeGreaterThanOrEqual(28);
      expect(area.width).toBeGreaterThan(dot.width);
    }
  });

  test("a pin opens its photos one at a time", async ({ page }) => {
    await pin(page, "Seattle").click();
    const dialog = popover(page);
    await expect(dialog).toHaveAccessibleName("Seattle, WA");
    await expect(pin(page, "Seattle")).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.locator("[data-item]")).toHaveCount(1);
    const dots = dialog.locator("[data-dots] button");
    await expect(dots).toHaveCount(4);
    await expect(dots.first()).toHaveAttribute("aria-current", "true");

    const caption = dialog.locator("figcaption");
    const first = await caption.innerText();
    await dialog.getByRole("button", { name: "Next item" }).click();
    await expect(caption).not.toHaveText(first);
    await expect(dots.nth(1)).toHaveAttribute("aria-current", "true");
    await dialog.getByRole("button", { name: "Previous item" }).click();
    await expect(caption).toHaveText(first);
    await dots.nth(3).click();
    await expect(dots.nth(3)).toHaveAttribute("aria-current", "true");
    // The arrows wrap around rather than dead-ending.
    await dialog.getByRole("button", { name: "Next item" }).click();
    await expect(dots.first()).toHaveAttribute("aria-current", "true");

    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(pin(page, "Seattle")).toBeFocused();
  });

  test("Tab reaches the pins, Enter opens, Escape closes and returns focus", async ({
    page,
  }) => {
    const toronto = pin(page, "Toronto");
    await tabTo(page, toronto);
    await page.keyboard.press("Enter");
    await expect(popover(page)).toHaveAccessibleName("Toronto, Canada");
    await page.keyboard.press("Escape");
    await expect(popover(page)).toHaveCount(0);
    await expect(toronto).toBeFocused();
  });

  test("tabbing out of a popover closes it and goes on to the next pin", async ({
    page,
  }) => {
    await pin(page, "Seattle").focus();
    await page.keyboard.press("Enter");
    const last = popover(page).getByRole("button", { name: "Next item" });
    await tabTo(page, last);
    await page.keyboard.press("Tab");
    await expect(pin(page, "San Francisco")).toBeFocused();
    await expect(popover(page)).toHaveCount(0);
  });

  test("clicking another pin moves the popover and focus to it", async ({
    page,
  }) => {
    await pin(page, "Seattle").click();
    await expect(popover(page)).toHaveAccessibleName("Seattle, WA");
    await pin(page, "San Francisco").click();
    await expect(popover(page)).toHaveCount(1);
    await expect(popover(page)).toHaveAccessibleName("San Francisco, CA");
    await expect(popover(page).locator(":focus")).toHaveCount(1);
  });

  test("the popover sits beside the pin and flips near the map edge", async ({
    page,
  }) => {
    const side = async (name: string) => {
      await pin(page, name).click();
      const box = (await popover(page).boundingBox())!;
      const dot = (await pin(page, name).boundingBox())!;
      const frame = (await map(page).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(frame.x - 1);
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width + 1);
      await page.keyboard.press("Escape");
      return box.x > dot.x ? "right" : "left";
    };
    expect(await side("Seattle")).toBe("right");
    expect(await side("Ithaca")).toBe("left");
  });

  test("the Ithaca video plays only when asked", async ({ page }) => {
    await pin(page, "Ithaca").click();
    await popover(page).locator("[data-dots] button").nth(2).click();
    const video = popover(page).locator("video");
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).not.toHaveAttribute("autoplay");
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("Long Island shows its name and line and opens nothing", async ({
    page,
  }) => {
    const longIsland = pin(page, "Long Island");
    await longIsland.hover();
    const tip = map(page).getByRole("tooltip");
    await expect(tip).toContainText("Long Island, NY");
    await expect(tip).toContainText("Where I’m from.");
    await longIsland.click();
    await expect(popover(page)).toHaveCount(0);
    await page.mouse.move(0, 0);
    await longIsland.focus();
    await expect(tip).toBeVisible();
    await expect(longIsland).toHaveAccessibleDescription("Where I’m from.");
  });

  test("an open popover passes axe", async ({ page }) => {
    await pin(page, "San Francisco").click();
    await expect(popover(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include("[data-map]")
      .analyze();
    expect(violations).toEqual([]);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });
  test.beforeEach(async ({ page }) => {
    await page.goto("/about");
    await ready(page);
  });

  test("pin targets never overlap", async ({ page }) => {
    const boxes = await Promise.all(
      (await map(page).getByRole("button").all()).map(
        async (b) => (await b.boundingBox())!,
      ),
    );
    for (const [i, a] of boxes.entries()) {
      expect(a.width).toBeGreaterThanOrEqual(24);
      for (const b of boxes.slice(i + 1)) {
        const apart =
          a.x + a.width <= b.x ||
          b.x + b.width <= a.x ||
          a.y + a.height <= b.y ||
          b.y + b.height <= a.y;
        expect(apart).toBe(true);
      }
    }
  });

  test("a pin's tip stays on screen near the edge", async ({ page }) => {
    await pin(page, "Long Island").focus();
    const tip = (await map(page).getByRole("tooltip").boundingBox())!;
    expect(tip.x).toBeGreaterThanOrEqual(0);
    expect(tip.x + tip.width).toBeLessThanOrEqual(PHONE.width);
  });

  test("the popover opens as a bottom panel", async ({ page }) => {
    await pin(page, "Toronto").click();
    // Wait out the short slide-in before measuring.
    await expect
      .poll(async () => {
        const box = (await popover(page).boundingBox())!;
        return [box.x, box.width, box.y + box.height].map(Math.round);
      })
      .toEqual([0, PHONE.width, PHONE.height]);
    await page.keyboard.press("Escape");
    await expect(popover(page)).toHaveCount(0);
    await expect(pin(page, "Toronto")).toBeFocused();
  });
});

test("with reduced motion the popover appears without animating", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(DESKTOP);
  await page.goto("/about");
  await ready(page);
  await pin(page, "Seattle").click();
  await expect(popover(page)).toHaveCSS("transition-duration", "0s");
});
