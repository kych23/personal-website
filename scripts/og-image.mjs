// Renders a 1200×630 Open Graph card for each case study into public/og/,
// in the site's fonts and Forest palette. Run after changing a case study's
// title or outcome: npm run og
import { mkdir, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

/** One card per case study: slug → what the card says. */
const CARDS = {
  statline: {
    title: "Statline",
    line: "Calibrated fantasy football projections inside Claude, with 6.9% lower error than the best simple baseline.",
    meta: "PROJECT BREAKDOWN · PYTHON · LIGHTGBM · MCP · 2026",
  },
  lora: {
    title: "LoRA, reimplemented",
    line: "A from-scratch PyTorch reimplementation that trains 0.24% of RoBERTa-base’s parameters.",
    meta: "PROJECT BREAKDOWN · PYTORCH · HUGGING FACE · 2026",
  },
};

// Inlined as data URLs: a page set with setContent can't load file:// fonts.
const font = async (pkg, file) => {
  const bytes = await readFile(
    resolve("node_modules/@fontsource", pkg, "files", file),
  );
  return `data:font/woff2;base64,${bytes.toString("base64")}`;
};
const FONTS = {
  serif: await font(
    "noto-serif-display",
    "noto-serif-display-latin-400-normal.woff2",
  ),
  sans: await font("ibm-plex-sans", "ibm-plex-sans-latin-400-normal.woff2"),
  mono: await font("jetbrains-mono", "jetbrains-mono-latin-400-normal.woff2"),
};

const page = ({ title, line, meta }) => `<!doctype html>
<html><head><style>
  @font-face { font-family: "Noto Serif Display"; src: url(${FONTS.serif}); }
  @font-face { font-family: "IBM Plex Sans"; src: url(${FONTS.sans}); }
  @font-face { font-family: "JetBrains Mono"; src: url(${FONTS.mono}); }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #f9f8f6; color: #18181b;
         padding: 80px 96px; display: flex; flex-direction: column; }
  .meta { font: 22px "JetBrains Mono"; color: #66625b; letter-spacing: 0.02em; }
  h1 { font: 88px/1.05 "Noto Serif Display"; margin-top: 40px; }
  p { font: 34px/1.4 "IBM Plex Sans"; color: #66625b; margin-top: 28px; max-width: 900px; }
  footer { margin-top: auto; display: flex; justify-content: space-between;
           align-items: center; border-top: 2px solid #2c5c38; padding-top: 24px;
           font: 26px "Noto Serif Display"; }
  footer span { font: 22px "JetBrains Mono"; color: #2c5c38; }
</style></head><body>
  <div class="meta">${meta}</div>
  <h1>${title}</h1>
  <p>${line}</p>
  <footer>Kyle Chu<span>kylechu.dev</span></footer>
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
    await tab.setContent(page(card));
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: `public/og/${slug}.png` });
    console.log(`public/og/${slug}.png`);
  }
} finally {
  await browser.close();
}
