# Agent knowledge base

## Active iteration: version 2

### Start a new agent session here

1. Read [AGENTS.md](../AGENTS.md), then this active section and the current
   contract in [VERSION-2-PLAN.md](VERSION-2-PLAN.md).
2. Inspect `git status --short --branch` and recent commits. Continue from the
   requested/current branch; do not switch to `main` as a setup step.
3. Use `portfolio.*` in [CONTENT.md](CONTENT.md), the strict schema, and the
   components below. The v1 references and old delivery records are not a backlog.
4. Scope the requested change, preserve user work, then run the checks below.
   Commit or push only when requested, with verified human attribution.

The approved v2 checkpoint is `d7780f5`. After trying a separate `version-2a`
direction, the user explicitly returned to v2. The unfinished experiment was
preserved in a local stash named
`version-2a exploration before restoring version-2`; use `git stash list` to
inspect local state, not a hardcoded stash index. Do not apply or resume it
without a new request. There is no active taste-skill runtime or design kit
in the restored repository.

Use the tracked documentation as the handoff between agents and machines.
Memories should hold only durable technical/workflow invariants, not current
branch status, personal profile details, absolute local paths, or temporary
tool-authentication results.

Start with [VERSION-2-PLAN.md](VERSION-2-PLAN.md). The user has explicitly
requested a personal portfolio organized around Present / Past / Future,
with work detail pages and a hiring/collaboration path. The sections below
this update document the tagged v1 implementation, not v2's page structure.

- `src/pages/index.astro`: continuous Present -> About (cursor beats) ->
  reversed archive -> pivot -> Future.
- Pixel flips (`src/scripts/flip.ts`, `src/scripts/flip-scenes.ts`): a scene is
  a tall section with a sticky stage; scrolling through it moves every filled
  square of one pixel phrase to a square of the next, each turning over (RGB
  back) on its own random delay with a gentle left-to-right sweep. The hero
  scene (`[data-hero-flip]`) uses the name's own geometry from
  `pixelGeometry()` and flips into `portfolio.about.flip` while the rest of the
  hero fades. Phrases use the wordmark glyphs in `pixel.ts` (`PIXEL_CHARACTERS`);
  the schema checks they spell their sentence. Reduced motion, no JavaScript,
  or a stage that does not fit keep plain text in normal flow.
- `src/components/PixelArt.astro`: pixel-art SVG drawings (keyboard, mouse,
  mind, books, cats) defined as character grids, all drawn at one pixel scale
  (`--art-unit` per grid row) so they read consistently. In the about beats
  they are captioned objects, not hoverable cards. They animate while a
  `[data-art-host]` ancestor is `[data-live]` (the active beat) or hovered.
- `src/components/RewindArchive.astro`, `src/scripts/story.ts`: bounded desktop
  visual rewind with native scroll and Previous/Next controls. It runs back in
  time, against the scroll: the column-reversed track moves down as you scroll
  (`trackOffset`), so content arrives from above. The scroll is a sequence of
  one-stage steps (`rewindSteps`/`rewindState`): a prelude where the journey
  invitation (`.rewind-invitation`, `portfolio.journey.title`) sinks away and
  the past starts arriving as it is almost gone (the user wanted no wait); a
  veil step where the past finishes arriving and the rail appears; per group, an intro where `.rewind-intro` drops the title
  into the middle and then moves and scales it onto the rail's group title
  while the previous cards sink and the group's first card descends; one step
  per project; an outro where the last cards sink, the rail fades, and the past
  clears within its first half; the pinned stage lets go just after that
  (`OUTRO_END`), so the pivot scrolls up right after the past has cleared, never overlapping
  the veil and without a blank screen (the user found the old gap read as the
  site ending). A group's last card never holds: it keeps
  moving through its step and fades as it goes (`LAST_TRAVEL`). Past the
  invitation the past arrives pixel by pixel: `.past-veil`, a fixed canvas,
  fills with squares of the theme's `--past-tone` in a random, top-first order
  (a few squares at the moving front flash red, green, or blue),
  and `--past-dim` on the root tints the header to match; both clear again in
  the outro. Cards are centred in the stage. A test checks visible cards never move
  up while scrolling down. The wheel is
  never intercepted. Small/short/reduced-motion screens get normal document flow.
- EXPERIMENT, easy to remove: `src/components/JourneySummary.astro` and
  `src/scripts/journey-summary.ts` (optional `portfolio.journeySummary`). After
  the past's veil, two archive steps show the whole career clubbed by company
  (Microsoft, Rubico, Independent, from `past.timeline`): it fades in over
  the end of the veil and holds on the present year, then a big pixel year
  flips back to the first year while a playhead lights each lane, the total
  ("15 years of making things, since 2011") appears. Then it zooms into the
  Microsoft years without scaling: the blue mark widens in its own row until it
  spans the stage, breaking into smaller squares (no large block of colour, as
  the user asked), staying below the year; everything else steps back,
  and the year flips forward to when it began. The year then drifts onto "At
  Microsoft." (already set in the middle behind the past-toned backdrop),
  shrinking to its size, while the summary breaks into pixels over it, so
  2025 pixels into Microsoft. "Present" is the reader's today: the build renders the
  summary for no-JavaScript readers and the browser re-renders it with the
  current date (`summaryMarkup`), so the year rolls over without a rebuild.
  Static summary on small screens and with reduced motion. To remove: delete those two
  files, the `<JourneySummary/>` line, the content block and schema line, and
  the tests marked EXPERIMENT; the archive only adds its steps when the
  component is on the page.
- `src/components/FutureChapter.astro`: shared concepts on home and the
  dedicated Future route. Each concept has a large pixel number in its colour
  (CSS `attr(data-number)`, so no extra text), its title in pixel type, the
  question as the hook, a principle "stamp", and a pixel scene on graph paper
  (`FutureArt.astro`) standing on the about desk's dotted floor. The scenes
  have no text nodes (words are drawn with `textBitmap`) and play only while
  in view (`data-live`); the pointer tilts them by a pixel. Multitasking: the
  cursor carries a piece of work from laptop to phone to AR glasses and back.
  NoDesign: noun chrome dissolves pixel by pixel and the verbs FOCUS, REFINE,
  COMMIT take its place. Fluid continuity: a crossed-out cloud, devices linked
  peer to peer, one piece of work composing across them. Reduced motion shows a
  still frame of each.
- `src/pages/past.astro`: "At Microsoft." and "Before that." chapters
  (explicit project `collection`) and a visible career timeline.
- `src/pages/future.astro`: independent concepts with visible rationale; each
  card links to its concept page.
- `src/pages/future/[slug].astro` + `src/styles/concept.css`: one page per
  concept (`portfolio.future.experiments[].concept`) with the case-study type
  scale: an interactive sketch (`illustration`), the problem, the ambition,
  an optional "In practice" chapter (`practice.cases` drawn with
  `Vignette.astro`, or NoDesign's `practice.examples` in
  `NoDesignExamples.astro`), how it could work (opened by an optional
  `secondary` sketch), and open questions. It ends with the projects' end row
  (`.next-block`, reused, not restyled, as the user asked) without the dots: Back to the
  future on the left, the next concept on the right (`labels.next · 02 / 03`). `ConceptSketch.astro` renders any
  sketch type from `src/components/concepts/`: `desk` (pick up, carry, put
  back; `desk-sketch.ts`), `multitasking` and `nodesign` (phases on native
  radios read by CSS `:has()`, with a meter from `concept-sketch.ts`; NoDesign
  booking in `nodesign-sketch.ts`), and `fabric` (devices composing a task;
  `fabric-sketch.ts`). Controls that need scripts start disabled. Sketch copy,
  including labels inside the stage, lives in CONTENT.md.
- `src/pages/work/[slug].astro` + `src/styles/case-study.css` +
  `src/scripts/case-study.ts`: nine project pages. A `stage: "case-study"`
  page has a pixel-type project name, facts, and a "What changed" figure strip,
  then numbered chapters: context (the brief as a large question, a lead, a
  business/people/opportunity grid, contribution with skills and tools), one
  dated `story` (each moment may carry a figure, a quote, and up to two
  visuals), the outcome, and learnings. An optional `system` field (one centre,
  exactly six parts) renders `SystemMap.astro`, a text-based explainer that
  replaces the generic illustration at the top of the page. An optional
  `canvas` field (five working groups) renders `SpatialCanvas.astro` and
  `src/scripts/spatial-canvas.ts` instead: a viewport onto a canvas three
  screens wide and two tall that pans by drag or arrow keys, settles on the
  nearest group, marks off-screen groups at its edges, and shows a minimap.
  Without JavaScript it shows the whole canvas with disabled controls; with
  reduced motion it does not travel on its own. A project has one explainer.
  A story moment may also carry a `reach` (canvas desktop, "Go back to the
  desk."): `ReachMap.astro` is a static top-down diagram, at arm's length
  (70 cm), of two 27-inch monitors and one 49-inch ultrawide (each about 80
  degrees of view) and one 27-inch screen on the canvas (about 46 degrees), with
  the zone straight ahead shaded and the screen parts beyond it faded where the
  head turns; on the canvas the other groups wait beside the screen and slide in.
  The angles are real geometry; no comfort-zone degree is claimed in copy. It
  replaced an interactive desk metaphor, which the user found added nothing over
  the opening canvas interactive; this one argues reach, not space, with new
  information. Case-study context, contribution, and story
  bodies may mark key phrases as `**phrase**` (rendered by `Emphasis.astro` as
  `<strong class="key">`: full ink and weight 600, nothing drawn over the words,
  which the user found looked crossed out; tests check each renders). Story
  bodies, contributions, outcomes, and concept problems are YAML block text read by
  `Prose.astro`: a blank line starts a paragraph, and lines starting with "- "
  form a plain bullet list (small square bullets). The user writes in short,
  skimmable paragraphs: keep blocks to one or two sentences. A moment's optional
  `part` (title and one-line note) opens a group of the story with a large numbered
  heading; moments in a grouped story use h4 titles. The user wanted each
  responsibility (AI usage card, design system, AI workflow) to read as its own part. A moment may also carry a `spec`
  (`SpecSheet.astro`: a long specification cut into readable `spec-*` parts in a viewer
  one screen tall, chapter tabs on top and a part index beside one fitted stage, so
  the user never scrolls away from the toggles; parts may carry text `notes`; no
  zoom; every image is described by its container) or a
  `beyond` (`BeyondScreen.astro`: a static vector of the canvas past the monitor,
  placed before the AR photo, which serves as proof). Its floating windows are flat
  and straight on one faint plane around the monitor (the user found skewed,
  rotated windows off), with no sight lines, and the headset rests on the desk. The story rail styles target only
  `.case-story > ol`, so lists inside a moment are not drawn as the rail.
  An optional `videoIntro` introduces a local recording. `stage: "placeholder"` renders known
  context with a "case study in progress" notice. The "About the evidence" block
  was removed from every detail page at the user's request; sources live in docs/projects.
- Case-study interactions are progressive: a stepped pixel reading-progress
  bar, a story rail that fills in whole cells with an RGB active marker, a
  read-along brief, split-flap figures, an end row in two groups: Back and the magnifying project dots
  together on the left (as in the dock), centred on the middle of the capitals of the next
  project's name, which is the large right-hand anchor (the page starts heavy on
  the left and ends heavy on the right, pointing onward); no divider line; no box or
  fill, as the user wants lines only where essential; the next link reads as a
  link through movement: it leans toward the pointer and its pixel arrow slides
  and turns red), centred
  recordings, and static slide compositions with clean edges (the user
  removed the pixel dissolve that once broke up multi-image groups). Avoid
  reveal or scroll-linked motion on these blended frames; it lags.
  Images are intentionally not zoomable.
  Reduced motion skips the read-along and scramble; all type
  sizes and squares derive from `--pixel-size`.
- `docs/projects/`: the per-project working record (sources, Figma node IDs,
  unpublished details) and `QUESTIONS.md` for the user. Not published.
- `src/assets/work/<slug>/*.webp`: project visuals cropped from the Figma
  portfolio, referenced from CONTENT.md as `"<slug>/<name>"` and validated
  by the schema. The homepage rewind lists every project, Microsoft first.
- `src/scripts/kinetic.ts` (mounted once by `Portfolio.astro`): the shared,
  progressive motion vocabulary. `data-scramble`/`data-count-up` decode text
  or figures once in view (real text stays in a visually hidden copy);
  `data-read-along` + `Words.astro` light statements word by word;
  the old RGB pixel trace on hover was removed entirely (the user found it made
  headings look clickable, and the next-project card now carries its own hover);
  `data-pixel-reveal` dissolves a visual out
  of `--pixel-size` cells. Reduced motion and no-JavaScript show final text.
- Rewind grouping: each group starts with a `.rewind-group-start` heading
  (large in normal flow, visually hidden when pinned). When pinned, the rail's
  decorative `.rewind-group` shows the current group, its count, and one
  half-cell dot per project; each group's title arrives through its intro step.
- `src/layouts/Portfolio.astro`, `src/styles/portfolio.css`: shared shell,
  navigation, contact, responsive editorial layout and native page transitions.
- `src/components/TimeIllustration.astro`, `WorkCard.astro`: original
  explanatory visuals, not fake product screenshots.
- `src/scripts/preview.ts`: shared local preview depth/inspection reticles
  and scroll-coupled pivot typography. It leaves links and hit areas in place,
  resets on leave/scroll/blur, and respects coarse input and reduced motion.
  `TimeIllustration.astro` consumes the preview offsets for layered windows
  and pointer-triggered connector drawing.
- `docs/CONTENT.md` -> strict `portfolio` schema -> rendered pages. Existing
  v1 YAML fields/components remain for reference and do not drive v2's layout.
- Shared `Layout.astro` still owns fonts, icons, and the before-paint theme.

### Pixel opening

The user explicitly restored the v1 pointer-reactive `PixelHero.astro` name.
It replaces the hourglass on home, keeps one real text `h1`, and fits even
320px layouts. Reduced motion disables pointer movement. The opening assembles
the name pixel by pixel on the page colour before the rest of the page appears.
The user-authorized photo is a local monochrome derivative: the studio headshot
drawn as head and shoulders in pixel halftone (the user picked this look over plain
blocks and a tile mosaic; the outdoor photos needed their busy backgrounds cut out,
which read as a strange cut-out). The photo crops through the hair, so the crown is
rebuilt as a squarer superellipse fitted to the hair's edges, and ink is drawn only
inside a hand-fitted head, neck and shoulder silhouette whose edge cells always get
a small square, so the head is complete where the light washes out the cheek and
the white shirt still shows its shoulder lines (the user asked for both shoulders,
at the photo's own gentle slopes: from the neck about 18-20 degrees down on each
side). The shoulders run out to the frame and break into pixels at its sides and
bottom instead of being cut. 45x60 cells drawn 12px each (`data-pixel-columns` on
each img), one square per cell. Each theme uses its own page ink, as the name
does: `paritosh-pixels.png` grows dark squares with shadow;
`paritosh-pixels-dark.png` uses the same texture as light mode (solid squares, side
by the square root of tone) in the dark theme's light ink, grown with light so the
face keeps its true tones. Its tones start at the skin's own range (lo .53, span
.73, CLAHE slope 3), so cheeks and features vary in size as they do in light mode,
and a faint floor keeps the hair as fine dots. The silhouette's outer cells are
at least half size (the user asked for a stronger outer border in dark mode),
and the user rejected the softer grey-opacity variants. Both drawings set the
pupils explicitly: a 2x2-cell block at each iris centre measured in the photo
(the turned face made the far eye smaller, so the grid caught the eyes unevenly),
solid ink in light mode and empty in dark mode, each with one small catchlight
in its top-left cell, so the eyes match in size and read in both themes. Below the jaw it
blends into the light drawing's squares, so the neck and
shoulders have the same shape in both themes (the user preferred the light one's). The user tried a plain inversion and rejected it. CSS swaps them by
`data-theme` or the system scheme; both are decoded before the opening and only the light one carries
the alt text. In the opening the portrait does not arrive in the page's big
patches: `paintOpening` keeps its frame covered and opens each halftone cell from
a tiny dot to full size at a random moment, so the pixels appear small and grow
to their tone (the user asked for small dots, not blocks).
On desktop the portrait sits on the name's grid: PixelHero publishes
`--hero-cell`, `--hero-tail-centre` (the centre of the last line's last two
letters, "IR") and `--hero-last-line-top` on the name row, and the portrait spans
10 by 13.3 name pixels, centred over "IR". Its ink ends at 90% of the image height,
so it is placed with that ink one name pixel above the surname (touching "IR"
felt too low to the user): the head rises a little above the first line's caps
and the shoulders hover just over "IR", balancing the first line. The
empty bottom overlaps the surname with `pointer-events: none`, so the name's RGB
blend still works there. The blend's grid passes behind the head, not over it:
`paritosh-pixels-mask.png` (the solid silhouette, cell by cell, written by the same generator;
it leaves out the faded shoulder and chest rows, which overlap the surname, so it never
notches "IR")
masks a page-coloured `::before` under the drawing (`--portrait-mask`). No frame line or
corner cut: the head stands free on the page. The content test checks each cell
holds one square of the theme ink.
The generator lives in the session notes, not the repo. The current hero is an editorial composition: full-width,
staggered name lines, a portrait tucked into the upper-right negative space,
and two small captions below. On mobile the portrait moves above the name
and the surname uses a tighter right alignment. No-JavaScript layout keeps
the portrait in flow. `textBitmap` accepts optional line indents; the existing
unindented callers retain their geometry. The hero flip paints its own canvas
over the hidden name canvas while it runs.

`PixelJourney.astro` owns the bounded opening;
`src/scripts/journey.ts` paints its deterministic frames.
`portfolio.motion` owns labels. The opening runs on every homepage load from
outside the site and on reloads, but not when arriving from inside the site
(same-origin referrer under the home path), with an anchor, or via back/forward.
Arriving at `#work-<slug>` skips the cross-fade and keeps the page content hidden
(`html[data-returning]`) until the layout above the archive has stopped moving
(a few still frames after fonts load, not a timer) and sits on the project,
then fades it in (`data-revealing`), so nothing else of the homepage shows first.
Meanwhile the header stays, the page waits in the past's tone, and the
header's pixel edge rewinds in steps from the start to the project's place:
it waits .3s and then takes 1.1s (28 steps) so the rewind plays into the
fade-in visibly, each chapter mark lighting as the head passes it (`--mark-at`);
the user found a quicker rewind went unnoticed (the user found a blank white wait looked broken; not a pixel reveal, which
reads as the opening). Pages record `portfolio-left-at` on pagehide, so an arrival moments later counts
as in-site even when the browser sends no referrer. Coming back uses the
site's normal page-entry fade (the view transition); the user did not want a
pixel effect there, as it reads as the opening. Otherwise:
6.2 seconds initially and 3.1 seconds on repeats. `portfolio-intro-seen`
selects the pace, never suppresses the opening. It starts on the page colour
of the active theme with a single pixel at the first pixel of the "P"
(`blink`: 2.6/1.1 seconds, blinking briefly, labelled just above it). The
rest of the name then lights pixel by pixel in a seeded random order,
sparse and slow, then accelerating (`name`: 2.1/1.1 seconds). Finally the
page draws itself: stationary patches reveal in a random-dominant pattern with
a top bias and a smaller bias from both sides (`reveal`: 1.5/0.9 seconds),
while the finished name stays on top, exactly over the hero's own canvas.
A new seed is chosen once per run; the reveal has no straight moving edge.
There is no outward wave, fill-then-peel phase, global fade, zoom, or separate
text reveal. Name pixels and mask tiles use the name's filled square:
`PixelHero.astro` exposes `pixelGeometry()` (filled squares in viewport
pixels, in bitmap order, so the first is the first pixel of the name),
`--hero-pixel-size`, and `pixelheromeasure`.
Mask pitch equals that size, with device-pixel snapping to avoid seams;
it does not divide by the cursor fill factor. While the name is unmeasured,
keep a blank page-colour cover rather than displaying a wrongly placed pixel.
If the page is scrolled when the opening begins (a restored reload), it plays
at the top and the scroll position returns afterwards.
Resize measurements update the opening.
Cursor and footer geometry retain their shared `--pixel-size`.
Historical button perimeter accents derive from that token if reused; they
are not mounted by the active v2 shell.
Fonts, `pixelheroready`, and portrait decoding settle before any
patch opens (the finished name holds until then), with a bounded readiness
deadline. Native transition snapshots
are suppressed while the opening flag is present; internal transitions are
unchanged once it clears.

There is no visible opening skip button. Escape dismisses it, with
screen-reader guidance and focus on the dialog itself. It is replayable from the "My story" menu; hidden initial tabs defer it.
Reduced motion and direct anchor navigation bypass it, but a reload at an
anchor still plays it. A head watchdog reveals the site if initialization
fails; no-JavaScript visitors see the semantic page.

The hero has no link out of the story; a small scroll cue sits under the
caption (`home.scrollCue`): a tiny pixel cursor drags a pixel down a dotted
rail in steps, and each drop lights the next square of a red, green, blue tray
beside a quiet mono label. The user found a larger cue in the name's gap too
dominant; keep it subtle. Reduced motion shows a still frame.
The user removed the Present-to-Past starfield travel: links to the Past are
ordinary links. Background content is inert only while the opening is active.
Keep cleanup on pagehide for back/forward-cache restoration.

The user explicitly requested a persistent header in the revised architecture.
The header shows the brand name as text; the hero name no longer docks into it.
It is compact (`--story-header`: 64px, 56px on small screens) and takes the
past's tone while the archive is pinned, rather than reading as a separate bar.
The footer (`#contact`, `portfolio.contact`) follows the v1 conversation
layout, rewritten for the v2 goal: the title, a lead covering design leadership, AI
products, and workflows, "Three ways we could start" (a leadership role, an AI product, a
workflow; pixel numbers with red, green, and blue squares), then the call's
scope and the booking note beside a solid booking button and a
LinkedIn outline button, over the dotted pixel rule.
The user asked for the primary action in the header: `.header-book` (outlined and quiet,
"Let's talk", `portfolio.labels.talk`, calendar icon) links to the footer's booking
call at `#contact`; below 700px only its icon shows, keeping the accessible
name. Same-page jumps to `#contact` ("Let's talk", in the header and the chapter
menu) and to `#present` (the header name, and the footer name on the home page)
run `src/scripts/pixel-jump.ts` instead of cutting or smooth-scrolling through the
whole story: squares of `--pixel-size`, in the destination's colour (the footer's
opposite theme for #contact), cover the page in a random pattern biased toward the
direction of travel (~0.3s), the page jumps while covered, then they clear (~0.45s).
A rare square at the moving front is red, green, or blue. The square size resolves `--pixel-size` through layout (a probe element), because on
pages without the cursor scene the token is `0.7rem`; parsing it as a number drew 0.7px
squares and froze project pages for about a second. Focus moves to the
destination; modified clicks and reduced motion keep the native jump. The user asked
for a subtle, interactive move here rather than a blank instant jump. Instead of a bottom rule, `.header-edge` is a row of small pixels that
fills with ink as you read the page, with a taller mark where each chapter
(Present, Past, Future, Contact) begins and a leading pixel cycling through
red, green, and blue (script in `Portfolio.astro`).

The name flips into "ABOUT ME." (one line, `about.flip`), which lands exactly
on the about heading: an SVG drawn from the same pixel bitmap (`phraseBitmap`
in flip.ts), with the title text visually hidden for assistive technology.
`.about-pin` overlaps the end of the hero scene, so the heading is already
pinned (sticky) where the name began, the top-left of PARITOSH
(`--about-pin-top`/`--about-pin-left`, measured by flip-scenes.ts), larger than
the beat words below; it takes over from the
canvas (`data-flip-done`), stays while the intro rises to meet it, then the
two scroll on together. The user asked for a smaller, pinned heading here.
The user subsequently requested the v1 cursor and footer animation back:
`Passes.astro` is the about scene (`#about`, `portfolio.about`): an intro, then
five beats (Coffee, Design, Engineering, Words, People), each with a large
pixel word sized to fit its column, a statement, and a body on the left; its
interests are notes beneath it under `portfolio.about.desk` ("On my desk").
On wide screens the same interests are also objects on a shared desk along
the bottom of the scene (`.passes-desk`, decorative `PixelArt`, no labels).
The coffee cup lands first, once the cursor's cup has turned to steam, and
keeps steaming; the notebook (a to-do list with checks ticking in and a line
being written, plus a pen: productivity and journaling) comes with Design.
Each beat's objects drop in,
squash, and settle as the beat arrives, then stay, so the desk fills up as you
scroll (coffee and notebook, keyboard and mouse, books); the current beat's objects are
lit and animate while the rest dim. The cat lands on the keyboard last, and
the keys type under it. In the vertical flow the desk is hidden and each note
shows its drawing. The copy is written so notes add to their beat rather than
repeat it. Kinetic type (`[data-kinetic]`, motion allowed only): the script
splits the beat word and note titles into letters and the statement into
words at runtime, keeping the original text in a visually hidden copy, so
built HTML and parity tests are unchanged. The beat word trails in and closes
up as it lands (`--enter`); the statement rises word by word (`data-arrived`);
each note title plays its own line once landed (`data-shown`): the keyboard
types with a green caret, the vertical mouse's letters stand upright,
productivity converges into focus, the books drop, the cat hops. Steam drifts above the coffee cup from the start. The active beat is bold and coloured, the others
recede; each beat's heading line carries the index: five pixels with this
beat's lit in its colour, then its number and label (`.step-ticks`). The cursor assembles across the
beats: a cup is drawn first and the red pixels rise from it as steam before
settling (design), green builds row by row (engineering), blue lifts in
(words), and the channels register for people. On wide screens (900 x 640 and
up, motion allowed) the beats run horizontally: `.passes-scroll` pins the body
and only one beat is visible at a time. The script builds a timeline in pixels
(`beats`): a short lead-in while the steam rises, then per beat a settle, a
vertical scroll through whatever is taller than the stage above the desk
(beats are centred and normally fit), another settle, and the move to the next beat (about 0.57 of a
screen, so the next beat glides in); it sets the scroll length to match.
Progress is read live each frame, then eased by `scrollFollower` (pixel.ts):
a time-based exponential approach (0.12s) so mouse-wheel notches glide instead
of jumping, with no per-frame lerp (that once lagged, then jumped). Each beat
anchors: it eases into place and holds for about half a screen of scroll (the
user found shorter holds slid away before they could be read). The archive uses the same follower; large jumps snap. Dissolve masks are pre-decoded
blob URLs, so swapping levels mid-scroll does not stall a frame. The next beat waits off the right edge; a leaving beat
shrinks toward the cursor's centre, in both axes, so content above or below
the stage also gathers into the shape, and breaks into pixels: cached masks
(12 levels, sized to the largest beat, one shared random order, left side
first) remove more squares as it goes. Text and cursor share
one beat position (`beatAt`), so a beat's words dissolve exactly while the
cursor takes that beat's shape (steam before Design, green rows before
Engineering, blue before Words, registration before People). The pointer pushes the
cursor's pixels apart with `pixelScatter`. `portfolio.journey.from` ("That's
me.") closes the scene in editorial type with read-along words; the user found
pixel lettering too heavy for sentences.
Its RGB assembly and measurement helper are retained. The shared portfolio
shell renders `PixelTransition.astro` directly before the footer on every
route. It uses the cursor frame when present; standalone routes resolve the
shared `--pixel-size` CSS token via the decorative element's computed font
size. Do not require a hidden cursor scene to make another route's footer work.

Work detail pages, concepts, case-study paragraphs, and footer content use
natural heights and tighter editorial spacing. The revised desktop archive
is intentionally pinned for the visual rewind, not spaced into empty screens.
Do not hide rationale/history or insert full-screen gaps to reduce copy.
The "My story" menu always walks the home page's story: from any other page its Present,
Past, and Future items go to `/#present`, `/#past`, and `/#future` (the user asked for the
home chapters, not the dedicated pages, which Work and Future already cover); it marks the
chapter you are in with `aria-current="true"` off the home page. Chapter navigation remains collapsed and comes first in the header, then the Work
(`story.workShortcut`) and Future shortcuts, then Let's talk and the theme. The user asked
for Work and Future to open their dedicated pages from anywhere, for quick skimming; on
their own page they carry `aria-current="page"` (`"true"` on a project or concept) and a red
pixel. Below 360px their arrows drop and the name box narrows to fit 320px. On phones the
"My story" panel is fixed across the screen under the header.
No scroll lock or mandatory snapping is added.
The first Past card is visible as soon as the archive enters the viewport.
Previous/Next jump to a project's own step, past any group intro; the scene
height is one stage per step.
Future is not a second archive of employer work. Past explicitly identifies
Microsoft contributions while retaining exploration/shipping caveats.

### Shared workflow and validation

- Astro static site, TypeScript, vanilla client scripts and local Geist fonts;
  no React, external design runtime, or new framework is required.
- Use Node 20+ and the npm lockfile. Run `npm ci` on a fresh checkout, not as
  routine repair when dependencies are already present.
- `npm run dev` serves `http://localhost:4321/portfolio-site/`.
  Keep the `/portfolio-site/` deployment base in links and asset paths.
- Run `npm run build`, then `npm run test:content`, then `git diff --check`.
  The build includes `astro check`; tests inspect `dist/`, not the source.
  Documentation-only edits do not need a rebuild unless frontmatter changes.
- UI checks: 320px, tablet, desktop; both themes; explicit theme opposite to
  the OS; keyboard focus; reduced motion; native navigation; no overflow;
  name-sized opening pixels and shared cursor/footer sizing; joined footer.
- Preserve storage when testing `portfolio-theme`. Sample actual viewport
  dimensions and wait for ResizeObserver/canvas geometry, not an arbitrary
  short delay. Shared tabs can be hidden and pause motion; do not fake page
  visibility or claim a foreground visual check from a static sample.
- The Pages workflow builds and runs content tests on `main` pushes or manual
  dispatch. It does not run `astro check`; keep the local build check.

### Local media and remaining editorial work

The pre-Microsoft case studies come from the `Final` page of the Figma
portfolio, read through the Figma MCP server; see
[projects/README.md](projects/README.md) for sources, grouping, and status.
Every Microsoft project is now a case study, and every Future concept has its
own page and interactive sketch.
Tool availability and authentication can change, so check the current Figma
connection when a task requires it. The supplied local PDF and profile informed
the Microsoft summaries. The user authorized naming the pre-Microsoft projects.
The supplied screenshot corroborates the Microsoft role progression; use
Present for the ongoing role rather than claiming a future departure occurred.

The user cleared the Microsoft work for publication. Recordings ship from
`public/media/` (`spatial-desktop` and `ai-workflow`, each with a
`.jpg` poster), compressed for the web with their audio kept: the canvas
desktop video at 1080p/30fps (H.264 CRF 25, AAC 128k, faststart). Keep audio
when re-encoding; an earlier transcode once dropped it. The originals stay in
ignored `.local/review/`; the account home recording (`ai-prototyping`) was the
wrong video and was removed from the page and `public/media/`. Employer case-study images (account home, AI across
Microsoft, Canvas desktop, Developer experience on Windows) live in
`src/assets/work/<slug>/` with their entries in the shared
`compositions.json`, resized to at most 1600px wide. The dev-only
`local-work` and `review-media` plumbing was removed.

Leaving and returning to the story (`src/scripts/story-return.ts`): clicking
a work card records its origin (story or work history) in sessionStorage. Each
case study has a floating dock at the bottom (`.story-dock`, inverted to the
footer's opposite palette so it reads as a control, not page content; one
dot-sized pixel is broken out of its top-right corner, via a clipped `::before`
surface with a drop-shadow so the shadow follows the notch): Back to the
story, an index of every project as dots that magnify around the pointer like
a dock and show a name bubble (each dot links to its project; the current one
is red), and Next. It steps aside once the end row (`[data-next-block]`, a scroll check, not an
observer) reaches the screen and stays away below it, over the footer too; the user
did not want the dock in the footer. It returns only above that row. The dots share `view-transition-name: project-dot-N` (class
`project-dot`) with the story rail's `.rewind-dots`, so opening a project flies
the rail's dots into the dock one after another, swelling a little and keeping
the rail's colours until they land. The dock (`project-dock`) waits until the
dots are almost home (.4s delay) and slides up from the bottom so it lands with
them; the user did not want it arriving before the merge. The case study then fades in plainly and
its pixel name rises first; only once it settles does the rest of the opening
dissolve in slowly (1s fades from .45-.95s, the page body from 1s), because a
quick follow-up read as a jump (the user also found a travelling title too much motion); the dock draws
the dots at the rail's size (the story's `--pixel-size`, carried in
sessionStorage) with the same gaps and states; between projects they stay put. A return skips
the page transition (the archive must settle first). Instead the case study
saves its dock on `pagehide` (`portfolio-dock`: rect, colours, labels, dot
positions); the story's head script repaints that dock on its first frame (a
fixed `.return-flight` layer), so it stays on screen through the jump. Once the
archive has settled, `flyDotsHome()` sinks the dock away and flies its dots to
the rail one after another along a curved, gently waving path, taking the
rail's colours just after leaving the dock; the rail and card rise in beneath
them, and the page background keeps the past tone throughout so it never dips.
Without a saved dock (reduced motion, stale, resized), the rail's dots light up
in steps as before; where the rail is off-screen the dots just rise away. The
user wanted the return to feel connected, not a lag then an appearance. The user found a sticky bar under the header cramped (an
odd top margin and a second line under the header). Back
leads to `#work-<slug>` of the project being read on the origin page (the
story by default), so after Next, Next it lands there; the archive turns that
hash into the project's step (`wanted`/`goTo` in story.ts) with the past in
place. `.rewind-window` uses `overflow: clip`: with `hidden`, the browser's
own anchor jump scrolled the window itself and offset every card from the rail. Back always navigates to that anchor (an earlier `history.back()`
shortcut dropped the anchor from the address). Escape does the same as Back. Arriving with a hash or
via back/forward skips the opening.
Work cards show a project's Figma-derived `cover` when it has one, greyscale
until hover or focus. The copy is one meta line (name / period), the title,
the summary, and a quiet "Explore the work" text link. The pointer anywhere on
the card tilts the image and drifts the copy the same way (preview.ts uses the
whole card as the target), so they move as one block; hovering also colours
and the image's art steps out of its frame: at rest it sits slightly zoomed
(1.05) and cropped; on hover it grows to 1.1 and the frame's `clip-path` opens
by a fixed margin (22px, 12px on the copy's side), so it never reaches the
text (the user found a bigger zoom too much; the tilt adds no zoom), and
darkens the link with one red pixel and a lifting arrow; nothing decorative
(the user asked that every pixel have a purpose). Reduced motion keeps only the
colour changes. Microsoft work without a publishable cover uses `art`
(`ProjectArt.astro`): a project-specific vector scene (canvas, home, usage, or
terminal) whose screens show the screenshots named in `art.images`. Anything
else uses the explanatory diagrams. Recordings keep their sound, with no autoplay and no eager video download
(`preload="none"`). `Recording.astro` puts a large play button ("Play the walkthrough",
duration read from the MP4, "With sound") in the poster's lower third; it hands over
to custom pixel controls (play/pause, a dotted seek track with a red head, time, mute,
full screen; Space/K, arrows, M) that hide after 2.2s of idle play, and returns as
"Watch it again" at the end. The player is sized to the video's own ratio (read
from the MP4 track header), so there are no black bars; labels are `labels.player`. A friend's test
found the native play button too small. Without JavaScript the native player shows.

Next editorial iteration: answer the remaining `docs/projects/QUESTIONS.md`
items and adjust case-study copy. Future concepts are independent ideas, not
newly attributed past work, and must not link to `/work/` pages.
Do not treat this iteration as a public launch or commit/push it unasked.

Validation remains `npm run build && npm run test:content`, then browser
checks. Tests cover every route, content parity, case-study and placeholder
rendering, self-hosted project visuals, base-aware links, contact, blocked
codenames, and exclusion of private recordings from production. Native transitions are
progressive enhancement; unsupported browsers use normal document navigation.

---

## Version 1 reference (historical)

Everything below documents the tagged v1 implementation, including its
page hierarchy, pre-work CTA, and button accents. Reuse shared helper details
only where the active v2 contract calls for them. The active implementation
map and setup procedure are above; do not execute old layout requirements
or branch advice as new tasks.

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

## Version 1 product and page flow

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

### When the archive animates

The enhanced Past archive runs when `REWIND_MEDIA` (`src/scripts/story.ts`) matches,
`(min-width: 1000px) and (min-height: 540px)`, and the visitor has not asked for reduced
motion; otherwise it is the plain list. It was 720px tall, which sent a 1080p Windows laptop
at 125-150% scaling (about 590-705px of viewport) and iPads in landscape (about 670-750px in
Chrome) to the list. Below 760px tall the rail tightens so its controls fit one stage. The
width stays at 1000px because the stage collapses to one column below it, so iPads in portrait
still get the list. The About desk scene has its own condition in `Passes.astro` (fine pointer,
900x640), so touch devices get the stacked version of that scene.

### Focus rings on chapters

`#past`, `#future`, and `main` carry `tabindex="-1"` so a jump moves the keyboard's starting
point. Arriving from another page with the hash focuses the section, and Chrome treats that
as focus-visible: the global 2px ring drew a line across the page just above the chapter.
`[tabindex="-1"]:focus-visible` draws no outline (Layout.astro); controls keep theirs.

### Return tint

A return from a project sets `html[data-returning]` / `html[data-revealing]`, which paint the
root with the past's tone for a moment. Anything that caches the page colour from the root
background must re-measure when those clear: `PixelTransition.astro` observes them, or its
gaps stay dark and the footer front reads as black on black (the user saw it after Back to
the story, then Let's talk, then scrolling up).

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
canvas's viewport. V1 button accents use quarter-size squares. In active v2,
opening tiles instead use the name's `--hero-pixel-size`, as documented above.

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
- Cursor and footer transition share filled-square size after resizing;
  v1 button accents remain quarter-size. Intrinsic brand artwork has its own grid.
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
feature branches retain pre-rewrite ancestry. Continue the user-selected
branch; do not switch to `origin/main` automatically. Fetch and inspect
divergence before integrating an existing branch.
Do not resurrect old ancestry or force-push to resolve it automatically.
Past approval for a rewrite is not standing permission for future rewrites.
