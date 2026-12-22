// Renders the 1200×630 link preview images into public/og/, in the site's
// fonts and Forest palette: one per case study, plus site.png for every other
// page. Run after changing the hero sentence, or a case study's title or
// outcome: npm run og
import { mkdir, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

/** File name → what the card says. Every key but `site` is a case study slug. */
const CARDS = {
  // The Home hero sentence; its highlights are the green phrases there.
  site: {
    title: "Kyle Chu",
    line: "A computer science student at Cornell interested in building reliable <em>backend systems</em> and <em>AI products/platforms.</em>",
  },
  statline: {
    title: "Statline",
    line: "Calibrated fantasy football projections inside Claude, with 6.9% lower error than the best simple baseline.",
    meta: "PROJECT BREAKDOWN · PYTHON · LIGHTGBM · CLAUDE CONNECTOR · 2026",
  },
  lora: {
    title: "LoRA, reimplemented",
    line: "A way to fine-tune large models cheaply, rebuilt from scratch in PyTorch. It trains 0.24% of RoBERTa-base’s parameters.",
    meta: "PROJECT BREAKDOWN · PYTORCH · HUGGING FACE · 2026",
  },
};

// Inlined as data URLs: a page set with setContent can't load file:// fonts.
const font = async (pkg, file) => {
  const bytes = await readFile(resolve("node_modules", pkg, "files", file));
  return `data:font/woff2;base64,${bytes.toString("base64")}`;
};
const FONTS = {
  serif: await font(
    "@fontsource/noto-serif-display",
    "noto-serif-display-latin-500-normal.woff2",
  ),
  sans: await font(
    "@fontsource-variable/ibm-plex-sans",
    "ibm-plex-sans-latin-wght-normal.woff2",
  ),
  mono: await font(
    "@fontsource/jetbrains-mono",
    "jetbrains-mono-latin-400-normal.woff2",
  ),
};

const page = ({ title, line, meta }, isSite) => `<!doctype html>
<html><head><style>
  @font-face { font-family: "Noto Serif Display"; src: url(${FONTS.serif}); }
  @font-face { font-family: "IBM Plex Sans"; src: url(${FONTS.sans}); font-weight: 100 700; }
  @font-face { font-family: "JetBrains Mono"; src: url(${FONTS.mono}); }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #f9f8f6; color: #18181b;
         padding: 80px 96px; display: flex; flex-direction: column; }
  .meta { font: 22px "JetBrains Mono"; color: #66625b; letter-spacing: 0.02em; }
  h1 { font: 88px/1.05 "Noto Serif Display"; margin-top: 40px; }
  p { font: 450 34px/1.4 "IBM Plex Sans"; color: #66625b; margin-top: 28px; max-width: 900px; text-wrap: balance; }
  em { color: #2c5c38; font-style: normal; white-space: nowrap; }
  .site h1 { font-size: 128px; margin-top: 0; }
  .site p { font-size: 42px; margin-top: 36px; max-width: 1000px; }
  footer { margin-top: auto; display: flex; justify-content: space-between;
           align-items: center; border-top: 2px solid #2c5c38; padding-top: 24px;
           font: 26px "Noto Serif Display"; }
  footer span { font: 22px "JetBrains Mono"; color: #2c5c38; }
</style></head><body class="${isSite ? "site" : ""}">
  ${meta ? `<div class="meta">${meta}</div>` : ""}
  <h1>${title}</h1>
  <p>${line}</p>
  <footer>${isSite ? "" : "Kyle Chu"}<span>kylechu.dev</span></footer>
</body></html>`;

// Every case study links /og/<slug>.png, so every one needs a card here.
const PROJECTS = "src/content/projects";
for (const file of await readdir(PROJECTS)) {
  const source = await readFile(resolve(PROJECTS, file), "utf8");
  const slug = file.replace(/\.mdx?$/, "");
  if (/^caseStudy:/m.test(source) && !(slug in CARDS)) {
    throw new Error(`${file} has a case study but no card in og-image.mjs`);
  }
}

await mkdir("public/og", { recursive: true });
const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [slug, card] of Object.entries(CARDS)) {
    await tab.setContent(page(card, slug === "site"));
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: `public/og/${slug}.png` });
    console.log(`public/og/${slug}.png`);
  }
} finally {
  await browser.close();
}
