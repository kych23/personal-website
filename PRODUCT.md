# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: a new-grad software recruiter skimming in under a minute.** Typical scenario: filling new-grad software engineering roles, the candidate sent the site in a LinkedIn message, and there are a few minutes before the next call. Their jobs: tell from the first screen what role Kyle wants and when he can start; get the résumé as a PDF to attach to an email; find an email or LinkedIn link to set up a phone screen; learn what he did at Amazon and one result; find something non-work to open a call with. They do all of this on a laptop or a phone, and sometimes with the keyboard only.
- **Secondary: a hiring manager or interviewer who wants technical depth**, for example finding the machine learning project checked against published research and how much of the model it trained.

## Product Purpose

Kyle Chu's personal portfolio (v2 rebuild of kyle-chu.vercel.app), supporting his search for 2027 new-grad software engineering roles in backend engineering and applied AI. It tells a recruiter who Kyle is and what role he wants, and it reaches the résumé, contact or one piece of proof in two clicks or fewer.

Success is the seven recruiter tasks in `docs/v2-redesign-PRD.md` (Audience and success criteria). None of the tasks uses a menu word or says where to click.

| Task                                                                                  | Pass bar                                                             | How it's checked |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------- |
| 1. First screen for 10 seconds: what job, and when could they start?                  | Names backend or applied AI and a 2027 start                         | Self-check       |
| 2. Get a one-page summary to attach to an email                                       | Opens or downloads the PDF in under 10 seconds, from any page        | Playwright in CI |
| 3. How would you reach them for a phone screen?                                       | Finds the email or LinkedIn link in under 10 seconds                 | Playwright in CI |
| 4. What did they work on at Amazon? One result                                        | Describes the work and names 70% or 88% without opening a reflection | Self-check       |
| 5. ML project checked against published research: how much of the model did it train? | Says 0.24% (adapter parameters), or about 295,000 of 125 million     | Self-check       |
| 6. One thing they do for fun                                                          | Names a hobby within 30 seconds                                      | Self-check       |
| 7. Tasks 2 and 3 on a phone, then keyboard only                                       | Same pass bars                                                       | Playwright in CI |

The Playwright tests run at 1366 px and 390 px widths and with the keyboard only, and a failure blocks the merge. Kyle runs the self-checks cold on the preview deploy before launch, timing each one. There is no moderated tester study.

## Positioning

**Verified proof.** Every claim on the site is one Kyle can defend in an interview: numbers come with a baseline and limitations, team projects name exactly what he built, and anything that can't be backed up is cut rather than padded. Depth is available on demand through case studies, which follow a fixed template: problem, what he built, one decision and its tradeoff, an original figure, and an outcome with limits.

## Operating Context

- Usually opened from a link in a LinkedIn message, on a laptop or phone, in light or dark depending on the visitor's device.
- The résumé PDF is attached to emails and forwarded to hiring managers.
- Interviewers open case studies before or during calls; case studies are deep-linkable (`/projects/<slug>`).
- Kyle updates the Now card each semester and adds reflections and videos over time.

## Capabilities and Constraints

- Pages: Home, Experience, Projects (with case studies for Statline and LoRA), About (map, gallery, hobby cards), Contact. The résumé and contact links appear on every page.
- Stack: Astro with Tailwind v4; React islands only for interactive About widgets. Deployed on Vercel. v2.0 launches Feb 1, 2027.
- Every published fact must be marked Verified in the PRD's fact ledger.
- Employer-internal details stay private: no diagrams of employer systems; AWS is limited to the team, role, stack, general description, 70% and 88% figures.
- Not in v2.0: blog, Syllaparse case study, reflections and videos (added when ready).
- Undecided: custom domain name; the exact AWS 88% metric wording (pending Kyle's confirmation); Nonlinear, Pi Delta Psi and GPA figures (pending verification).

## Brand Commitments

- Name: Kyle Chu. Contact: kyleghchu@gmail.com, linkedin.com/in/kych2204, github.com/kych23.
- Voice: first person, plain and short. Numbers carry their baseline. Links name their destination (“LoRA source on GitHub”). No hype words.
- Hero statement (chosen): “I’m Kyle Chu, a computer science student at Cornell building backend services and applied AI.”
- Reference for feel only: akul9092.github.io. The site must not copy its layout, colors or fonts one-for-one; Kyle rejected an early hero as too similar to it.

## Evidence on Hand

- Statline backtest (kych23/statline, rerun 2026-12-17): 2.56 vs 2.75 average error (6.9% lower than the best baseline), 80% interval coverage, 2022–2025 held-out seasons.
- LoRA reimplementation (kych23/LoRA_Re-implementation): SST-2, QNLI and RTE vs the paper's Table 2; 294,912 adapter parameters (0.24%).
- AWS Just Walk Out internship (summer 2026): 70% less manual review; 88% figure cleared, wording being finalized.
- Photos and video: web copies in `src/assets/photos/` (headshots, places, hobbies, LoRA poster) and `public/videos/` (Slope Day and golf clips with posters), made by `npm run media` from the gitignored `media-originals/` folder.
- Do not fabricate: usage numbers, testimonials, Syllaparse accuracy, or any figure not in the PRD's fact ledger.

## Product Principles

1. **Proof over adjectives.** Show a number with its baseline, a figure or a link; never a claim without one.
2. **The recruiter's minute comes first.** Role, start date, résumé and contact never wait on animation, a click into a submenu, or scrolling past decoration.
3. **Depth is opt-in.** Home stays short; case studies and reflections carry the detail for those who want it.
4. **Honest about limits.** Every result states what it does not show, and team work names Kyle's part.
5. **A person, not just a résumé.** The About page shows places and hobbies, so a call can open on something that isn't work.

## Accessibility & Inclusion

WCAG AA contrast in both themes (4.5:1 body, 3:1 large text). The site works by keyboard and on phones (Task 7), with tab order following visual order and visible focus on every link, button and map pin. `prefers-reduced-motion` shows final states. Every image and chart has alt text or a caption with a text equivalent. Videos never autoplay and load nothing until played. No horizontal scrolling at 375, 390, 1366×768 or 1512 px. Lighthouse performance and accessibility at 90 or higher on mobile.
