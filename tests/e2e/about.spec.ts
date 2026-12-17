import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { DESKTOP, PHONE } from "./pages";

// Seattle 4, San Francisco 3, Toronto 3, Ithaca 2 photos and 1 video.
const GALLERY_ITEMS = 13;

const tab = (page: Page, name: string) => page.getByRole("tab", { name });
const gallery = (page: Page) =>
  page.getByRole("region", { name: "Gallery", exact: true });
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
    await expect(prev).toBeDisabled();

    await next.click();
    await expect(counter(page)).toHaveText(`2 / ${GALLERY_ITEMS}`);
    // The second slide has snapped into the track's frame.
    const track = (await gallery(page).locator("[data-track]").boundingBox())!;
    const second = gallery(page).locator("[data-slide]").nth(1);
    await expect
      .poll(async () => Math.abs((await second.boundingBox())!.x - track.x))
      .toBeLessThan(2);

    for (let i = 2; i < GALLERY_ITEMS; i++) await next.click();
    await expect(counter(page)).toHaveText(
      `${GALLERY_ITEMS} / ${GALLERY_ITEMS}`,
    );
    await expect(next).toBeDisabled();
  });

  test("a stalled scroll doesn't pull the counter back", async ({ page }) => {
    await openGallery(page);
    await gallery(page).getByRole("button", { name: "Next slide" }).click();
    // A slow device pauses the smooth scroll partway, long enough for the
    // settle timer to fire between slides.
    await gallery(page)
      .locator("[data-track]")
      .evaluate((el) => {
        el.style.scrollBehavior = "auto";
        el.style.scrollSnapType = "none";
        el.scrollLeft = el.clientWidth * 0.4;
        el.dispatchEvent(new Event("scroll"));
      });
    await page.waitForTimeout(400);
    await expect(counter(page)).toHaveText(`2 / ${GALLERY_ITEMS}`);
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
    await expect(gallery(page).locator("[data-track]")).toHaveCSS(
      "scroll-behavior",
      "auto",
    );
  });
});

test("the carousel slides when motion is allowed", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/about");
  await openGallery(page);
  await expect(gallery(page).locator("[data-track]")).toHaveCSS(
    "scroll-behavior",
    "smooth",
  );
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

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
  const track = (await gallery(page).locator("[data-track]").boundingBox())!;
  const third = gallery(page).locator("[data-slide]").nth(2);
  await expect
    .poll(async () => Math.abs((await third.boundingBox())!.x - track.x))
    .toBeLessThan(2);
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
