# Agent rules

Read this file before changing the repository. Then use
[docs/HANDOFF.md](docs/HANDOFF.md) for the implementation map and
[docs/CONTENT.md](docs/CONTENT.md) for approved copy and narrative.
Change the product direction only when the user explicitly requests it.

## Version 2 scope

The user explicitly requested a different, multi-page personal portfolio.
On `version-2`, follow [the recorded plan](docs/VERSION-2-PLAN.md): Present,
Past, Future, and work-detail pages with hiring and collaboration contact.
The `portfolio` frontmatter in `docs/CONTENT.md` owns this iteration.
The current home narrative is a continuous Present -> Past -> Future scroll.
The user explicitly requested a persistent header/name anchor and a visually
inverted Past archive. Native wheel/touch direction is retained; enhancement
is bounded to suitable desktop viewports and has native small-screen,
no-JavaScript, and reduced-motion fallbacks. Keep Future reachable at all times.
Past stays monochrome except interaction accents; Future introduces RGB.
The v1 single-page hierarchy, hero effect, button choreography, shared cursor
geometry, and footer-transition requirements below describe the tagged
`v1.1.0` implementation; do not reintroduce them into v2 automatically.
Keep attribution, content validation, honest claims, theme persistence,
accessibility, and responsive verification rules in force.

The user has explicitly restored the v1 scroll-built cursor and footer pixel
transition in v2. Keep their shared geometry, opposite-theme palettes, joined
footer silhouette, pointer repulsion, and reduced-motion/visibility behavior.
Use the short `portfolio.craft` narrative, not the old service-section copy.

The pixel name is also explicitly restored. Keep the Escape-dismissible, every-reload
pixel opening (longer first visit, faster repeats) and the brief Present-to-Past
starfield intentional and bounded. Reveal the already-rendered page once via
random, stationary pixel patches with a top bias and a smaller side bias.
Randomness dominates, with a new stable pattern per run and no moving edge.
Opening squares match the name's filled pixels via `--hero-pixel-size`,
not the cursor/footer size. Start sparse and slow, then accelerate smoothly;
keep their dimensions fixed during the reveal.
There is no visible opening skip button; retain Escape and reduced-motion bypass.
Keep the authorized monochrome pixel portrait in the staggered editorial
name composition (above the name on small screens), and decode it before
the reveal. No outward wave, fill-then-peel sequence,
or additional page/name fade or zoom. Suppress native transition snapshots
only while the opening is active.
The later scroll-driven name docking is intentional; it is not an entrance.
Reduced motion skips both. Preserve native links, focus/scroll cleanup, the
semantic name fallback, and source-driven `portfolio.motion` labels.

Employer recordings are local review material only, kept in ignored `.local/`.
The development-only media plugin serves an explicit file allowlist; never
copy these recordings or their posters into `public/` or production output
without publication clearance.

## 1. Work and commit safely

- Inspect the branch, worktree, and relevant code first. Preserve existing
  user changes. Make surgical changes; do not fix unrelated issues.
- Use the verified human contributor's Git identity. **Never use an AI agent
  as author, committer, or co-author. Never add agent attribution trailers.**
  Check `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` before
  committing; verify the resulting author, committer, and message afterwards.
- Use the existing Conventional Commit style: `feat:`, `fix:`, `docs:`.
  Commit or push only when requested. Never bypass configured hooks or signing.
  Do not amend, rewrite history, or force-push without explicit permission.
- Fetch and inspect ancestry before integrating branches. Some old branches
  predate an attribution rewrite; do not blindly merge their old history.
- Keep secrets, profile-source documents, screenshots, local runtimes, caches,
  and build output out of commits. Generated public icon assets are intentional.

## 2. Keep content authoritative

- Edit publishable copy, metadata, accessible labels, and booking/profile links
  in the YAML frontmatter of `docs/CONTENT.md`, not in presentation components.
  Update the strict schema in `src/site-content.ts` and related parity tests
  when changing the content shape. Do not add silent schema fallbacks.
- Keep the founder-focused AI product/workflow narrative and current free-call
  positioning. Reuse `contact.cta` for booking; keep LinkedIn secondary.
  Do not invent prices, durations, metrics, client names, or funding claims.
- Do not restore public email links, identifying project names, or the abandoned
  Hairline concept. `docs/CONCEPT.md` is historical, not an implementation plan.

## 3. Preserve the visual hierarchy

- Stay monochrome with restrained RGB interaction accents. Preserve the hero's
  pixel wordmark and pointer-driven RGB blend.
- Keep navigation in normal flow: no fixed/sticky header or scroll compaction.
  Keep the contextual calendar invitation immediately before `#work`.
- Use matching credibility-row grids and breakpoints. Place roles beneath
  companies and notes alongside; stack consistently on mobile. Recent labels
  and roles start at the row's left edge, without indentation for the logo.
- Use custom monochrome `currentColor` SVG interface icons with stepped/square
  geometry, not emoji. Decorative SVGs use `aria-hidden` and `focusable="false"`;
  controls retain accessible names and visible keyboard focus.

## 4. Share pixel geometry and interaction

- The filled decorative square is
  `measurePointerCell(frame.width, frame.height) * POINTER_GRID.fill` from
  `src/scripts/pixel.ts`, measured against `[data-passes] .passes-frame`.
  `Passes.astro` publishes it as root `--pixel-size`; CSS consumes that token.
  Do not introduce independent square sizes or animate square dimensions.
- Exceptions: button edge accents use one quarter of that shared size;
  intrinsic bitmap lettering, icons, and logo artwork retain their own grids.
- Keep button surfaces, text, dimensions, and hit areas intact. Use sparse
  quarter-size RGB/monochrome perimeter pixels repelled locally by the actual
  pointer through `pixelScatter`; settle on leave/cancel. No full breakup,
  interior grids, confetti, or timed effects disconnected from pointer motion.
- Keyboard/reduced-motion button accents stay static. Keep reduced-motion
  arrow movement disabled and pause animated canvases offscreen/when hidden.

## 5. Treat theme and footer as one system

- Follow the OS until an explicit choice is saved as `portfolio-theme`.
  Apply preferences before paint. Use `html[data-theme]`, shared CSS tokens,
  and the `themechange` event; every pixel canvas must update immediately.
- `readPalette()` derives blending from the effective CSS colour scheme,
  not the OS alone. Keep explicit dark and no-JavaScript system-dark CSS
  palettes consistent. Do not hide the transition in dark mode.
- The footer is opposite to the page: light -> dark or dark -> light.
  Transition tiles, footer copy, buttons, and bottom texture follow that palette.
- Keep one normal-flow, scroll-synchronised pixel front with whole-square
  pointer repulsion. Gaps reveal the actual page colour. The solid footer is
  one joined polygon of settled tiles; no separate edge, rectangular underpaint,
  fractional-cell seams, pinned screen, or independently floating particles.

## 6. Verify before delivering

```sh
npm run build
npm run test:content
git diff --check
```

- Tests read built HTML: always build first. Do not weaken parity checks to
  accommodate duplicated copy. Surface failures instead of claiming success.
- For UI changes, check 320px, tablet, and desktop widths; both themes; an
  explicit theme opposite to the OS; keyboard focus; and reduced motion.
  Confirm no overflow, control overlap, pixel-size drift, or footer join line.
- After editing `public/favicon-arrow.svg`, run `npm run icons:generate` and
  include the generated ICO/PNG assets. Preserve base-aware icon/manifest URLs.
- Report what changed, checks actually run, and commit/push status honestly.
