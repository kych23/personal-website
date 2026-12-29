# v2 review: verdict and recommendations

Review of the v2 redesign running at http://localhost:4321/, checked in Chrome on 2026-12-21 at 1512 px (light and dark) and at a 390 px phone width.
Read this alongside `docs/prd.md`, `DESIGN.md` and `docs/website-tweaks.md`. The PRD stays the source of truth.

## Rules for this pass

- Work through the sections in order: P0, then P1, then P2. One section per session.
- After each change, take before/after screenshots at desktop and 390 px widths, in light and dark.
- If a change alters a design value, update DESIGN.md. If it alters a decision, update the matching PRD section and add a dated line to the PRD feedback log.
- Items marked **ASK KYLE** need his answer before you change anything. Ask, then wait.
- Do not deploy. Do not add dependencies without asking.

## Verdict

v2 meets most of what an effective recruiting portfolio needs. The Home page is simple and states the role, the résumé is one click away from every page, the About page is personal and well built, and the visual hierarchy is clear. No horizontal scrolling at desktop or 390 px, and every interaction tested (coursework pop-ups, map pins, Long Island label, depth carousel, bento expand on the last card, résumé page, theme toggle) works as specified.

The gaps are mostly content, not code:

1. Several facts drifted from what Kyle approved (P0).
2. Three known portfolio traps: inconsistent messaging across site and résumé, unexplained acronyms, and filler or instruction copy (P1).
3. A few spec items were dropped or weakened in the build (P1/P2).

---

## P0: Facts that must be fixed before launch

### 1. AWS 88% label is wrong

- **Where:** Experience, AWS RESULT row.
- **Now:** "88% of employee sessions caught with zero false matches"
- **Change to:** "88% precision at 0% false positives" (or "88% precision with zero false positives").
- **Why:** "Caught" describes recall; the figure is precision. These are different metrics, and an interviewer can spot the mismatch. Change this to recall

### 2. LoRA role understates Kyle's work

- **Where:** `/projects/lora`, facts row, ROLE.
- **Now:** "Team project (Cornell CS 4782); I presented the results"
- **Change to:** "Team project (Cornell CS 4782); I wrote the entire implementation and presented it"
- **Also:** In "What I built", the last bullet ends "I presented the results", which repeats the role line. Shorten it to "Plots for accuracy, parameter counts, memory and training curves."
- **Why:** As written, a reader concludes Kyle only presented. He wrote all of the code. Ownership is the first thing an interviewer probes.

### 3. Confirmed result figures were dropped

- **Where:** Experience, RESULT rows for Nonlinear, Pi Delta Psi and Cornell iGEM.
- **Restore as large forest figures (same style as AWS):**
  - Nonlinear: `70%` less manual parsing · `63%` fewer compliance errors · `15+` firms
  - Pi Delta Psi: `200%` more views · `$4,000` raised · `85%` more traffic
  - Cornell iGEM: `Gold` medal · `460` teams · Best Presentation nominee
- **Why:** The Experience format is a three-part story ending in numbers. A RESULT row with no number breaks the pattern and reads weaker than the résumé. Kyle confirmed all of these figures as accurate.
- **Optional:** The CS 4670 TA row may keep a sentence result, or use `170+` students · `20`-person staff.

### 4. Syllaparse was demoted, and its details changed (ASK KYLE)

- **Where:** Home "Selected work" shows 2 cards; Projects shows Syllaparse under "Other projects".
- **Also check:** the stack is Next.js, TypeScript, FastAPI, PostgreSQL, PyMuPDF, GPT-5 mini and Google Cloud Storage. Choose what you think is the most important.
- **Why:** Facts on the site must be defensible in an interview. A wrong stack or team size is easy to check against GitHub.

---

## P1: Portfolio traps and dropped spec items

### 6. Make the site and résumé say the same thing

- **Check every number, title, date and stack** on the site against `public/Kyle_Chu_SoftwareEngineer_2027_Resume.pdf`.
- **Known mismatches:**
  - AWS 88% wording (fixed by P0 #1).
  - CS 4670 stack: site shows Python, NumPy, OpenCV, SciPy; résumé mentions PyTorch and NumPy. Ask Kyle which is correct, then make both match.
  - Statline "Season-to-date average" shows 3.01. The verified backtest gives 3.003, which rounds to 3.00. Rerun or confirm the source, then make the figure and table match.
- **Correction:**
- Use the resume as the ground truth. Ask questions if you are unsure.
- **Why:** Recruiters cross-check the résumé, LinkedIn and portfolio. Any mismatch makes them wonder which version is true.

### 7. Explain acronyms on recruiter-facing surfaces

- **Home and Projects cards, and page meta lines:**
  - "MCP" → "a Claude connector (MCP)"
  - "PPR points per game" → "fantasy points per game" (keep PPR inside the breakdown, defined once)
  - LoRA one-liner: add a short gloss such as "a way to fine-tune large models cheaply"
- **Inside project breakdowns:** define each term on first use (PPR, MCP, GLUE, SST-2, QNLI, RTE, MAE if used). One short clause each.
- **Stack tags** (Kotlin, SQS, DynamoDB and so on) can stay as they are; they are expected labels.
- **Why:** The first reader is a non-technical recruiter skimming. Unknown acronyms on the Home page make the work harder to understand and the candidate harder to remember.

### 8. Cut filler and instruction copy

- **Contact:** remove "Feel free to reach out and connect with me on any platform!" or replace it with useful information (for example, "I usually reply within a day." only if Kyle confirms that is true).
- **About intro, second paragraph:** keep "Outside of work, I love spending time with friends and pursuing new hobbies." Cut "Check out the map below to see where I've been recently, or scroll down to see what I like to do in my free time."
- **Why:** Visitors skim. Lines that welcome or give directions add reading cost without information, and the layout already shows the map and the cards.
- **Note:** the About intro is Kyle's own writing. Propose the cut and confirm with him before saving.

### 9. Make hobby cards look clickable

- **Where:** About, "Outside of work" cards.
- **Change:** add a small affordance matching the coursework tags (a "+" or "More" in the card corner), `cursor: pointer`, and the existing hover lift. Keep the "+" consistent with coursework tags.
- **Why:** Nothing currently tells a visitor the cards open, so most will never see the photos and paragraphs, which are the best personal content on the site.

### 10. Restore artifact previews on project cards

- **Where:** Home "Selected work" and Projects "Project breakdowns" cards.
- **PRD spec (design B):** each card starts with a small original artifact on the surface color: the Statline dot plot, the LoRA paper-vs-mine dot plot, the Syllaparse pipeline diagram. Then the mono meta line, the 25 px serif title, the one-liner and the two links.
- **Why:** Visuals of the actual work are among the most persuasive content on a portfolio. Text-only cards hide the strongest evidence one click deeper.

### 11. Add a GPA line

- **Where:** Experience, Education row: add `GPA 3.72` after the dates, in the same muted style.
- **Why:** Employers expect GPA with the degree, and 3.72 helps Kyle. One line there costs nothing and keeps the Home page clean.

### 12. Open Graph image

- **Add** `og:image`, `og:title`, `og:description` and `twitter:card` to every page. Generate a 1200×630 image in the site palette: name in Noto Serif Display, the hero line in Plex Sans, forest accent, background #F9F8F6.
- **Why:** Kyle will share the link in LinkedIn messages and email, where a preview card is the first thing a recruiter sees.

---

## P2: Polish

### 13. Sharper headshot

- The Home headshot file is 192×192 px but displays at about 190 CSS px on 2× screens, so it looks soft. Export at 400×400 or larger (WebP plus fallback).
- **Why:** The headshot is the first image a recruiter sees; a soft photo undercuts an otherwise crisp page.

### 14. Logo alt text

- All six logos on the Experience page have no `alt` attribute. Add `alt=""` (they sit next to the company name, so they are decorative).
- **Why:** Screen readers announce missing-alt images by file name, which is noise.

### 15. Statline breakdown tidy-up

- Add "Limitations" to the sticky table of contents.
- The result appears twice (figure and full table). Keep the figure, and keep the table behind the existing "Text version" link, or remove the duplicate.
- The "Decision and tradeoff" section now covers Yahoo token storage, not calibrated ranges. If Kyle chose this, note it in the PRD; otherwise ask him which to keep. **ASK KYLE**
- **Why:** The page should read once, top to bottom, with no repeated content.

### 16. Previous/next labels

- Remove the duplicated word: show either the mono "NEXT" label above "LoRA, reimplemented →", or "Next: LoRA, reimplemented →" alone. Same for PREVIOUS.
- **Why:** Repeating the label adds noise to a navigation element that should be scanned instantly.

### 17. Map framing (desktop)

- Crop the map tighter: less empty space over Mexico and the Gulf, and more room above the Seattle pin so it does not sit on the top edge.
- **Why:** The map's job is to frame five places. Empty space pushes the hobby cards further down.

### 18. Beli handle (ASK KYLE)

- The Eating card links a personal social app. Keep it only if Kyle is comfortable with employers seeing that profile.
- **Why:** Personal content helps; linked personal social profiles can be a risk with cautious recruiters.

### 19. Translate popup on the résumé page (added by Kyle, December 21, 2026)

- **Where:** `/resume` in Chrome.
- **Now:** Google Translate offers French to English when the page opens.
- **Change:** stop the popup on that page.
- **Why:** The page has so little text that the accents in “Résumé” read as French. A popup over the header is a poor first impression.

---

## Keep as is

- Hero statement, "unread" Now card with date stamp, View work / Résumé buttons.
- Sticky header and nav order; current-page underline; footer with "Last updated".
- Experience timeline format, logos, coursework pop-ups (including CS 5414), skills as tags.
- About map pins and popovers, Long Island label-only pin, depth carousel, bento expand.
- Résumé page with Download and Open buttons.
- Phone layout, including the map pin leader lines.

## Not yet tested (please check after fixes)

- Lighthouse performance and accessibility (target 90+ on mobile).
- Keyboard-only pass: tab order, visible focus, Enter/Space/Escape on every control, map pins.
- `prefers-reduced-motion`: hero blur, carousel and bento expand should show final states with no motion.
- Every external link (GitHub, LinkedIn, poster) signed out.
- The Syllaparse detail page, if restored.
- A real 390 px device or emulator. This review used a 390 px frame inside the page because the browser window could not shrink.

## Done when

- All P0 items are fixed or answered by Kyle.
- Every number on the site matches the résumé.
- P1 and P2 items are ticked in `docs/website-tweaks.md`, with a done-log row each.
- DESIGN.md and the PRD feedback log reflect every decision that changed.
