---
name: Kyle Chu, portfolio v2
description: A field notebook of verified work, in forest ink on warm paper.
colors:
  field-paper: "#F9F8F6"
  paper-shade: "#EAE7E1"
  paper-rule: "#DDD9D1"
  graphite: "#18181B"
  pencil: "#66625B"
  forest-ink: "#2C5C38"
  forest-ink-deep: "#234B2E"
  forest-wash: "#DCE2DB"
  on-forest: "#FFFFFF"
  charcoal-night: "#1A1917"
  charcoal-shade: "#25231F"
  charcoal-rule: "#3A3732"
  chalk: "#EDEDEB"
  ash: "#A8A49C"
  moss: "#8DC096"
  moss-light: "#A6D0AE"
  moss-wash: "#2A3029"
typography:
  display:
    fontFamily: "'Noto Serif Display', Georgia, serif"
    fontSize: "3.052rem"
    fontWeight: 500
  headline:
    fontFamily: "'Noto Serif Display', Georgia, serif"
    fontSize: "2.441rem"
    fontWeight: 500
  section:
    fontFamily: "'Noto Serif Display', Georgia, serif"
    fontSize: "1.953rem"
    fontWeight: 500
  title:
    fontFamily: "'Noto Serif Display', Georgia, serif"
    fontSize: "1.563rem"
    fontWeight: 500
  lead:
    fontFamily: "'IBM Plex Sans Variable', system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 450
  body:
    fontFamily: "'IBM Plex Sans Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 450
  button:
    fontFamily: "'IBM Plex Sans Variable', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  nav:
    fontFamily: "'IBM Plex Sans Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 450
  caption:
    fontFamily: "'IBM Plex Sans Variable', system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 450
  meta:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.8rem"
    fontWeight: 400
  tag:
    fontFamily: "'JetBrains Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
rounded:
  tag: "4px"
  button: "6px"
  card: "8px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "64px"
  "9": "96px"
components:
  button-primary:
    backgroundColor: "{colors.forest-ink}"
    textColor: "{colors.on-forest}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "9px 16px"
  button-primary-hover:
    backgroundColor: "{colors.forest-ink-deep}"
  button-primary-dark:
    backgroundColor: "{colors.moss}"
    textColor: "{colors.charcoal-night}"
  button-primary-dark-hover:
    backgroundColor: "{colors.moss-light}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "9px 16px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.graphite}"
    rounded: "{rounded.button}"
    size: "32px"
  tag-accent:
    backgroundColor: "{colors.forest-wash}"
    textColor: "{colors.forest-ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.tag}"
  tag-accent-dark:
    backgroundColor: "{colors.moss-wash}"
    textColor: "{colors.moss}"
  tag-neutral:
    backgroundColor: "{colors.paper-shade}"
    textColor: "{colors.pencil}"
    typography: "{typography.tag}"
    rounded: "{rounded.tag}"
  nav-item:
    textColor: "{colors.pencil}"
    typography: "{typography.nav}"
  nav-item-current:
    textColor: "{colors.graphite}"
  card:
    backgroundColor: "{colors.field-paper}"
    rounded: "{rounded.card}"
  card-figure:
    backgroundColor: "{colors.paper-shade}"
  now-card:
    backgroundColor: "transparent"
    rounded: "{rounded.card}"
  header:
    backgroundColor: "{colors.field-paper}"
    height: "64px"
  header-phone:
    height: "56px"
---

# Design System: Kyle Chu, portfolio v2

<!-- Source of truth: docs/v2-redesign-PRD.md, Visual system section. Pre-implementation: line heights, letter spacing, breakpoints and component paddings other than buttons are not decided there and are left for the build; re-run /impeccable document once v2 code exists. -->

## Overview

**Creative North Star: "The Field Notebook"**

The site is an editorial system that reads like a careful engineer's field notebook: observations set down in forest ink on warm paper, each one labeled and checked. Headings are in a tall, thin display serif, small facts (dates, tags, stacks) are in mono, and everything read at length is plain sans. One quiet accent color and generous margins do the rest. Akul's site is the reference for feel only; the color, serif and signature details must differ.

Restraint is the method. Warm neutrals carry about 90% of every page and forest green is the only accent. Content sits in one centered column with whitespace on both sides at every screen size. Images stay inside the column at medium size. Paragraphs are short, and every section makes its point in a few lines. Light is the default, dark follows the visitor's device, and a labeled toggle overrides either and is remembered.

**Key Characteristics:**

- Forest ink on warm paper: one accent, no gradients or multi-color schemes.
- Three type voices: Noto Serif Display for headings, IBM Plex Sans for reading and UI, JetBrains Mono for code and small metadata.
- Flat: 1 px borders, no shadows.
- A 960 px centered column with fluid side padding; nothing full-bleed.
- A dark theme that is its own warm charcoal palette, not an inversion.

## Colors

Warm, low-chroma neutrals with a single forest green. Every text pair passes WCAG AA in both themes.

### Primary

- **Forest Ink** (#2C5C38): links, the primary button, accent tags, the availability dot, the current-page underline and the focus ring. 7.3:1 on Field Paper.
- **Forest Ink Deep** (#234B2E): primary button hover (light).
- **Forest Wash** (#DCE2DB): accent tag background (light), Forest Ink at 14% over Field Paper.
- **Moss** (#8DC096): the dark-theme accent, filling every Forest Ink role. 8.5:1 on Charcoal Night.
- **Moss Light** (#A6D0AE): primary button hover (dark).
- **Moss Wash** (#2A3029): accent tag background (dark).

### Neutral

- **Field Paper** (#F9F8F6): page background (light). Cards use it too, set off by their border.
- **Paper Shade** (#EAE7E1): surface (light) for card figure areas, tags and code blocks.
- **Paper Rule** (#DDD9D1): rules and card edges (light).
- **Graphite** (#18181B): body text and headings (light). 16.7:1.
- **Pencil** (#66625B): metadata and captions (light). 5.7:1.
- **On Forest** (#FFFFFF): primary button label (light). 7.8:1.
- **Charcoal Night** (#1A1917): page background (dark), lighter than near-black; also the primary button label on Moss. 8.5:1.
- **Charcoal Shade** (#25231F): surface (dark).
- **Charcoal Rule** (#3A3732): rules and card edges (dark).
- **Chalk** (#EDEDEB): body text and headings (dark). 15.0:1.
- **Ash** (#A8A49C): metadata and captions (dark). 7.1:1.

### Named Rules

**The One Accent Rule.** Forest (Moss in dark) is the only accent. No second accent, no gradients, no purple, blue or teal tones.

**The Ninety Percent Rule.** Warm neutrals carry about 90% of every page. Tag backgrounds use the accent at 14% over the page background, never a full-strength fill.

## Typography

**Display font:** Noto Serif Display (fallback Georgia), Medium 500, normal width (100%). Medium replaced Regular 400, which read a little too thin. It carries the name, page titles, section headings and the hero sentence.
**Body font:** IBM Plex Sans, loaded as the variable font (fallback system-ui), at 450 and Medium 500. Body text sits at 450, a touch heavier than Regular 400, which read thin on warm paper; the variable file costs the same as the static 400 and 500 it replaced. It carries body text, nav, buttons and captions.
**Mono font:** JetBrains Mono (fallback ui-monospace), Regular 400. It carries code, dates, tags and other small labels.

All three fonts are free on Google Fonts. Sizes follow a major third (1.25×) from a 16 px body. On phones the ratio eases to about 1.2 through `clamp()`, so the largest titles fit a 390 px screen. Headlines scale with the viewport but stop at a maximum near Akul's size, well below Maggie Appleton's.

### Hierarchy

- **Display** (Noto Serif Display 500, 3.052rem / 48.8 px, step 5): the largest display size.
- **Headline** (Noto Serif Display 500, 2.441rem / 39 px, step 4): page titles.
- **Section** (Noto Serif Display 500, 1.953rem / 31.3 px, step 3): section headings and the hero sentence.
- **Title** (Noto Serif Display 500, 1.563rem / 25 px, step 2): card titles, the header name, and the smallest serif heading.
- **Lead** (Plex Sans 450, 1.25rem / 20 px, step 1): lead paragraphs.
- **Body** (Plex Sans 450, 1rem / 16 px, step 0): body text at 16–18 px in short paragraphs, with long prose held to about 65 characters (about 640 px).
- **Button** (Plex Sans 500, 0.875rem / 14 px): button labels and small controls (the Menu button, view switches, the case-study contents list).
- **Nav** (Plex Sans 450, 1rem / 16 px): header nav items, level with body text so they don't look small beside it. Résumé uses Medium 500.
- **Caption** (Plex Sans 450, 0.8rem / 12.8 px, step −1): captions.
- **Meta** (JetBrains Mono 400, 0.8rem / 12.8 px, step −1): dates and other small metadata.
- **Tag** (JetBrains Mono 400, 0.75rem / 12 px): tags.

### Named Rules

**The Hairline Floor Rule.** Noto Serif Display is set at 24 px and up only, because its hairlines fade at small sizes. This is why the header name sits at step 2 (25 px).

## Layout

- **Container:** at most 960 px, centered, with side padding `clamp(20px, 6vw, 96px)`. That is about 23 px on a 390 px phone and 61 px at 1024 px; at 1366 px the margins are about 203 px per side.
- **Reading width:** long prose held to about 65 characters (about 640 px).
- **Grid:** 12 columns with a 24 px gap. Featured cards are 2 across on desktop and 1 on phones.
- **Spacing:** a 4, 8, 12, 16, 24, 32, 48, 64, 96 px scale. Sections are 96 px apart on desktop and 64 px on phones.
- **Images:** inside the content column at medium size; nothing full-bleed.
- **Header:** sticky on desktop and phones (about 64 px tall on desktop, 56 px on phones), with the page background and a 1 px bottom border. Anchor jumps are offset so headings are not hidden under it. The name sits left in Noto Serif Display. On the right: nav (Experience, Projects, About, Contact), Résumé (same-tab link to /resume) and a labeled theme button. The current page is underlined 2 px in forest.
- **Phone header:** a text "Menu" button opens a full-width panel with every page, Résumé and the theme switch. It closes with Escape.
- **Footer:** on every page, with LinkedIn, Email and GitHub links labeled by name and centered (the full addresses live on Contact). Below them, in muted meta text, “Last updated: Month Year” at bottom left (the build date, New York time) and © 2026 Kyle Chu at bottom right.

## Elevation & Depth

Flat. Separation comes from 1 px borders and the Surface tone, never from shadows.

**Shadow Vocabulary:** none. `box-shadow` is not used.

### Named Rules

**The Pencil Line Rule.** Edges are 1 px border-color lines. A hovered or focused card lifts 2 px and its border turns forest; it gains no shadow.

## Shapes

Corners are 8 px on cards and photos, 6 px on buttons and 4 px on tags. Borders are 1 px in the border color. Map pins are open forest rings with a 28 px click area.

## Components

Every interactive element shares one focus ring: a 2 px forest outline with a 2 px gap, shown only for keyboard focus (`:focus-visible`). All state colors pass WCAG AA in both themes.

Controls are not text. Buttons, header links, featured cards and closed hobby cards cannot be selected and draw no text caret, so a click never leaves Chrome's blinking caret in their words. Prose stays selectable and keeps its caret.

A "+" means "opens more here". Coursework tags and closed hobby cards both show it in forest on the accent wash, filling forest on hover. On a hobby card it is a 32 px square in the top right corner, level with the icon tile, and Close takes its place when the card opens.

### Buttons

- **Primary:** forest fill, Plex Sans Medium 14 px, 9 × 16 px padding, 6 px corners; one per view. Hover: fill #234B2E (light) or #A6D0AE (dark). Pressed: moves down 1 px. There are no disabled buttons.
- **Secondary:** 1 px border, text color, same size. Hover: the border turns the text color.
- **Icon button:** 32 px square with a 1 px border and a spoken label (for example, the theme toggle). States as secondary.

### Links

Forest, underlined 1 px with a 3 px offset. External links end with an arrow and open a new tab. Hover: the underline thickens to 2 px.

### Navigation

Plex Sans 16 px, muted. Hover: text color. The current page is in the text color with a 2 px forest underline. Résumé is always forest, Medium weight.

### Favicon

A Forest Ink K from Noto Serif Display Bold sits on a rounded white square. The SVG outlines the glyph with slightly thicker hairlines for small tabs. The media script renders the 64 px PNG fallback from that SVG.

### Tags

- **Accent:** JetBrains Mono 12 px, forest on #DCE2DB (light) or #2A3029 (dark), 4 px corners. Static.
- **Neutral:** JetBrains Mono 12 px, muted on Surface, 4 px corners. Static.

### Experience

Role headings and Education pair each organization name with a 64 px square logo and a 16 px gap. Below 768 px, use 52 px logos and a 12 px gap. Use the Bowers mark for the teaching role and the Cornell seal for Education. The logos are decorative because the organization names appear alongside them.

Skills reuse static neutral stack tags. Course buttons use the accent wash, a plus sign and a minimum height of 32 px (40 px below 640 px). Each opens a native dialog with a mono course number, a serif title and a Plex Sans description. Place it 8 px from its button when space permits. Keep 16 px clear at the viewport edges and cap the width at 480 px. Long descriptions scroll inside the dialog.

### Cards

A 1 px border, 8 px corners and no shadow, on the page background. Featured artifact-preview cards open with the project’s results chart, drawn small on the Surface color with its text at 12 px; side by side, their chart areas share one height so the titles line up. Hover or focus: the card lifts 2 px and its border turns forest. The whole featured card opens its project breakdown; the GitHub link sits above that area.

### Project poster

A breakdown can show one poster photo after the write-up, above the previous and next links, at the full width of the reading column, with 8 px corners and a muted meta-size caption 12 px below.

### Project navigation

Home and Projects share the same featured cards. Their links read “Project Breakdown” and “GitHub”, with the project title included for screen readers. Repository links in Other projects and on individual breakdowns also read “GitHub”.

Desktop contents links use native smooth scrolling. Section headings clear the sticky header by 16 px where space allows. Reduced motion keeps jumps instant.

### Home hero

The noninteractive 192 px square portrait keeps its original color and 8 px corners in every state. Below 768 px it stacks above the statement at 128 px, with 32 px above it. The heading and Now card fill the same column. Balance the heading at 1.35 line height. Set Kyle’s name in Noto Serif Display Bold 700 without a background. The two specialties are plain text in accent-colored Noto Serif Display Medium Italic.

Reveal all 18 words, including both specialties, at 50 ms intervals with a 600 ms blur and rise. Reduced motion shows the complete heading immediately.

### Now card

An 8 px accent dot precedes the JetBrains Mono "NOW" label and date. The status below uses Plex Sans and wraps naturally across the full inner width. The card has an accent fill at 5%, a 1 px accent border at 20% and 8 px corners. The dot is decorative. The status is static and updated by hand.

### Reflection toggle

Forest text with a plus icon. The plus becomes a minus when open, and the toggle reports open or closed.

### Text / Video switch

Two segments in a 1 px bordered group. The selected segment is filled forest.

### About gallery

The gallery adapts [React Bits Depth Carousel](https://reactbits.dev/components/depth-carousel) with GSAP. Limit each drag or horizontal scroll gesture to one slide. Leave vertical scrolling and pinch zoom to the browser.

Show the active photo at its original aspect ratio. Up to three previews recede to the right with 1,000 px of perspective, a 22° tilt and 175 px between depth levels. Each step adds 1 px of blur and reduces brightness by 14%. The horizontal step is 10% of the gallery width, tightening to 7% below 600 px. The stack loops in both directions, with the first photos previewed behind the last item.

Use 620 ms ease-out movement on release and instant changes for reduced motion. The 44 px arrows and position counter sit beside the caption on desktop and above it on phones so caption length never moves the controls. The gallery waits for user input. Video playback stops on navigation or a switch to Map.

### Map pin

An open forest ring with a 28 px click area. Selected: filled and larger. Focus: an outer ring.

## Do's and Don'ts

### Do:

- **Do** use Forest Ink (#2C5C38) and Moss (#8DC096) as the only accent, with tag backgrounds at 14% accent over the page (#DCE2DB, #2A3029).
- **Do** cap content at 960 px with `clamp(20px, 6vw, 96px)` side padding, and hold long prose to about 640 px.
- **Do** set Noto Serif Display at Medium 500, normal width, 24 px and up only.
- **Do** keep body text at 16–18 px in short paragraphs.
- **Do** use JetBrains Mono for code, dates, tags and other small labels.
- **Do** separate with 1 px borders; cards lift 2 px with a forest border on hover and focus.
- **Do** give every interactive element the same 2 px forest focus ring with a 2 px gap, for keyboard focus only.

### Don't:

- **Don't** add shadows, gradients, multi-color schemes or a second accent (no purple, blue or teal).
- **Don't** make dark mode an inverted light mode; use the warm charcoal palette.
- **Don't** place anything full-bleed, or let headlines grow past the 48.8 px display size.
- **Don't** copy Akul's (or any reference site's) layout, colors or fonts one-for-one.
- **Don't** add disabled buttons, or more than one primary button per view.

### Contact and résumé

Place the Contact invitation 16 px below the heading and the links 32 px below the invitation. On the résumé page, pair the heading with Download PDF and Open PDF. Let the actions wrap below the heading on phones. The embedded document keeps its US Letter proportions. Keep both actions outside the viewer for browsers without inline PDF support.
