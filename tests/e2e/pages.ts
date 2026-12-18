import type { Locator, Page } from "@playwright/test";

// Every page a recruiter can land on. Tasks 2 and 3 must pass from each one.
export const PAGES = [
  "/",
  "/experience",
  "/projects",
  "/projects/statline",
  "/projects/lora",
  "/about",
  "/contact",
  "/resume",
];

export const DESKTOP = { width: 1366, height: 768 };
export const PHONE = { width: 390, height: 844 };

/** Tasks 2, 3 and 7 run at both widths. */
export const DEVICES = [
  ["desktop", DESKTOP],
  ["phone", PHONE],
] as const;

/** Press Tab until `target` has focus, as a keyboard-only visitor would. */
export async function tabTo(page: Page, target: Locator, maxPresses = 60) {
  for (let i = 0; i < maxPresses; i++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Not reachable within ${maxPresses} Tab presses: ${target}`);
}

export const NAV_LABELS = ["Experience", "Projects", "About", "Contact"];
