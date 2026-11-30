# Agent knowledge base

Read [the repository rules](../AGENTS.md) first. This file explains where the
current implementation lives and why its non-obvious constraints exist.
[CONTENT.md](CONTENT.md) owns the narrative; [CONCEPT.md](CONCEPT.md) is archived
design exploration, not a backlog. There is no instruction to install Hairline.

## Start here

1. Inspect `git status --short`, the current branch, and recent history.
2. Read the relevant content fields and implementation files below.
3. Keep the requested change narrow. Preserve the approved visuals and copy.
4. Build, run content tests, and validate affected UI behavior before committing.
5. Commit/push only when requested, using human attribution exclusively.

## Current product and page flow

The site positions a hands-on product partner for founders and small teams:
AI product planning, design/engineering, and practical AI-assisted workflows.
The primary conversion is a focused conversation, currently free, booked with
the calendar action in the content document. LinkedIn is secondary.

Page order:

1. Normal-flow header: pixel brand, navigation, custom SVG theme toggle.
2. Interactive RGB pixel hero and conversation invitation.
3. Compact credibility rows with roles below company names.
4. AI product/workflow help.
5. Scroll-built cursor: Design, Build, Lead, One picture.
6. Contextual booking invitation immediately before experience/outcomes.
7. Experience markers and anonymous milestones.
8. About.
9. Pixel transition into the opposite-colour conversation footer.

Keep approved outcomes and their qualifications in the content document.
Do not treat cohort acceptance as funding, imply sole authorship of team
outcomes, or republish identifying project names from historical material.

## Implementation map

| File | Responsibility |
| --- | --- |
| [CONTENT.md](CONTENT.md) | YAML copy, metadata, labels, links; Markdown editorial guidance is not rendered |
| [site-content.ts](../src/site-content.ts) | Strict content validation, including animation tuple shapes |
| [index.astro](../src/pages/index.astro) | Page structure, SVG controls, responsive layout, button pixel renderer |
| [Layout.astro](../src/layouts/Layout.astro) | Fonts, global tokens, before-paint theme controller, icon metadata, reveals |
| [pixel.ts](../src/scripts/pixel.ts) | Shared sizing, palette, scattering, canvas and bitmap helpers |
| [PixelHero.astro](../src/components/PixelHero.astro) | Wordmark with pointer-driven RGB channel separation |
| [Passes.astro](../src/components/Passes.astro) | Scroll-built cursor and canonical `--pixel-size` publisher |
| [PixelTransition.astro](../src/components/PixelTransition.astro) | Normal-flow transition, colour cycling, whole-tile repulsion |
| [generate-icons.mjs](../scripts/generate-icons.mjs) | Rebuilds ICO/PNG assets from the SVG favicon |
| [site.webmanifest.ts](../src/pages/site.webmanifest.ts) | Static manifest generated from content and deployment base |
| [content.test.mjs](../tests/content.test.mjs) | Built-copy, link, accessible-label, CTA placement, and raster-icon checks |
| [astro.yml](../.github/workflows/astro.yml) | GitHub Pages build, content checks, deployment |

Astro renders a static site with vanilla client scripts and canvas, not React
or Hairline. Fonts are local Geist, Geist Mono, and Geist Pixel.

## Editing recipes and pitfalls

### Content

Edit quoted YAML fields in `CONTENT.md`; development imports them directly.
There is no copy generator. Production needs a rebuild. A new copy field needs
a matching strict schema field, rendering call site, and relevant parity
expectation. Reuse booking fields rather than duplicating URLs.

### Theme

The inline head controller in `Layout.astro` resolves a saved light/dark choice
before paint. Without a saved choice it follows the OS. Its `themechange`
event refreshes hero, cursor, and transition canvases. The footer has its own
opposite-palette tokens; bottom texture uses its local ink triplet.

Changing the OS alone must not override a saved choice. When testing OS
following, temporarily remove only `portfolio-theme`, then reload or send the
corresponding storage event. Restore the user's original choice afterwards.
Test both mismatches: dark site/light OS and light site/dark OS.
Keep the explicit-dark and no-JavaScript system-dark CSS declarations aligned.
Blocked storage warns but must not prevent toggling for the current page.

### Pixels and the footer

Shared size means the **filled square**, not the cursor cell's full spacing.
Use the illustrated cursor frame as the measurement reference, not each
canvas's viewport. Buttons are the sole decorative-size exception.

The transition is about `68svh` in normal motion and `5rem` in reduced motion.
Its front follows scroll near viewport centre; selected grid blocks cycle
through page/footer colours and RGB, mostly above the front. Pointer movement
repels intact squares, unlike the hero's RGB splitting.

The canvas first paints opaque page colour. Only settled, immovable tiles
form the joined footer silhouette. This is deliberate: a rectangular backing
hides the page-coloured holes, and adjacent fractional rectangles can show
seams. Do not substitute gradients or a decorative footer-top border.

Button particles are a sparse perimeter, not the button's background. They
use pointer events and CSS easing rather than a continuous animation loop.
Preserve resets on leave, cancellation, touch, blur, and motion changes.

### Favicons

Edit [the source SVG](../public/favicon-arrow.svg), then run
`npm run icons:generate`. Commit its generated public assets together:
16/32px PNG, 16/32/48px ICO, 180px Apple, and 192/512px Android icons.
Raster generation keeps hard edges; home-screen icons have an opaque paper
background and padding. SVG is an enhancement, not the only browser format.
The manifest uses normal browser display; no standalone/PWA experience is implied.

## Run and verify

Use Node 20+ and the npm lockfile. On a fresh checkout, run `npm ci`.

```sh
npm run dev
# Open http://localhost:4321/portfolio-site/

npm run build
npm run test:content
git diff --check
```

`npm run build` includes Astro's type check. Content tests inspect `dist/`,
so running them against an old build is not sufficient. CI builds with Astro
and then runs content tests; do not assume CI replaces the local type check.

For affected UI, verify:

- 320px, 768px, 1044px, and a wide desktop: header controls fit; rows and CTAs
  wrap consistently; no horizontal overflow or moving labels.
- Both effective themes, saved preference after reload, OS-following without
  an override, keyboard operation/focus, and reduced motion.
- Footer top matches the page; bottom matches the footer exactly. Repelled
  squares expose page colour, with no rectangular underpaint or join line.
- Cursor, transition, brand pixels, and footer texture share filled-square
  size after resizing; button accents remain quarter-size.
- Icon/manifest requests succeed under the deployment base.

In the shared browser, confirm actual `innerWidth` after resizing and allow
layout/canvas observers to settle before sampling. Preserve existing storage.
Use keyboard navigation when checking `:focus-visible`; pointer focus is not
equivalent. Canvas readback warnings during inspection are not app exceptions.

## Publishing and history

GitHub Pages is configured for `https://paari.github.io/portfolio-site/`.
Asset paths must use the normalized Astro base, not root-relative shortcuts.
Pushing `main` triggers the deployment workflow.

Main history was previously normalized to human attribution. Some older
feature branches retain pre-rewrite ancestry. Start new work from fetched
`origin/main`; inspect divergence before integrating an existing branch.
Do not resurrect old ancestry or force-push to resolve it automatically.
Past approval for a rewrite is not standing permission for future rewrites.
