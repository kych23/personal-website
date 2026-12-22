import { expect, test } from "@playwright/test";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import {
  MAX_PUBLIC_BYTES,
  MAX_VIDEO_BYTES,
  PHOTO_LONG_EDGE,
} from "../../scripts/media-limits.mjs";
import { PAGES } from "./pages";

const ASSETS = fileURLToPath(new URL("../../src/assets", import.meta.url));
const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));

// The production origin from astro.config.mjs.
const SITE = "https://kylechu.dev";

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const isImage = (path: string) => /\.(jpe?g|png|webp|avif)$/i.test(path);

test.describe("committed media", () => {
  test("images are web-sized and carry no EXIF or location data", async () => {
    // Photos, video posters and the favicon.
    const photos = [...walk(ASSETS), ...walk(PUBLIC)].filter(isImage);
    expect(photos.length).toBeGreaterThan(0);
    for (const photo of photos) {
      const {
        width = 0,
        height = 0,
        exif,
        xmp,
        iptc,
      } = await sharp(photo).metadata();
      expect(Math.max(width, height), photo).toBeLessThanOrEqual(
        PHOTO_LONG_EDGE,
      );
      expect({ exif, xmp, iptc }, photo).toEqual({
        exif: undefined,
        xmp: undefined,
        iptc: undefined,
      });
    }
  });

  test("public/ holds no raw video and stays small", () => {
    const files = walk(PUBLIC);
    expect(files.filter((f) => /\.mov$/i.test(f))).toEqual([]);

    const total = files.reduce((sum, f) => sum + statSync(f).size, 0);
    expect(total).toBeLessThan(MAX_PUBLIC_BYTES);
  });

  test("each video is an MP4 of 10 MB or less with a poster", () => {
    const videos = walk(PUBLIC).filter((f) => f.endsWith(".mp4"));
    expect(videos.length).toBeGreaterThan(0);
    for (const video of videos) {
      expect(statSync(video).size, video).toBeLessThanOrEqual(MAX_VIDEO_BYTES);
      const poster = video.replace(/\.mp4$/, "-poster.jpg");
      expect(() => statSync(poster), `${poster} is missing`).not.toThrow();
    }
  });
});

for (const path of PAGES) {
  test(`${path} references no missing image or video`, async ({
    page,
    request,
    baseURL,
  }) => {
    await page.goto(path);
    const urls = await page.evaluate(() => {
      const fromSrcset = (value: string | null) =>
        (value ?? "")
          .split(",")
          .map((part) => part.trim().split(/\s+/)[0])
          .filter(Boolean);
      const attr = (selector: string, name: string) =>
        [...document.querySelectorAll(selector)].map((el) =>
          el.getAttribute(name),
        );
      return [
        ...attr("img[src]", "src"),
        ...attr("video[src]", "src"),
        ...attr("video[poster]", "poster"),
        ...attr("video source[src]", "src"),
        ...attr('link[rel~="icon"], link[rel="apple-touch-icon"]', "href"),
        ...attr('meta[property="og:image"]', "content"),
        ...attr('meta[name="twitter:image"]', "content"),
        ...[
          ...document.querySelectorAll("img[srcset], source[srcset]"),
        ].flatMap((el) => fromSrcset(el.getAttribute("srcset"))),
      ].filter((url): url is string => Boolean(url));
    });

    // The site's own files only. URLs on the production domain (absolute
    // Open Graph images) are checked by path against this build, so a
    // missing file is caught before it ships.
    const own = new Set([new URL(baseURL!).host, new URL(SITE).host]);
    for (const url of new Set(urls)) {
      const { host, pathname, search } = new URL(url, baseURL);
      if (!own.has(host)) continue;
      const response = await request.get(pathname + search);
      expect(response.status(), url).toBe(200);
    }
  });
}

for (const path of PAGES) {
  test(`${path} has a complete link preview`, async ({ page, request }) => {
    await page.goto(path);
    const content = (selector: string) =>
      page.locator(selector).getAttribute("content");
    const title = await page.title();
    const description = await content('meta[name="description"]');
    expect(title).toContain("Kyle Chu");
    expect(description).toBeTruthy();
    expect(await content('meta[property="og:title"]')).toBe(title);
    expect(await content('meta[property="og:description"]')).toBe(description);
    expect(await content('meta[name="twitter:card"]')).toBe(
      "summary_large_image",
    );

    // Breakdowns bring their own image; every other page shares one.
    const slug = path.match(/^\/projects\/(.+)$/)?.[1] ?? "site";
    const image = `${SITE}/og/${slug}.png`;
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      image,
    );
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      "content",
      image,
    );

    const response = await request.get(new URL(image).pathname);
    expect(response.status()).toBe(200);
    const { width, height } = await sharp(await response.body()).metadata();
    expect([width, height]).toEqual([1200, 630]);
  });
}

test("robots, sitemaps and page metadata agree on the public domain", async ({
  page,
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  const index = await request.get("/sitemap-index.xml");
  expect(await index.text()).toContain(`<loc>${SITE}/sitemap-0.xml</loc>`);
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  for (const path of PAGES) {
    const url = new URL(path === "/" ? path : path + "/", SITE).href;
    expect(sitemap).toContain(`<loc>${url}</loc>`);
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      url,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      url,
    );
    const person = await page
      .locator('script[type="application/ld+json"]')
      .innerText();
    expect(JSON.parse(person).url).toBe(SITE);
    for (const image of await page
      .locator('meta[property="og:image"], meta[name="twitter:image"]')
      .all()) {
      expect(await image.getAttribute("content")).toMatch(
        /^https:\/\/kylechu\.dev\//,
      );
    }
  }
});
