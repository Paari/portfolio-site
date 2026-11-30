# Paritosh Pundir — Personal Site

A single-page personal site built with [Astro](https://astro.build). Light,
pixel-and-RGB visual language with interactive line-drawing illustrations from
[`@lucasmarkes/hairline`](https://hairline.lucasmarkes.com/).

## Concept

The current page copy and narrative live in
[docs/CONTENT.md](docs/CONTENT.md). The concept notes below describe an earlier
visual proposal.

The site is a curated story, not a résumé: a generalist designer-developer, told
through a quiet light interface, an RGB accent system, a recurring pixel motif,
and a few hand-drawn isometric "machines" that answer the pointer.

- Design direction and decisions: [docs/CONCEPT.md](docs/CONCEPT.md)
- Build plan and open tasks: [docs/HANDOFF.md](docs/HANDOFF.md)

## Updating content

[docs/CONTENT.md](docs/CONTENT.md) is the source of truth for page copy,
navigation, metadata, accessible labels, profile links, and the booking link.
Edit its YAML frontmatter and save; Astro imports it directly and updates the
development preview. No copy/paste or generation step is needed.

Run `npm run build && npm run test:content` before publishing. The build
validates required fields and animation structure; the tests compare all
rendered text, metadata, labels, and links against the document. These checks
also run during deployment. Components own presentation, not copy.

## Browser icons

[public/favicon-arrow.svg](public/favicon-arrow.svg) is the source artwork.
After editing it, run `npm run icons:generate` and include the generated assets
in the same commit. Tabs have a multi-resolution ICO (16/32/48px), 16/32px PNG
fallbacks, and SVG for browsers that support it. Apple uses a 180px touch icon;
the web manifest supplies 192/512px Android icons. Home-screen icons have an
opaque paper background and padding; the arrow keeps hard pixel edges.

All icon URLs respect Astro's deployment base path. The manifest is generated
from the content document during the build, so its name stays in sync without
duplicating page copy. It opens the normal browser experience, not a standalone
app.

## Tech

- **Astro** — static site, zero-JS by default.
- **@lucasmarkes/hairline** — interactive isometric line figures (ESM, zero
  dependencies). Used via its vanilla DOM API inside Astro client scripts.
- **Lato** — typography.

## Project structure

```text
/
├── docs/
│   ├── CONCEPT.md      # visual + content concept
│   └── HANDOFF.md      # decisions and tasks for the next agent
├── public/
├── src/
│   ├── components/
│   ├── layouts/
│   └── pages/
└── package.json
```

## Commands

All commands run from the project root:

| Command           | Action                                       |
| :---------------- | :------------------------------------------- |
| `npm install`     | Install dependencies                         |
| `npm run dev`     | Start the dev server at `localhost:4321`     |
| `npm run build`   | Build to `./dist/` (`astro check` runs first) |
| `npm run icons:generate` | Regenerate raster icons from the SVG artwork |
| `npm run test:content` | Check the built page against the content document |
| `npm run preview` | Preview the production build locally         |

## Using Hairline

Hairline is ESM and needs a DOM, so mount figures in an Astro client `<script>`
after the target element exists:

```astro
<div id="hero-figure" class="hairline-figure" aria-hidden="true"></div>

<script>
  import { phosphor } from '@lucasmarkes/hairline';
  const el = document.getElementById('hero-figure');
  if (el) phosphor(el, { intensity: 0.6, label: 'A glowing dot matrix' });
</script>
```

Theme the figures to the RGB palette with the `--hairline-*` custom properties —
see [docs/CONCEPT.md](docs/CONCEPT.md).
