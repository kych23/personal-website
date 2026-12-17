/**
 * Two-state theme: light or dark. With no stored override the site follows the
 * device. Toggling stores an override only when it differs from the device, so
 * toggling back clears it and the site follows the device again.
 *
 * The inline script in Layout.astro applies the theme before first paint; this
 * module wires the toggle buttons and keeps the theme current afterwards.
 * Nothing here touches the DOM at import time, so the server can import
 * THEME_STORAGE_KEY.
 */

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

/** Any element with this attribute toggles the theme when clicked. */
const TOGGLE_SELECTOR = "[data-theme-toggle]";

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

function deviceTheme(): Theme {
  return darkQuery().matches ? "dark" : "light";
}

// Storage can throw when it is disabled or full; the theme still works for
// the current page, it just isn't remembered.
function readOverride(): Theme | null {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

function writeOverride(theme: Theme | null): void {
  try {
    if (theme) localStorage.setItem(THEME_STORAGE_KEY, theme);
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Not remembered; see readOverride.
  }
}

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  for (const toggle of document.querySelectorAll(TOGGLE_SELECTOR)) {
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
  }
}

function followDevice(): void {
  if (!readOverride()) applyTheme(deviceTheme());
}

export function toggleTheme(): void {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  writeOverride(next === deviceTheme() ? null : next);
  applyTheme(next);
}

export function initTheme(): void {
  applyTheme(readOverride() ?? deviceTheme());

  darkQuery().addEventListener("change", followDevice);

  // Keep other open tabs in step when the override changes.
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyTheme(readOverride() ?? deviceTheme());
    }
  });

  // Delegated, so toggles added later (the phone menu) work without wiring.
  document.addEventListener("click", (event) => {
    if (
      event.target instanceof Element &&
      event.target.closest(TOGGLE_SELECTOR)
    ) {
      toggleTheme();
    }
  });
}
