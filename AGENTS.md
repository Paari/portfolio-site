# Pixel sizing

- Decorative and interactive pixel squares must use the same responsive size
  as the illustrated cursor: cursor, transition, footer texture, and any new
  pixel treatments. Tiny button edge accents are the explicit exception:
  use quarter-size cells derived from `--pixel-size`, not an independent size.
- Canvas effects use `measurePointerCell(width, height) * POINTER_GRID.fill`
  from `src/scripts/pixel.ts`, measured against the illustrated cursor frame.
- `Passes.astro` publishes that filled square size as the root `--pixel-size`
  CSS property. CSS effects must consume this token instead of independent
  pixel dimensions. Its stylesheet default is only a no-JavaScript fallback.
- Animate position, opacity, and colour, not square size. Keep bitmap lettering
  and logo artwork at their intrinsic layout scale.
- Verify equal square sizes after responsive resizing, including narrow mobile
  and desktop layouts. Respect reduced motion and keyboard focus.

## Learnings

- Commit using the verified human contributor's Git identity. Never use an AI
  agent as author, committer, or co-author; omit agent attribution trailers.
  Check `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` before
  committing.
- Keep buttons calm and intact: monochrome fill inversion with shared easing
  and a small arrow nudge on hover and keyboard focus. Use a sparse perimeter
  of tiny RGB/monochrome pixels that repel locally from the actual pointer,
  using shared `pixelScatter` physics, and return on leave or cancellation.
  Do not restore full button breakup, interior grids, or a timed corner
  animation disconnected from mouse movement. Accents must not affect layout
  or hit targets. Preserve visible keyboard focus; reduced motion and keyboard
  focus use a few static edge pixels, with no arrow movement for reduced motion.
- Keep navigation in normal document flow, not fixed/sticky or compacted on
  scroll. Use the contextual booking invitation before the experience section
  to make connecting available again mid-page.
- Theme defaults to the OS until explicitly toggled. Apply saved preferences
  before paint and notify all pixel canvases through `themechange`; derive
  their blend mode from the effective CSS colour scheme, not the OS alone.
  Keep the footer opposite to the page in both themes, including transition
  tiles and bottom texture. Never hide the transition just because it is dark.
- Use custom monochrome `currentColor` SVGs with square or stepped geometry
  for interface icons, not platform emoji. Keep decorative SVGs hidden from
  assistive technology and put accessible labels on their controls.
- Matching list rows must share grid columns and responsive breakpoints rather
  than wrapping independently with flexbox. Keep inline marks centred with
  their text. Align credibility labels and roles to the row's left content
  edge, without extra indentation to account for an inline company logo.
- Keep roles directly beneath their company names instead of separating them
  with slashes in a detached column. Align supporting notes in the next column
  and stack the same structure consistently on mobile.
