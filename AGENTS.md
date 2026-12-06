# Agent rules

Read this file before changing the repository. Then use
[docs/HANDOFF.md](docs/HANDOFF.md) for the implementation map and
[docs/CONTENT.md](docs/CONTENT.md) for approved copy and narrative.
Change the product direction only when the user explicitly requests it.

## Source-of-truth order

- This file owns contributor rules and the active interaction contract.
- [docs/HANDOFF.md](docs/HANDOFF.md) maps the implementation, current handoff,
  commands, and pitfalls.
- [docs/CONTENT.md](docs/CONTENT.md) owns approved publishable copy;
  its `portfolio` frontmatter drives v2.
- [docs/VERSION-2-PLAN.md](docs/VERSION-2-PLAN.md) records the current
  direction followed by historical iterations. Historical descriptions and
  old test counts are not pending tasks.
- Saved agent memories are shortcuts, not a second specification. Verify them
  against these files; correct stale memories rather than overriding the code.

Continue the restored v2 direction. The separate `version-2a` design experiment
was stopped; do not apply its stash, install its design kit, or resume its
tasks without a new request. Inspect the worktree and branch before acting.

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
The tagged `v1.1.0` preserves the old founder-only hierarchy. Its normal-flow
header, credibility-row layout, pre-work booking placement, and button
choreography are not v2 requirements. The sections below apply to the active
site unless explicitly labelled v1-only.

The user has explicitly restored the v1 scroll-built cursor and footer pixel
transition in v2. Keep their shared geometry, opposite-theme palettes, joined
footer silhouette, pointer repulsion, and reduced-motion/visibility behavior.
Use the `portfolio.about` beats for that passage, not the old service-section copy.

The pixel name is also explicitly restored. Keep the Escape-dismissible, every-reload
pixel opening (longer first visit, faster repeats) intentional and bounded. It greets
arrivals from outside the site and reloads only: the user asked that coming back from
within the site (Back to the story, the header name, an anchor, browser back) never
replays it; that return plays a short fade (not a pixel reveal) instead, with the case study's
dock dots flying home to the archive rail.
The user removed the Present-to-Past starfield travel; do not restore it.
The user explicitly requested this opening
sequence: start on the blank page colour (the active theme, not forced dark)
with one pixel at the first pixel of the "P" in the name, labelled
"Everything starts with a pixel." just above it; then reveal the rest of the
name pixel by pixel in a new random order each run, sparse and slow at first,
then accelerating; then let the rest of the page draw itself through random,
stationary pixel patches with a top bias and a smaller side bias.
Randomness dominates, with a new stable pattern per run and no moving edge.
Opening squares, name and patches alike, match the name's filled pixels
(the hero's published geometry and `--hero-pixel-size`), not the
cursor/footer size; keep their dimensions fixed throughout.
There is no visible opening skip button; retain Escape and reduced-motion bypass.
Keep the authorized monochrome pixel portrait in the staggered editorial
name composition (above the name on small screens), and decode it before
the reveal. No outward wave, fill-then-peel sequence,
or additional page/name fade or zoom. Suppress native transition snapshots
only while the opening is active.
The user explicitly requested the scroll story that follows: as you scroll,
the name's own pixels flip (turning over with an RGB back) and rearrange into
"About me.", then one bold, kinetic about scene: five beats (Coffee,
Design, Engineering, Words, People) with large pixel words, statements, and
the interests woven in (productivity and psychology, mechanical keyboard and
vertical mouse, three books, cats), while the scroll-built cursor assembles
beside them, its first pixels rising as steam from a cup of coffee. "That's
me." closes it in readable editorial type. On wide screens the beats travel
horizontally, entering from the right, scrolling up through their sub-steps
when taller than the screen while their interests drop onto a shared desk
along the bottom (the cat lands on the keyboard last), and breaking into pixels that gather into the
cursor as they leave. From "Let me take you back in time, through my journey."
time runs backwards: the past's pixel veil starts as that line is almost gone (no wait); the archive moves against the scroll (content
comes down from above), introducing each group ("At Microsoft.", then "Before
that.") large in the middle before it settles into the rail. After the last
card sinks away and the past has fully cleared, "That was then. What comes
next?" and the Future scroll up normally again, never overlapping the veil. The name no longer docks into the header. Reduced motion skips the
opening and keeps the flips and archive in normal flow. Preserve native links, focus/scroll cleanup, the
semantic name fallback, and source-driven `portfolio.motion` labels.

The user cleared the Microsoft case-study images and recordings for
publication (a password layer may come later). Images live in
`src/assets/work/<slug>/` like every other project (at most 1600px wide);
web-compressed recordings with sound and their posters live in `public/media/`.
Only recordings named by a project's `video` field may ship. Anything new from
an employer still needs the user's explicit clearance before it is committed;
uncleared sources stay in ignored `.local/`, and internal codenames stay off
the site.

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
- Write case-study and concept copy in short paragraphs (one or two sentences,
  blank-line separated) with plain "- " bullet lists where it helps; the user
  finds long blocks hard to read. Mark a few key phrases with `**phrase**`.
  Update the strict schema in `src/site-content.ts` and related parity tests
  when changing the content shape. Do not add silent schema fallbacks.
- Keep the founder-focused AI product/workflow narrative and current free-call
  positioning within the personal portfolio's hiring/collaboration story.
  Reuse `contact.cta` for booking; keep LinkedIn secondary.
  Do not invent prices, durations, metrics, client names, or funding claims.
- The user explicitly authorized naming the pre-Microsoft projects in
  `docs/Projects.md` (Scrappi, e-hallpass, ISM FAST, DoRemember, PixSeat) and
  showing their portfolio visuals. Keep Microsoft internal codenames and
  acronyms off the site and out of this public repository until the user
  confirms them; a content test blocks them by hash. `docs/Projects.md` is
  the user's local, git-ignored source list. Never publish the
  portfolio deck's contact details, team photos, or private investor and
  billing details without approval (see `docs/projects/QUESTIONS.md`).
- Do not restore public email links or the abandoned
  Hairline concept. `docs/CONCEPT.md` is historical, not an implementation plan.

## 3. Preserve the visual hierarchy

- Stay monochrome with restrained RGB interaction accents. Preserve the hero's
  pixel wordmark and pointer-driven RGB blend.
- Keep the persistent v2 header/name anchor and, in this order, the collapsed
  "My story" menu (`labels.chapters`), the Work and Future shortcuts (always to the dedicated `past/` and
  `future/` pages, for quick skimming; marked, not hidden, on their own section),
  and the header's quiet outlined booking action
  ("Let's talk", `portfolio.labels.talk`, to `#contact`; short, and the user
  asked not to say "free"). The footer's booking button says what it does:
  "Book a call" (`contact.cta`). The header's bottom edge is a pixel reading-progress
  row with chapter marks, not a plain rule. Pixel flips are intentional; native scrolling,
  small-screen flow, no-JavaScript links, and reduced-motion access must work.
- Use natural content heights outside the hero, enhanced archive, and cursor
  passage. Do not hide concept rationale or career history to reduce copy.
- V1-only: normal-flow navigation and the contextual booking invitation before
  `#work`. Do not add these to v2 automatically.
- V1-only credibility rows: use matching grids and breakpoints. Place roles beneath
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
- The opening is a separate, intentional geometry contract: use the filled
  name square published as `--hero-pixel-size`, not the cursor/footer token.
  Intrinsic bitmap lettering, portrait pixels, icons, and logo artwork retain
  their own grids.
- Preserve native control surfaces, text, dimensions, and hit areas. V1 button
  perimeter accents are not mounted by the v2 shell; do not add them merely
  because historical guidance describes them. If reusing that effect, use sparse
  quarter-size RGB/monochrome perimeter pixels repelled locally by the actual
  pointer through `pixelScatter`; settle on leave/cancel. No full breakup,
  interior grids, confetti, or timed effects disconnected from pointer motion.
- Reused keyboard/reduced-motion button accents stay static. Keep reduced-motion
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
