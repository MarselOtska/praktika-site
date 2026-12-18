# Design QA log

Scored against DESIGN.md section 11: art direction 20, typography 15, composition 15, UX 15, motion 10, responsive 10, a11y/perf 10, microdetails 5.

## Round 1 — 78 / 100

First full render, all screenshots read.

| Area | Score | Notes |
|---|---|---|
| Art direction | 17 | Paper, ink and one teal accent read as an editor's desk. No decoration beyond grain. |
| Typography | 11 | Hero headline broke into three lines ("Από τη / συζήτηση / ..."): GFS Didot is wide in Greek. Price "150 €" had a wide gap before the euro. |
| Composition | 11 | Hero email card and stamp sat on top of the decision card chips ("Παρ 24/1" hidden). Sections had 320px seams, too airy. |
| UX | 12 | Mobile transcript lines wasted a 4.4em time column; mobile table row headers stuck at 22% width ("Σύνδεση / με / απόσπασμα"). |
| Motion | 9 | Sequence ran as specified. |
| Responsive | 7 | Above issues on 390px; English headline wrapped to three lines on desktop. |
| A11y / perf | 7 | Not yet measured. |
| Microdetails | 4 | Stamp invisible in dark mode (multiply blend on dark paper). |

## Round 2 — 91 / 100

Fixes:
- Hero headline: fluid size capped at 80px beside the demo (72px for English), so both languages set on two lines at 1280 and 1440; larger again when stacked below 1024px.
- Stamp moved to straddle the right edge of the email, email body padded so text never runs under it; on mobile it sits on the bottom edge.
- Section padding reduced to clamp(72px, 8.5vw, 128px) per side.
- Mobile transcript: timestamp and speaker on one line, quote full width below.
- Comparison table: mark and text in one flex cell (wrapped text aligns), mobile rows as labelled blocks at full width.
- Price set as numeral plus raised euro (after the number in Greek, before it in English).
- Final CTA: one italic teal phrase, as in the hero.
- Dark mode: stamp drawn without blend mode.
- Replay button: visible text starts the accessible name (fixes Lighthouse label-content-name-mismatch).
- Hero font preloads per locale (Didot + Literata, Greek or Latin subset).

| Area | Score |
|---|---|
| Art direction | 18 |
| Typography | 14 |
| Composition | 14 |
| UX | 13 |
| Motion | 9 |
| Responsive | 9 |
| A11y / perf | 9 |
| Microdetails | 5 |

Remaining honest deductions: privacy and terms links are placeholders (`#privacy`, `#terms`); Lighthouse simulated mobile performance on the Greek page is 92, below the 95 target (see below); the decision card chips are static, not interactive.

## Automated checks (round 2)

- `pnpm build` (astro check + build): 0 errors, 0 warnings, 0 hints.
- Playwright: 24 passed (smoke 8, axe 4, screenshots 12).
  - Hero bottom within 800px at 1280x800 in both languages.
  - No element outside the viewport at 320px in either language.
  - `document.fonts.check` passes for all four faces with `ΆΈΉΊΌΎΏ άέήίόύώ ϊΐϋΰ ΑΠΟΦΑΣΗ Ζωή Ψυχή`.
- axe-core (WCAG 2.0/2.1/2.2 A+AA and best-practice), light and dark, both pages: 0 violations of any impact.
- JavaScript shipped: about 1.8 KB, inlined (hero sequence + reveal).

## Lighthouse 12, mobile

| Page | Throttling | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|---|
| `/` | simulated (default) | 92 | 100 | 100 | 100 | 2.6 s | 2.7 s | 0 | 0 ms |
| `/en/` | simulated (default) | 95 | 100 | 100 | 100 | 2.3 s | 2.6 s | 0 | 0 ms |
| `/` | devtools | 100 | 100 | 100 | 100 | 0.9 s | 0.9 s | 0.001 | 0 ms |
| `/en/` | devtools | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0.02 | 0 ms |

Run against `astro preview` on localhost. The simulated FCP is driven by the font bytes (about 280 KB of woff2 across four families, Latin + Greek): every page needs the Latin subsets too, because spaces and digits live there. Options if the 95 target must hold under simulation: drop the Literata italic, or subset the Latin files further.
