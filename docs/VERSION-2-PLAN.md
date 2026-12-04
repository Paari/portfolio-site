# Version 2: Everything is pixels

Status: active continuous-scroll portfolio, saved at checkpoint `d7780f5`
on `version-2`. The `version-2a` creative experiment was stopped and stashed;
the user explicitly returned to this v2 direction. Do not resume that
experiment without a new request. The stable v1 baseline is tagged `v1.1.0`.

Read [AGENTS.md](../AGENTS.md) for contributor rules and
[HANDOFF.md](HANDOFF.md) for session setup and implementation details.
The current contract is the summary below. Later sections are the iteration
record: earlier timings, layouts, and test counts are historical, not tasks.

### Current opening contract

- Every reload plays the opening: nominally 4 seconds first visit, 2.4 seconds
  on repeats. The session flag selects pace, never skips it.
- One stationary patch reveal, random-dominant with a top bias and smaller
  side bias; sparse/slow start, continuous acceleration, no moving front.
- Opening squares use the name's filled `--hero-pixel-size`. Cursor/footer
  squares use `--pixel-size`; do not mix these measurements.
- Prepare fonts, name geometry, and portrait decoding before revealing the
  already-rendered page. No second name/page fade, zoom, or assembly.
- No visible opening skip button. Preserve Escape, reduced-motion bypass,
  replay, bounded readiness, native transition cleanup, and focus/scroll cleanup.

### Current project contract

- Past has two chapters: **At Microsoft.** (Windows Experience team) and
  **Before Microsoft.** (client products through Rubico, plus DoRemember).
  Future holds three independent concepts. Grouping, sources, and status:
  [projects/README.md](projects/README.md).
- Pre-Microsoft case studies are built from the user's Figma portfolio with
  cropped, self-hosted visuals. Microsoft and Future entries are placeholders
  until the user answers [projects/QUESTIONS.md](projects/QUESTIONS.md).
- The homepage rewind lists every project, Microsoft first, then
  earlier work from newest to oldest. Every project has a `/work/<slug>/` page.
- Case studies are stories, not galleries: approach, timeline, and visuals are
  one chronological `story`, and each visual appears inside its moment.

## North star

"I help people through pixels. Through design, code, and words."

Make a personal portfolio that lets a hiring manager understand Paritosh's
range quickly, while preserving a direct path for founders and collaborators.
Time travel is the organizing metaphor, not a usability puzzle.

## Current narrative and scrolling architecture

The supplied visual references set the editorial scale: dominant typography,
monochrome imagery, asymmetric composition, and restrained navigation.
Do not copy their artwork, layouts, or branding.

1. **Present / hero:** dominant pixel name, monochrome pixel portrait,
   and the concise introduction. Use staggered, full-width name lines with
   the portrait tucked into their negative space; move it above the name
   on small screens.
   Keep the every-reload opaque-pixel opening. The initial viewport is
   monochrome, with RGB only under interaction.
2. **Rewind / Past:** scrolling down retracts the large name into a persistent
   header anchor. A left rail says "Going back to the past" and offers a
   direct Future shortcut. On suitable desktop viewports, the archive travels
   downward through a pinned frame as native scroll progresses: a visual
   rewind, not reversed wheel deltas or scroll hijacking.
3. **Pivot:** at the archive's end, the pinned scene releases into the normal
   document flow and an editorial handoff introduces Future. No automatic
   cross-page redirect, keyboard trap, or forced jump past readable content.
4. **Future:** normal downward reading, independent AI/design concepts,
   bolder pixel typography, RGB accents and local pointer-driven scattering.
5. **Sign-off:** retain the concise cursor craft narrative and opposite-theme
   pixel footer transition.

Home is now one continuous Present -> Past -> Future narrative, replacing the
two-portal choice screen. Dedicated Past/Future routes and work-detail pages
remain for direct linking. Shared rendering avoids divergent copies.
The full career timeline remains directly accessible in the archive route.

### Interaction contract

- Wheel/touch remain native. No `preventDefault` on scrolling, no body flip,
  artificial smooth-scroll engine, or change to keyboard navigation direction.
- Desktop rewind is bounded to the archive and has Previous/Next controls.
  Small/short viewports, no JavaScript, and reduced motion get a readable
  chronological document instead. Offscreen enhanced panels are inert.
- Hash links must land on the correct section below the persistent header.
  Future is always reachable without completing the rewind.
- Name docking is a scroll transform of the already-rendered canvas; it is
  not another name reveal. Reduced motion keeps a static name/header.
- Clicking Explore past work uses the short starfield and lands on the first
  project. Wheel entry uses the scroll-driven starfield instead, not both.
- Microsoft work stays explicit, and exploration/shipping caveats stay honest.
  Local-only employer media remains excluded from production.

The current architecture supersedes earlier portal-only and normal-flow
header decisions. Natural content spacing remains on case-study pages.

### Current implementation and checks

- The complete pixel name docks into a persistent header without redrawing
  or revealing the name again. The Escape-dismissible intro and opposite footer are retained.
- Desktop archive panels travel downward while native wheel input scrolls
  downward. A measured 200px wheel scroll moved the next panel down 200px.
- Previous/Next controls, a persistent Future shortcut, full-history link,
  correct panel inert state, and a normal-flow pivot are implemented.
- Future is shared between the home chapter and dedicated route, with
  RGB artwork accents and local pixel repulsion that settles on leave.
- Build/type checks and eighteen content/renderer tests pass. The current
  hero was checked at 320, 700, 701, 768, and 1440px in both themes with no
  overflow, header overlap, or portrait-covered name pixels. Reduced motion
  restores native archive order and a static name.
- Employer thumbnails remain dev-only. Production privacy tests still pass.
- The completed v2 work was committed as `d7780f5` before the separate
  experiment, then restored at the user's request. Future commits, pushes,
  and deployment still require a new explicit request.

### Implemented visual interaction refinement

The implemented pass adds editorial scale and responsive depth rather than more
choices or copy: oversized project indices, a local inspection reticle over
clickable previews, layered Future illustrations with connecting paths, and
counter-moving lines at the Past/Future pivot. The archive rail gets a small
reading-progress rule.

Work previews retain one native link and an unmoving hit area. Only artwork
and decorative layers respond to the pointer. Touch/coarse pointers stay
static; keyboard focus gets a static inspection cue. Reduced motion disables
parallax and kinetic type. Hover effects reset on leave, cancel, blur, scroll,
visibility and preference changes; there are no ambient animation loops.
Gallery cards use the original explanatory art consistently in both builds;
private recordings and their posters remain on local review detail pages.

Verification: build/type check and fifteen tests pass. Checked 56 page/theme/
width combinations with no overflow, header overlap, or clipped pivot copy.
Pointer tests confirmed distinct layer movement, connector drawing, an
in-bounds reticle, and an unchanged native link hit area. Touch/cancel resets,
static keyboard inspection cues, and reduced-motion typography were checked.

## Iteration history (not a backlog)

The records below describe decisions and checks at each stage. The current
summary above, agent rules, and handoff take precedence over superseded
layouts, old skip controls, timings, test counts, and delivery status.

### Previous narrative and routes (superseded)

- **Present / home:** name first, an unmistakable professional introduction,
  expressive pixel typography, and two large editorial portals: Past / Future.
  Use one invitation to the chapter choices, not a competing work gallery. No unskippable intro,
  scroll-jacking, cryptic navigation, or fake availability claims.
- **Past:** distinct Microsoft and client-work chapters, followed by a
  readable career timeline. Explain
  how development, design, leadership, and UX engineering connect.
- **Work details:** separate pages for selected projects, with context,
  contribution, approach, outcome, and honest evidence limitations. Keep
  previously anonymized client projects anonymous.
- **Future:** visual explorations of spatial interfaces, intent-led software,
  and AI-assisted making. Mark speculation as speculation. Recorded work
  belongs to Past even when the subject is future-looking.
- **Contact:** a clearly labelled shared section on every route; conversation
  for roles, projects, and collaboration. Keep the existing calendar and
  LinkedIn destinations. Do not invent a resume download or public email.

## Previous visual and interaction direction (superseded)

- **Story pacing:** the sparse, viewport-sized treatment applies only to
  the homepage banner and Past/Future choice. Elsewhere use content-driven
  heights and normal editorial spacing, not a screen for each paragraph or
  project. No fixed-height clipping, scroll locking, or mandatory snapping.
- Explicit meanings everywhere: **Past = work done at Microsoft and with
  clients; Future = independent concepts.** Microsoft concepts undertaken as
  employer work stay in Past, labelled exploratory rather than shipped.
- Keep chapter navigation behind a native disclosure. Concept rationale and
  the career timeline are visible in normal flow, without extra clicks.
  Preserve keyboard and no-JavaScript access.

- Monochrome editorial canvas, generous whitespace, outsized type, thin rules,
  and small archival labels. Keep RGB as a meaningful pixel accent.
- Home's dominant artwork is the restored, pointer-reactive pixel name.
  The hourglass is replaced rather than competing with the name.
- Past leans structured and documentary; Future is more spacious and
  experimental. Maintain the same navigation and typographic family.
- Native cross-document view transitions create a short spatial/time shift.
  Ordinary links remain fully functional without transition support or JS.
- Motion is an enhancement: intentional opening and travel moments, no
  fake network progress, unbounded loader, hover-only information, or autoplay video.
- Honour reduced motion, theme preference, focus visibility, semantic headings,
  native video controls, and readable layouts at 320px and desktop sizes.

## Source and media policy

- `docs/CONTENT.md` remains the source of all publishable words and labels;
  extend its strict schema and built-output tests for the multi-page structure.
- Supplied profile documents establish roles and contributions. The supplied
  screenshot corroborates the separate Microsoft roles. Do not publish private
  contact details or infer an employment end date from a future-dated resume.
- The earlier browser attempt required login. No Figma assets were extracted
  for this checkpoint; check current tool access when needed. Use the supplied
  local portfolio PDF where it provides usable,
  non-sensitive historical evidence; do not make up product screenshots.
- Two local recordings are available: desktop exploration and AI-assisted
  account workflow. Inspect and prepare lightweight local preview media.
  Employer recordings require publication clearance: do not push them or imply
  that exploratory work shipped. Keep review copies outside tracked assets.
- Prefer honest original diagrammatic illustrations when a case study lacks
  cleared screenshots. Label these as explanatory, not production UI.

## Implementation sequence

1. Inventory source material; document this plan.
2. Introduce the portfolio content contract, shared shell, and visual system.
3. Build home, Past, Future, and curated work detail routes.
4. Integrate inspected media in the local draft with poster frames and controls;
   record which assets require publication clearance.
5. Add route/content/media checks; build and test.
6. Validate navigation, transitions, keyboard, reduced motion, themes, mobile,
   tablet, and desktop in the browser. Update handoff with iteration status.

## First-iteration acceptance

- A visitor can identify the person, disciplines, work, and contact path
  without discovering the temporal metaphor first.
- Past and Future are real navigable pages, not homepage anchor aliases.
- Work cards lead to substantive detail pages; no fake buttons or metrics.
- At least the supplied work recordings can be reviewed in the local draft,
  with no autoplay or unsupported delivery/shipping claims.
- Every page has clear navigation back to Present and across the archive.
- Build/type checks and built-page tests pass. No missing local assets,
  horizontal overflow, inaccessible keyboard traps, or reduced-motion travel.
- No commit or push until requested. Publication clearance and Figma exports
  remain explicit follow-ups, not silently completed work.

## Scope decisions for this iteration

This request explicitly changes the v1 product direction. The founder-only
homepage, single-page hierarchy, fixed animation choreography, and mandatory
pre-work booking placement are superseded on this branch. Content ownership,
honest claims, human attribution, accessible interaction, shared theme tokens,
and privacy safeguards remain in force. The tagged release preserves v1.

No CMS, authentication, contact backend, new framework, or dependency is needed.
Public launch and a full set of asset-rich, publication-approved case studies
are separate from this local first iteration.

## Iteration 1 delivery record

- Implemented all seven routes, a shared theme-aware shell, original pixel
  hourglass and explanatory illustrations, four work summaries, and contact.
- Added animated type, pausable hourglass motion, offscreen/hidden suspension,
  reduced-motion behavior, and native cross-document travel transitions.
- Prepared both recordings as silent 960x540 local review copies with posters,
  byte-range seeking, native controls, and `preload="none"`.
- Verified the production build excludes recordings and their posters.
- Build/type checks pass; all eight multi-page content/route/icon/privacy
  tests pass. Checked all seven pages at 320px, 768px, and 1440px in both
  themes: 42 layouts, no horizontal overflow.
- Verified keyboard skip/focus/theme operation, both explicit theme overrides
  against the OS, persisted choice, reduced-motion illustration behavior,
  manual pause, video metadata, decoding, and seeking.
- Browser limitation: the shared integrated tab reports `visibilityState`
  as hidden even after focusing. Chromium therefore skips cross-document
  view transitions during automation. The opt-in and motion CSS are present;
  foreground visual review of travel timing remains necessary.
- Figma is still login-gated. No Figma assets were extracted. Review recordings
  and client artifacts still need publication clearance/selection.
- No commit, push, or deployment was made for this iteration.

## Story pacing refinement (initial interpretation)

The homepage now introduces the idea before offering the two chapter choices,
with no repeated work gallery. Past explicitly separates Microsoft work from
client projects; Future is labelled independent concepts. Projects and
concepts get individual viewport-sized beats, with rationale and career
history available through native disclosures.

Verified build/type checks and nine tests, including work/concept separation.
All seven routes fit at 320px, 768px, and 1440px in both themes. At a 900px
viewport height, the homepage's opening story contains 30 visible words and
the chapter choices begin on the next screen. Keyboard disclosure operation,
Escape/focus return, theme persistence, and reduced motion were also checked.

## Restored v1 pixel interactions

The user explicitly requested the v1 cursor and footer animations in v2.
Reuse `Passes.astro` between the introduction and chapter choices, with only
four short beats: Design, Code, Words, People. Keep the existing RGB assembly
instead of adding a new effect or restoring the old founder-service copy.
The first-view introduction and the Past/Work vs Future/Concepts distinction
remain unchanged; the direct chapter invitation can skip the cursor passage.

Reuse `PixelTransition.astro` immediately before every shared contact footer,
including on direct entry to work pages. On home it measures the restored
cursor frame and shares its filled-square size. Routes without the cursor
resolve the shared `--pixel-size` CSS token instead of rendering a hidden
cursor or omitting the footer effect.

Preserve opposite themes, whole-square pointer repulsion, true page-coloured
gaps, and the joined footer silhouette. Stop animation loops while hidden or
offscreen. Reduced motion shows the completed cursor and a short static
footer edge, with all narrative text still readable.

Verification: build/type check and all ten tests pass. Canvas sampling checks
the exact page-colour top and footer-colour bottom with no layout gap across
the seven routes, three widths, and both themes. The homepage footer matches
the cursor's measured filled-square size. Distinct scroll positions render
distinct cursor states; reduced motion renders the same completed cursor as
the final normal-motion state, removes pinning, and uses an 80px footer edge.
The integrated tab remains hidden during automation, so continuous motion
and live pointer feel should also be reviewed in the visible local preview.

## Clarified spacing scope

The user clarified that minimal visible text and spacious viewport-sized
sections were intended only for the homepage banner and chapter choices.
The earlier global pacing interpretation is superseded.

Work cards, concept entries, case-study sections, page introductions, and
footer content now use natural content heights. Concept explanations and
career history are visible without disclosures. The cursor keeps its v1-like
scroll rhythm rather than a full viewport per step; its RGB assembly and the
footer transition remain intact.

Build/type check and all eleven tests pass. Checked all seven routes at
320px, 768px, and 1440px in both themes: no horizontal overflow or footer
join gap, and no viewport minimum heights on content sections. At desktop,
work cards are about 484px tall, and the sampled case-study text sections
range from 128px to 280px rather than each reserving most of a screen.

## Meaningful motion: pixel to person to past (initial pass)

The user requested a deliberate opening and a more tangible journey into the
Past, without adopting either reference site's visual identity:
[Michael Works](https://michaelworks.design/) and
[Haley Ressl](https://haleyressl.com/aa-admin-refresh).
These are interaction/pacing references, not sources of copied assets or copy.

Sequence:

1. One square and **"Everything starts with a pixel."**
2. A rapid, outward pixel build, followed by a pixel dissolve into the page.
3. The restored **Paritosh Pundir** bitmap name, with v1's local RGB pointer
   separation. The hourglass is replaced, not stacked beside the name.
4. Existing concise craft story and clear Past/Work vs Future/Concepts choices.
5. Present-to-Past links briefly enter a pixel starfield before normal navigation.

The initial opening was 2.4 seconds, once per tab, skippable, and replayable from
Chapters. Past travel is 1.25 seconds, with a direct-to-work skip.
Reduced motion bypasses both; real links still work without JavaScript.
No fake percentage, network-loading claim, permanent moving background,
sound, or extra home-page choice is added. Normal editorial spacing remains
outside the banner/choice scenes.

The session marker is best-effort with explicit storage warnings. Background
tabs defer the initial story, route changes clean up inert/scroll state, and
timeouts prevent a failed animation or slow navigation from trapping the page.

Verification: build/type check and twelve tests pass. All seven routes fit
320px, 768px, and 1440px in both themes, with one semantic heading and no
overflow or leftover inert state. Sampled renderer frames confirm exactly
one initial pixel, an increasing pixel field, a fully clear final frame,
and distinct starfield positions over time. Runtime checks measured roughly
2.42 seconds for opening completion and 1.253 seconds from Past activation
to navigation; skip and reduced motion removed that travel delay. Escape,
keyboard focus containment, focus return, replay, and the session marker were
checked. The shared tab is hidden in automation, so final continuous-motion
feel should be reviewed in the foreground preview.

## Previous opening: outward build and peel (superseded)

The user clarified that **every reload must play the opening**. The first
visit may be slower; subsequent visits should still show the same idea
at a faster pace. The session flag now selects timing rather than skipping.

- First visit: 1.8-second blinking seed, 650ms outward build, 1.05-second peel.
- Repeat: 1-second blinking seed, 400ms build, 650ms peel.
- The phrase appears during the blink. A short monochrome pixel wave expands
  from the centre, settling into a nearly black field.
- Dark, opaque tiles then peel away in patches. Holes show the live website
  underneath; there is no global opacity fade or second text/name entrance.
- The bitmap name is already complete and fonts are ready before the peel.
  A bounded grace period handles readiness failure without trapping the page.
- Keep skip/Escape, reduced-motion bypass, native links, and focus/scroll
  cleanup. Initial deep links bypass the effect; reloading one still plays it.

This supersedes the once-per-tab timing and separate name assembly above.
The existing Past starfield, cursor story, and footer transition are unchanged.

Verification: build/type check and all thirteen tests pass, including the
real before-paint script on repeat and anchor reloads. Runtime completion
measured 3.503 seconds initially and 2.053 seconds on repeat. The name canvas
is populated before opening and has identical pixel data afterwards.
Thirty-six sampled mask frames across both palettes and DPR 1/1.25/2 have
opaque-or-clear peel pixels, no alpha-fade seams, and a completely clear end.
Skip/Escape, focus/scroll cleanup, and mobile/tablet/desktop controls were
checked in both themes. Continuous feel remains a foreground-preview review.

## Confirmed entry refinement: random stationary patches

The user explicitly confirmed this direction before implementation:

- Keep the blinking seed and "Everything starts with a pixel."
- Reveal the already-rendered hero through random, stationary patches in
  one pass. There is no outward/radial motion, fill-then-peel pair, exit
  animation, global fade/zoom, or separate name/text entrance.
- Keep the existing total pace: 3.5 seconds initially and 2.05 seconds on
  repeats, including the 1.8/1-second seed blink.
- Use a stable hash per grid cell so revealed patches never close again.
  At completion the mask is fully clear, so hiding its container adds no cut.
- Suppress native cross-document snapshots only during the pixel opening
  so they cannot layer another entrance on top.
- Preserve every reload, faster repeats, readiness gating, skip/Escape,
  reduced motion, and focus/scroll cleanup.

The hero, scrolling/docking, Past/Future transitions and all other sections
are explicitly outside this refinement.

Verification: build/type check and sixteen tests pass. The renderer regression
checks fixed patch positions, monotonic reveal, opaque masks, random coverage
in every quadrant, and a completely clear final frame. Actual canvas samples
at DPR 1/1.25/2 have no translucent pixels or re-covered patches. Runtime
checks confirm native snapshots are suppressed only during the opening,
the hero pixels are unchanged, and focus/scroll state is restored. Skip,
Escape and reduced motion were checked at 320/768/1440px in both themes.

## Previous side-to-centre entry; retained first-scroll handoff

The user requested more reveal activity at the sides and an accelerating
finish toward the centre. The single-pass reveal keeps stationary patches,
with a random stagger inside a left/right bias and a quadratic clock.
Blinking, readiness, total timing, skip and reduced motion remain unchanged.

The first native scroll moves the hero upward toward visible Past work.
Remove the archive's former starfield-only lead-in and project opacity gate;
the first project is already rendered, visible, and keyboard-accessible when
the section enters view. The scroll starfield is a blended overlay during the
hero departure, not an extra pinned screen. Top-align the archive presentation
so the first gesture can expose actual work rather than empty centering space.
Keep native input, name docking, visual rewind, Future access, and the timed
click-to-Past transition. Archive length/control positions no longer include
the removed intro distance.

Verification: build/type check and all sixteen tests pass. Sampled reveal
coverage progresses approximately 1% -> 20% -> 57% -> 100% across the four
quarters, with stationary opaque-or-clear patches at DPR 1/1.25/2. A real
first 200px wheel gesture moved the hero upward and exposed about 133px of
the first project at 1440x900, with no opacity/inert gate. Previous/Next
positions, final-panel release, the Future shortcut, both theme blends,
small-screen flow, and reduced-motion cleanup were checked.

## Random-dominant entry and pixel portrait

The user found the side-to-centre sequence too linear. Randomness now owns
72% of each stationary cell's arrival threshold; top position adds a 20%
bias and distance from the sides adds 8%. A new seed is chosen once per
opening, not per frame. The gently accelerating clock and total timings
remain; the centre does not wait behind a travelling front.

Remove the visible introduction-skip button. Keep Escape, a source-driven
screen-reader hint, reduced-motion bypass, replay, and bounded cleanup.
Focus the opening dialog itself; the travel mode still exposes its
direct-to-work button.

The supplied photo is processed locally, preserving the original file.
Publish only the cropped monochrome derivative: a 96x128 grid, sixteen
greys without dithering, enlarged sixfold with nearest-neighbour sampling.
Its source-driven alt and responsive hero placement add no extra visible
copy. Wait for photo decoding alongside fonts and the pixel name before
revealing patches, so it cannot pop in afterwards.

The existing first-scroll handoff, name docking, archive, internal travel,
and footer behaviour remain in place.

## Bolder editorial hero

The latest reference requests a stronger composition, not a new identity.
Use oversized, diagonally staggered pixel-name lines spanning the hero,
with the monochrome portrait inset into the upper-right negative space.
Keep the type sharp: do not copy the reference's blur, photograph, branding,
or architectural backdrop. The existing pixel/RGB pointer effect remains.

Place the philosophy and short introduction as small opposing captions
below the name, with one native Past invitation. Mobile tightens the
surname's indent and places the portrait above the name; no-JavaScript
keeps normal-flow imagery. All glyphs belong to the same canvas so scrolling
still docks the complete name into the header without a duplicate entrance.
The opening, internal chapters, and footer are otherwise unchanged.

Verification: build/type check, eighteen tests, and whitespace checks pass.
The responsive checks wait for actual canvas/frame measurements rather than
assuming a short timer means ResizeObserver has settled in a hidden preview.
A real first 200px wheel gesture still exposes roughly 133px of the first
work visual; the name shrinks upward immediately and docks within the
header anchor after rendering settles. Future remains directly reachable.
Keyboard focus, intro Escape cleanup, first/repeat pacing, reduced-motion
bypass, and an explicitly saved dark theme against a light OS were checked.

## Name-sized opening pixels and slower acceleration

The opening now uses the actual filled name-square size published by
`PixelHero.astro`, including on mobile. Its seed and contiguous mask tiles
share that nominal size; device-pixel snapping prevents fractional seams.
This is an opening-only geometry override, not a change to the shared
cursor, buttons, travel, or footer. Wait for the hero measurement before
drawing the seed, and update the opening if the viewport is resized.

Keep the 1.8/1-second blink. Extend the reveal to 2.2/1.4 seconds for
first/repeat visits, for totals of 4/2.4 seconds. The reveal clock starts
at roughly one quarter of its previous rate and accelerates continuously,
finishing at approximately the previous pace. Keep the random/top/side
distribution, stationary patches, ready-page reveal, Escape, reduced motion,
and bounded cleanup.

Verification: build/type check, eighteen tests, and whitespace checks pass.
Actual canvas draw calls confirm equal glyph/seed sizes at 320/768/1440px
in both themes (4.4/9.68/19.36px), without changing the shared footer token.
Raster samples at DPR 1/1.25/2 remain opaque-or-clear and finish fully clear.
The first 1% takes roughly twice as long; the 90-95% segment stays within
about 15% of its old duration. First/repeat runs finish in about 4/2.4 seconds,
without changing the already-painted name. Escape, focus cleanup, and the
reduced-motion bypass remain intact.
