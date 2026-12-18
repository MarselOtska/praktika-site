# Praktika — DESIGN.md

Working name: **Praktika** (πρακτικά = meeting minutes). Trademark search pending before public launch.

## 1. Personality

A Greek editor's desk, not a SaaS dashboard. Calm, exact, literate. The product's promise is *accuracy you can sign*, so the page should feel like a well-set document: ink on warm paper, hairline rules, marginal notes, one stamp of colour where a human approved something.

Three words: **exact, warm, accountable.**

What we refuse: gradient blobs, glassmorphism, bento grids, floating 3D, stock photography of people in meetings, purple, "AI sparkle" icons, emoji, marquee logo walls of fake customers, fake testimonials or fake metrics.

## 2. References and what we take from each (principles, never pixels)

| Reference | Taken |
|---|---|
| Avela (Dribbble, Plainthing Studio) | Real product UI as the hero object; three-word status chips that tell the story. Not taken: flowers, lavender gradient, dither, card cluster. |
| Alma (alma.food) | Serif headline with one italic phrase; product artifact placed directly above/beside the headline, not in a device mockup. |
| Synthesis (synthesis.partners) | Warm cream paper with a single saturated accent; serif at display size carries the brand. |
| Gwern (gwern.net) | Document typography: marginalia, small caps labels, footnote-like detail, reading comfort. |
| Geex (geex-arts.com) | Confidence of a very large serif set with air; numbered list as a typographic event. |
| WeNatal | Upright + italic serif pairing in one line for emphasis. |

## 3. Type

All faces must render Greek with tonos, dialytika and uppercase correctly. Verify with the test string `ΆΈΉΊΌΎΏ άέήίόύώ ϊΐϋΰ ΑΠΟΦΑΣΗ Ζωή Ψυχή`.

| Role | Face | Why |
|---|---|---|
| Display | **GFS Didot** (Greek Font Society) | Greek typographic heritage; high contrast at large sizes; instantly not-generic. Only one weight: use it big, never below 28px. |
| Text / editorial | **Literata** (variable, Greek) | Book-grade text face, italic for emphasis and quotes from transcripts. |
| UI | **Commissioner** (variable, Greek) | Sans for controls, chips, nav, tables. |
| Data | **JetBrains Mono** (Greek) | Timestamps (`00:14:32`), datelines, small labels. |

Scale (fluid, clamp between 390px and 1440px):
- Display XL: 56 → 112px, line-height 0.98, tracking -0.02em (Didot)
- Display L: 40 → 72px
- H3: 24 → 32px (Literata 500)
- Body: 18px / 1.55 (Literata 400); UI 15px / 1.4 (Commissioner)
- Label: 12px mono, uppercase tracking 0.08em (Latin) / 0.02em (Greek — no wide tracking on Greek caps; drop tonos in all-caps per Greek orthography)

## 4. Colour

| Token | Hex | Use |
|---|---|---|
| `--paper` | #F6F2EA | Page |
| `--paper-2` | #EDE6D9 | Sunken panels, transcript sheet |
| `--ink` | #15202B | Text, rules |
| `--ink-2` | #4A5561 | Secondary text (≥ 7:1 on paper) |
| `--rule` | #CFC6B6 | Hairlines |
| `--teal` | #00645B | The one accent: approved, primary CTA, links |
| `--amber` | #B4630A | Needs review (always paired with text label) |
| `--brick` | #A23B2A | Error / not sent (rare) |

Dark mode: ink #F2EDE3 on #12181E, teal lifts to #3FB3A4. Contrast checked AA for all text pairs.

Texture: a 3% SVG fractal-noise paper grain on `body::before`, fixed, pointer-events none. No other decoration.

## 5. Grid and spacing

- 12-column grid, max width 1320px, gutters 24px, side padding clamp(20px, 5vw, 64px).
- 4px base; section rhythm clamp(88px, 11vw, 160px) at every seam.
- A left **margin column** (2 cols on desktop) carries mono datelines and section numbers (`§ 01`), like marginalia. On mobile it collapses into a label above the heading.
- Hairline `1px var(--rule)` dividers between sections, full-bleed.

## 6. Imagery

No photography. The imagery *is* the product: the transcript sheet, the decision card, the email, the approval stamp, a thin audio waveform drawn in SVG. One custom SVG mark: a stylised **σ** (sigma, for σύνοψη/summary) inside a circle, ink stroke — used as logo and favicon.

## 7. Signature moment (hero)

"From conversation to decision." A paper sheet shows three timestamped Greek transcript lines from a fictional agency call. Sequence, once on load (total ≈ 3s):
On desktop two decorative slices settle around each line of the headline while the waveform sweeps across the page. Keep all original text accessible.

1. Line 2 gets a teal underline drawn left→right (400ms).
2. A thin ink connector draws from the underline to a **decision card** on the right (500ms, SVG stroke-dashoffset).
3. Decision card moves out of the selected quote on desktop and rises 8px on mobile with chips: «Απόφαση», owner «Μαρία Κ.», date «Παρ 24/1» with amber «Προς επιβεβαίωση».
4. Amber chip turns teal «Επιβεβαιώθηκε» (180ms).
5. Email preview expands from the decision on desktop and slides up on mobile; a rotated teal stamp «ΕΓΚΡΙΘΗΚΕ» presses in (scale 1.15→1, 220ms, slight ink-spread blur).

`prefers-reduced-motion`: render the final state, no movement. Replay button (small, mono "↻ Ξανά") for curious visitors.

## 8. Motion rules

- Easing: `cubic-bezier(0.2, 0.7, 0.1, 1)` for entrances; 160–850ms; nothing loops.
- Scroll reveals: sections' first heading line rises 12px + fades once, via IntersectionObserver. No scroll-jacking, no smooth-scroll libraries.
- Hover on links: underline thickens from 1px to 2px; buttons darken 6%.

## 9. Page structure (Greek at `/`, English at `/en/`)

1. **Nav**: σ mark + "Praktika", links (Πώς δουλεύει, Ασφάλεια, Τιμή, Ερωτήσεις), language switch `ΕΛ / EN`, CTA «Ζητήστε πιλοτικό».
2. **Hero**: headline «Από τη συζήτηση<br>*στις αποφάσεις.*» + subline + CTA pair + the signature sheet. Complete inside 1280×800.
3. **§01 Το πρόβλημα**: one large sentence set in Literata: the follow-up email nobody trusts. Three marginal facts as mono footnotes.
4. **§02 Ο έλεγχος (the review)**: three-column on desktop, stacked on mobile: Audio + transcript span → Decision with owner/date → Approved email. Each connected by hairline arrows.
5. **§03 Πώς δουλεύει**: three steps with huge Didot numerals 1 2 3: Ανεβάστε, Ελέγξτε, Στείλτε.
6. **§04 Σύγκριση**: table: Χειρόγραφα πρακτικά / Γενικός καταγραφέας / Praktika, rows: Ελληνικά, σύνδεση με απόσπασμα, έγκριση πριν την αποστολή, ημερολόγιο, email στον πελάτη, φιλοξενία ΕΕ. No competitor names.
7. **§05 Εμπιστοσύνη**: four statements with mono labels: EU hosting, audio deleted 7 days after approval, nothing sent without a human, no training on your data. Plain words, no badges.
8. **§06 Τιμή**: two plates: Πιλοτικό 4 εβδομάδων €150 + ΦΠΑ; Συνδρομή €99/μήνα για 10 ώρες. "Prices exclude VAT."
9. **§07 Ερωτήσεις**: native `<details>` accordion, 6 questions (recording consent, languages, calendars, deletion, who sees data, what if it gets a name wrong).
10. **Final CTA**: big Didot line «Το επόμενο email, σωστό από την πρώτη φορά.» + mailto button.
11. **Footer**: giant "Praktika" wordmark clipped at the bottom edge, small print: company placeholder, privacy, terms, "Φτιαγμένο στην Αθήνα".

## 10. Accessibility and performance acceptance

- Keyboard: visible 2px teal focus ring offset 3px; skip link; all interactive ≥ 44px.
- Works at 320px width and 200% zoom without horizontal scroll.
- `lang="el"` / `lang="en"`, hreflang alternates, semantic landmarks, heading order without skips.
- Lighthouse mobile: Performance ≥ 95, Accessibility 100, Best Practices 100, SEO 100.
- Fonts self-hosted, `font-display: swap`, subset to Latin + Greek; total JS < 15 KB.

## 11. Score rubric (must reach ≥ 90 before shipping)

Art direction 20 · Typography 15 · Composition 15 · UX 15 · Motion 10 · Responsive 10 · A11y/perf 10 · Microdetails 5.
