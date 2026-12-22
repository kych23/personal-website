import { expect, test, type Page } from "@playwright/test";
import { DESKTOP, DEVICES, PAGES } from "./pages";

// Forest (#2C5C38) in the light theme.
const ACCENT = "rgb(44, 92, 56)";

interface Stop {
  name: string;
  /** Map pins are scattered, not lines of text; map.spec checks their order. */
  onMap: boolean;
  rect: { top: number; bottom: number; left: number };
  outline: { style: string; width: string; color: string; offset: string };
}

/** Tab through the whole page, recording where focus lands and how it looks. */
async function walkFocus(page: Page): Promise<Stop[]> {
  const stops: Stop[] = [];
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return {
        name: `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 30) || el.getAttribute("aria-label")}"`,
        onMap: el.closest("[data-map]") !== null,
        rect: {
          top: r.top + scrollY,
          bottom: r.bottom + scrollY,
          left: r.left,
        },
        outline: {
          style: s.outlineStyle,
          width: s.outlineWidth,
          color: s.outlineColor,
          offset: s.outlineOffset,
        },
      };
    });
    if (!stop) return stops;
    stops.push(stop);
  }
  throw new Error("Focus never left the page after 80 Tab presses");
}

for (const [device, viewport] of DEVICES) {
  test.describe(`on ${device}`, () => {
    test.use({ viewport });

    for (const path of PAGES) {
      test(`${path}: skip link first, one focus ring, tab order follows the page`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: "light" });
        await page.goto(path);
        const stops = await walkFocus(page);

        expect(stops[0].name).toContain("Skip to content");

        for (const stop of stops) {
          expect(stop.outline, stop.name).toEqual({
            style: "solid",
            width: "2px",
            color: ACCENT,
            offset: "2px",
          });
        }

        // Each stop sits on the same line and further right, or further down.
        const flow = stops.filter((stop) => !stop.onMap);
        for (let i = 1; i < flow.length; i++) {
          const [a, b] = [flow[i - 1], flow[i]];
          const sameLine =
            b.rect.top < a.rect.bottom && b.rect.bottom > a.rect.top;
          const inOrder = sameLine
            ? b.rect.left >= a.rect.left
            : b.rect.top >= a.rect.top;
          expect(inOrder, `${a.name} → ${b.name}`).toBe(true);
        }
      });
    }
  });
}

test("the skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/contact");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  const inMain = await page.evaluate(() =>
    document.getElementById("main")?.contains(document.activeElement),
  );
  expect(inMain).toBe(true);
});

test("the focus ring is for the keyboard only, not mouse clicks", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/");
  const toggle = page
    .getByRole("banner")
    .getByRole("button", { name: "Dark theme" });
  await toggle.click();
  await expect(toggle).toBeFocused();
  expect(await toggle.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe(
    "none",
  );
});

test("Enter and Space both activate the theme toggle", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toggle = page
    .getByRole("banner")
    .getByRole("button", { name: "Dark theme" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
});
