# Portfolio V2 handoff · December 18, 2026

## Start here

Round one is complete. [Commit b719786](https://github.com/kych23/personal-website/commit/b71978690ee09afd77baac94f8525b49df64f112) is on `v2-design`. Vercel confirmed the [preview deployment](https://portfolio-g5y4vizrm-kylechu.vercel.app). Signed-out requests redirect to Vercel SSO. Production stays on `main` until Kyle authorizes launch.

- Run `git status -sb` before editing. The existing `AGENTS.md` symlink change belongs to Kyle. Keep this handoff and the private PRD local.
- Before planning features, read [the PRD](v2-redesign-PRD.md). Ask Kyle for it if missing. For completed work and recruiter evidence, see [round one](website-tweaks-rd1.md). Only blank templates remain unchecked.
- Use `-R kych23/personal-website` with `gh`. The local origin still uses the old repository name and GitHub redirected the push.

## Next work by issue

1. [#10 Statline](https://github.com/kych23/personal-website/issues/10) · Compare the published breakdown with the issue’s acceptance criteria. Check the OAuth boundary, backtest figures, limitations and on-demand demo. Kyle owns the recording. Identify missing evidence before changing claims.
2. [#15 Domain and metadata](https://github.com/kych23/personal-website/issues/15) · Kyle already connected kylechu.dev. Verify titles, descriptions, canonical URLs, sitemap and the 1200 × 630 social image for all eight pages, including /resume. Record any remaining discrepancies against the PRD.
3. [#16 Launch](https://github.com/kych23/personal-website/issues/16) · Kyle owns launch. Reconcile the PRD fact ledger with the published copy and existing résumé PDF. Check the signed-in preview on a phone and a physical trackpad. Require green CI, the PRD quality checks and Kyle’s go-ahead before merging.

## Verification and known limits

- [GitHub Actions](https://github.com/kych23/personal-website/actions/runs/50252670486) passed for b719786, including 293 Playwright tests and Lighthouse. GitHub flagged a nonblocking Node 20 deprecation warning for checkout and setup-node. The Lighthouse URL list currently omits /resume. Check it separately before launch.
- Local build, formatting, Astro check, 23 unit tests and 293 Playwright tests passed. Three of four fresh Claude Chrome sessions cleared all seven tasks on the local build. This meets Kyle’s revised bar and replaces the older self-check in #16. The fourth session verified keyboard navigation and download separately. Playwright passed the complete keyboard flow on desktop and phone.
- If revisiting the [About gallery](../src/components/about/Gallery.tsx), wait for enabled controls before reproducing a gesture. The gallery hydrates when visible. Kyle reverted the 90 ms wheel experiment after it failed in use. The restored 150 ms gap can group fast swipes. Preserve that baseline until a new fix is requested.

## Local workflow

Leave Kyle’s dev server on 4321 running. Use port 4330 for a separate preview and stop it when finished. Playwright uses the production build on 4322.

For new visual tweaks, capture before and after at 1366 px and 390 px. Update [DESIGN.md](../DESIGN.md) when visual values change, the PRD section and feedback log when decisions change, and the tweak checklist and done log when verified. Ask before adding dependencies.
