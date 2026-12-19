# Praktika — marketing site

Bilingual landing page (English at `/`, Greek at `/el/`) for Praktika, a tool that turns a recorded client meeting into a draft of decisions, owners and dates, each linked to its moment in the recording, which a project manager reviews, approves and sends to the client as a follow-up email in Greek or English. The page is a static Astro build with no framework runtime.

![Desktop hero, English](docs/screenshots/desktop-en.png)

<img src="docs/screenshots/mobile-en.png" alt="Mobile hero, English" width="320">

## Stack

- Astro 7 (static output, i18n routing: `en` default without prefix, `el` under `/el/`), TypeScript
- Plain CSS with custom properties (`src/styles/tokens.css`), no UI kit
- Fonts self-hosted from Fontsource, Latin + Greek subsets only: Commissioner, JetBrains Mono
- Playwright + axe-core for smoke, accessibility and screenshot tests

## Commands

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # astro check + static build into dist/
pnpm test       # Playwright: smoke, axe, screenshots (starts or reuses `pnpm preview`)
pnpm screenshots  # regenerate docs/screenshots only
```

Node 24 (`.nvmrc`). Run `pnpm exec playwright install chromium` once before testing.

## Folder map

```
src/
  components/   one .astro file per page section, SectionFrame (shared section shell), Page (shared page body)
  i18n/         el.ts (source of truth), en.ts, index.ts (Dict type, contact mailto)
  layouts/      Base.astro: lang, hreflang, meta, Open Graph, skip link, font preloads
  pages/        index.astro (el), en/index.astro
  scripts/      hero-sequence.ts (signature animation), reveal.ts (heading reveals)
  styles/       fonts.css, tokens.css, base.css
tests/          smoke, a11y (axe), screenshots
docs/           screenshots/, design-qa.md (QA rounds, Lighthouse numbers)
```

## Design principles

The full contract is in [DESIGN.md](DESIGN.md). In short:

- Charcoal surfaces, cobalt signal paths, an isometric audio processor and a dot grid.
- The imagery is the product: transcript sheet, decision card, email and approval stamp. No photography, no fake logos, testimonials or metrics. Demo data is fictional and labelled as such.
- Every face renders Greek correctly; all-caps Greek is written without tonos.
- The transcript sequence plays on entry (about 3 s), has a replay button and shows its final state with `prefers-reduced-motion` or without JavaScript.
- Keyboard focus ring, skip link, 44px targets, no horizontal scroll at 320px, a dark palette for both system preferences.

Copy edits go in `src/i18n/el.ts` and `src/i18n/en.ts`; both pages share one set of components.

## Deployment

Live: https://marselotska.github.io/praktika-site/ (English) and https://marselotska.github.io/praktika-site/el/ (Greek).

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`, actions pinned to commit SHAs). The workflow sets `SITE_URL` and `BASE_PATH` so links work under `/praktika-site/`; locally both default to the root.

Running tests: Astro 7 `astro preview` detaches, so start it first (`pnpm preview`), then `pnpm test`, then `pnpm exec astro preview stop`.

## Sample studio

The three numbered nodes launch a native dialog. The clip is a fictional Greek sentence synthesized with eSpeak NG. The editable English message uses a local template. No microphone, external model, mail service or customer recording is connected. Set CONTACT only after verifying the mailbox and update the pilot labels and release tests when opening registration. Replace the preview notices with reviewed operator details and terms before selling.
