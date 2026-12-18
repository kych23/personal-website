import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { DESKTOP, PHONE } from "./pages";

// Seattle 4, San Francisco 3, Toronto 3, Ithaca 2 photos and 1 video.
const GALLERY_ITEMS = 13;

const tab = (page: Page, name: string) => page.getByRole("tab", { name });
const gallery = (page: Page) =>
  page.getByRole("region", { name: "Gallery", exact: true });
async function swipe(page: Page, deltas: number[], interval: number) {
  await gallery(page)
    .locator("[data-track]")
    .evaluate(
      (el, { deltas, interval }) => {
        const start = performance.now();
        deltas.forEach((deltaX, i) => {
          const event = new WheelEvent("wheel", { deltaX });
          Object.defineProperty(event, "timeStamp", {
            value: start + i * interval,
          });
          el.dispatchEvent(event);
        });
      },
      { deltas, interval },
    );
}

const counter = (page: Page) => gallery(page).locator("[data-counter]");

async function openGallery(page: Page) {
  await tab(page, "Gallery").click();
  // The island hydrates once it scrolls into view.
  await expect(
    gallery(page).getByRole("button", { name: "Next slide" }),
  ).toBeEnabled();
}

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto("/about");
  });

  test("the casual photo sits beside the intro", async ({ page }) => {
    const photo = page.locator("[data-intro] img");
    await expect(photo).toHaveAttribute("alt", /Kyle/);
    const greeting = page.getByRole("heading", {
      level: 1,
      name: "Hi, I’m Kyle!",
    });
    await expect(greeting).toHaveCSS("font-family", /Noto Serif Display/);
    const photoBox = (await photo.boundingBox())!;
    const greetingBox = (await greeting.boundingBox())!;
    expect(photoBox.x + photoBox.width).toBeLessThan(greetingBox.x);
    await expect(
      page
        .locator("[data-intro]")
        .getByRole("link", { name: "kyleghchu@gmail.com" }),
    ).toHaveAttribute("href", "mailto:kyleghchu@gmail.com");
  });

  test("Map is selected first and Gallery is hidden", async ({ page }) => {
    await expect(tab(page, "Map")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Gallery")).toHaveAttribute(
      "aria-selected",
      "false",
    );
    await expect(page.getByRole("tabpanel", { name: "Map" })).toBeVisible();
    await expect(gallery(page)).toBeHidden();
  });

  test("arrow keys move between Map and Gallery", async ({ page }) => {
    await tab(page, "Map").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "Gallery")).toBeFocused();
    await expect(tab(page, "Gallery")).toHaveAttribute("aria-selected", "true");
    await expect(gallery(page)).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, "Map")).toHaveAttribute("aria-selected", "true");
  });

  test("the map and gallery islands wait until they are visible", async ({
    page,
  }) => {
    const islands = await page.locator("astro-island").count();
    expect(islands).toBeGreaterThanOrEqual(2);
    await expect(page.locator('astro-island[client="visible"]')).toHaveCount(
      islands,
    );
  });

  test("arrow buttons step through every item with a counter", async ({
    page,
  }) => {
    await openGallery(page);
    const prev = gallery(page).getByRole("button", { name: "Previous slide" });
    const next = gallery(page).getByRole("button", { name: "Next slide" });
    await expect(counter(page)).toHaveText(`1 / ${GALLERY_ITEMS}`);
    await expect(prev).toBeEnabled();

    await next.click();
    await expect(counter(page)).toHaveText(`2 / ${GALLERY_ITEMS}`);
    const slides = gallery(page).locator("[data-slide]");
    await expect(slides.nth(0)).toHaveCSS("opacity", "0");
    await expect(slides.nth(1)).toHaveCSS("opacity", "1");
    await expect(slides.nth(1)).toHaveAttribute("aria-hidden", "false");
    await expect(slides.nth(2)).toHaveAttribute("aria-hidden", "true");

    for (let i = 2; i < GALLERY_ITEMS; i++) await next.click();
    await expect(counter(page)).toHaveText(
      `${GALLERY_ITEMS} / ${GALLERY_ITEMS}`,
    );
    await expect(gallery(page).locator("[data-preview]")).toHaveCount(3);
    await expect(slides.first()).toHaveAttribute("data-preview", "0");
    await next.click();
    await expect(counter(page)).toHaveText("1 / 13");
    await prev.click();
    await expect(counter(page)).toHaveText("13 / 13");
  });

  test("successive previews recede to the right of the full photo", async ({
    page,
  }) => {
    await openGallery(page);
    const slides = gallery(page).locator("[data-slide]");
    const boxes = await slides.evaluateAll((elements) =>
      elements.slice(0, 4).map((el) => {
        const { height, right } = el.getBoundingClientRect();
        return { height, right };
      }),
    );
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].right).toBeGreaterThan(boxes[i - 1].right);
      expect(boxes[i].height).toBeLessThan(boxes[i - 1].height);
    }
    await expect(slides.nth(4)).toHaveCSS("opacity", "0");
  });

  test("clicking an exposed preview brings that slide forward", async ({
    page,
  }) => {
    await openGallery(page);
    const track = gallery(page).locator("[data-track]");
    await track.scrollIntoViewIfNeeded();
    const card = (await track.locator('[data-preview="2"]').boundingBox())!;
    await page.mouse.click(card.x + card.width - 12, card.y + card.height / 2);
    await expect(counter(page)).toHaveText("3 / 13");
    await expect(gallery(page).getByRole("figure")).toHaveCount(1);
    await expect(gallery(page)).toContainText("A team BBQ");
  });

  test("a horizontal wheel gesture advances only once", async ({ page }) => {
    await openGallery(page);
    const track = gallery(page).locator("[data-track]");
    await track.evaluate((el) => {
      for (let i = 0; i < 4; i++)
        el.dispatchEvent(new WheelEvent("wheel", { deltaX: 60 }));
    });
    await expect(counter(page)).toHaveText("2 / 13");
  });

  test("small trackpad movements and momentum spikes do not skip photos", async ({
    page,
  }) => {
    await openGallery(page);
    await swipe(page, [12, 14, 10, 4], 16);
    await expect(counter(page)).toHaveText("1 / 13");
    await swipe(page, [60, 30, 3, 50, 25, -2, 55, 12], 16);
    await expect(counter(page)).toHaveText("2 / 13");
  });

  test("continuous momentum cannot advance twice even after a late spike", async ({
    page,
  }) => {
    await openGallery(page);
    await swipe(page, [60, 30, 10, 3, 50, 25, 5, -2, 65], 80);
    await expect(counter(page)).toHaveText("2 / 13");
  });

  test("separate scrolls wrap in either direction", async ({ page }) => {
    await openGallery(page);
    await swipe(page, [-65, 65, -65], 220);
    await expect(counter(page)).toHaveText("13 / 13");
  });

  test("mouse drags require 44 horizontal pixels in either direction", async ({
    page,
  }) => {
    await openGallery(page);
    const track = gallery(page).locator("[data-track]");
    await track.scrollIntoViewIfNeeded();
    const box = (await track.boundingBox())!;
    const x = box.x + box.width / 3,
      y = box.y + box.height / 2;
    for (const [dx, dy, expected] of [
      [-15, 0, 1],
      [-24, 0, 1],
      [-43, 0, 1],
      [-44, 0, 2],
      [-5, 0, 2],
      [-20, 90, 2],
      [-60, 65, 3],
      [43, 0, 3],
      [44, 0, 2],
    ]) {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 3 });
      await page.mouse.up();
      await expect(counter(page)).toHaveText(`${expected} / 13`);
    }
  });

  test("arrow, Home and End keys on the carousel move it", async ({ page }) => {
    await openGallery(page);
    await gallery(page).locator("[data-track]").focus();
    await page.keyboard.press("ArrowRight");
    await expect(counter(page)).toHaveText(`2 / ${GALLERY_ITEMS}`);
    await page.keyboard.press("ArrowLeft");
    await expect(counter(page)).toHaveText(`1 / ${GALLERY_ITEMS}`);
    await page.keyboard.press("End");
    await expect(counter(page)).toHaveText(
      `${GALLERY_ITEMS} / ${GALLERY_ITEMS}`,
    );
    await page.keyboard.press("Home");
    await expect(counter(page)).toHaveText(`1 / ${GALLERY_ITEMS}`);
  });

  test("every item has a caption", async ({ page }) => {
    await openGallery(page);
    const slides = gallery(page).locator("[data-slide]");
    await expect(slides).toHaveCount(GALLERY_ITEMS);
    for (const caption of await slides
      .locator("figcaption")
      .allTextContents()) {
      expect(caption.trim()).not.toBe("");
    }
  });

  test("the video keeps native controls and pauses when the gallery is hidden", async ({
    page,
  }) => {
    await openGallery(page);
    const track = gallery(page).locator("[data-track]");
    await track.press("End");
    const player = track.locator("video");
    await expect(player).toHaveAttribute("controls");
    await player.press("ArrowLeft");
    await expect(counter(page)).toHaveText("13 / 13");
    await player.evaluate((v: HTMLVideoElement) => v.play());
    await tab(page, "Map").click();
    await expect
      .poll(() =>
        page
          .locator("[data-track] video")
          .evaluate((v: HTMLVideoElement) => v.paused),
      )
      .toBe(true);
  });

  test("the Slope Day video loads nothing until played", async ({ page }) => {
    await openGallery(page);
    const video = gallery(page).locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).toHaveAttribute("poster", /chainsmokers-poster\.jpg$/);
    await expect(video).not.toHaveAttribute("autoplay");
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
  });
});

test.describe("with reduced motion", () => {
  test.use({ viewport: DESKTOP, reducedMotion: "reduce" });

  test("the carousel jumps instead of sliding", async ({ page }) => {
    await page.goto("/about");
    await openGallery(page);
    const opacity = await gallery(page)
      .locator("[data-track]")
      .evaluate((el) => {
        el.dispatchEvent(
          new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
        );
        return getComputedStyle(el.querySelector("[data-slide]")!).opacity;
      });
    expect(opacity).toBe("0");
  });
});

test("the carousel slides when motion is allowed", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/about");
  await openGallery(page);
  const first = gallery(page).locator("[data-slide]").first();
  await gallery(page).locator("[data-track]").press("ArrowRight");
  await expect(first).toHaveCSS("opacity", /^0\.[0-9]+/);
  await expect(first).toHaveCSS("opacity", "0");
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("dragging advances and reversing returns to the first photo", async ({
    page,
  }) => {
    await page.goto("/about");
    await openGallery(page);
    const track = gallery(page).locator("[data-track]");
    await track.scrollIntoViewIfNeeded();
    const box = (await track.boundingBox())!;
    for (const direction of [-1, 1]) {
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + direction * 90, y, { steps: 5 });
      await page.mouse.up();
      await expect(counter(page)).toHaveText(
        direction === -1 ? "2 / 13" : "1 / 13",
      );
    }
  });

  test("the photo stacks above the intro", async ({ page }) => {
    await page.goto("/about");
    const photo = (await page.locator("[data-intro] img").boundingBox())!;
    const greeting = (await page
      .getByRole("heading", { level: 1 })
      .boundingBox())!;
    expect(greeting.y).toBeGreaterThanOrEqual(photo.y + photo.height);
  });
});

test("the gallery keeps its place after switching to Map and back", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/about");
  await openGallery(page);
  const next = gallery(page).getByRole("button", { name: "Next slide" });
  await next.click();
  await next.click();
  await expect(counter(page)).toHaveText(`3 / ${GALLERY_ITEMS}`);
  await tab(page, "Map").click();
  await tab(page, "Gallery").click();
  await expect(counter(page)).toHaveText(`3 / ${GALLERY_ITEMS}`);
  await expect(gallery(page).locator("[data-slide]").nth(2)).toHaveAttribute(
    "aria-hidden",
    "false",
  );
});

test("the open gallery passes axe", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/about");
  await openGallery(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
});
