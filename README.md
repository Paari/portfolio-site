# Paritosh Pundir - Personal Site

**Version 2 draft:** a multi-page personal portfolio about helping people
through design, code, and words: everything is pixels. Explore Present, Past,
Future, and four selected work summaries. See the
[recorded plan](docs/VERSION-2-PLAN.md) before changing direction.
The stable v1 site is preserved by the `v1.1.0` Git tag.

Employer recordings play only in local development from ignored review
copies, never in the production build. See
[the handoff](docs/HANDOFF.md#local-media-and-remaining-editorial-work).

## Version 1 background

A founder-focused portfolio about AI product planning, design, engineering,
and improving workflows. Built with Astro, TypeScript, local Geist fonts,
and interactive pixel/RGB canvases. Light and dark themes share the same
visual language, with an opposite-colour conversation footer.

## Start here

- [Agent rules](AGENTS.md): required constraints and verification checklist.
- [Agent knowledge base](docs/HANDOFF.md): implementation map, recipes, pitfalls.
- [Page content](docs/CONTENT.md): authoritative copy, labels, metadata, links.
- [Archived concept](docs/CONCEPT.md): historical exploration, not active tasks.

## Development

Use Node 20+ and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:4321/portfolio-site/`. Deployment uses the
`/portfolio-site/` base configured in [astro.config.mjs](astro.config.mjs).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run test:content` | Check the built HTML, content contract, links, and icons |
| `npm run icons:generate` | Regenerate raster favicon and home-screen assets |
| `npm run preview` | Preview the production build |

## Content

Edit the YAML frontmatter of [docs/CONTENT.md](docs/CONTENT.md).
[src/site-content.ts](src/site-content.ts) strictly validates it; components
render it directly. Saving updates the development preview without a copy
generator. Production changes require a rebuild.

Run these checks in order before publishing:

```sh
npm run build
npm run test:content
git diff --check
```

The deployment workflow builds and runs content tests on pushes to `main`.
See the knowledge base for the manual theme, responsive, and accessibility
checks needed for UI changes.

## Browser icons

[public/favicon-arrow.svg](public/favicon-arrow.svg) is the source artwork.
After editing it, run `npm run icons:generate` and commit the generated assets
with it. Browsers receive ICO (16/32/48px), PNG (16/32px), and optional SVG;
Apple uses a 180px touch icon, and the manifest supplies 192/512px Android icons.
Home-screen icons retain hard edges on an opaque paper background.

All icon URLs respect the deployment base. The manifest is generated from
the content document and opens the normal browser experience, not a standalone
app.
