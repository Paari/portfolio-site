# Future of multitasking

> What if your work behaved like the things on your desk?

| | |
| --- | --- |
| Chapter | Future (independent concept) |
| Site | Future chapter on the homepage and `/future/`, concept 01; its own page at `/future/future-of-multitasking/` |
| Stage | Concept with an interactive sketch |

## Source

Your fundamental: things on a desk don't stay at the desk. You pick them up,
move them around, keep working on them, and put them back. Why can't
technology work like that?

Your notes: multitasking across devices rather than on individual screens;
multi-context and multi-modal, from voice to other inputs; building on the
canvas desktop idea that a screen is just a viewport, extending to augmented
and virtual reality and taking operating systems' multitasking and app
ecosystems into the real world; a slow transition; AI taking on more of the
workload, so many background activities and hidden triggers need new ways to
monitor progress; limiting the number of choices people make, with AI removing
cognitive load; UI that guides without templating for specific devices; and
action-verb-driven interactions. The overlap with NoDesign is intentional but
not stated on the site.

## How it differs from the Microsoft Canvas desktop

[Canvas desktop](../microsoft/canvas-desktop.md) is employer work about one
Windows desktop: working groups on a canvas seen through a monitor. This
independent concept starts where a single screen ends: every device, headset,
and voice as a viewport onto the same work, background work made visible, and
fewer decisions. The site says it "builds on the idea of a desktop as a canvas"
without referring to the Microsoft project.

## On the site

- **Problem, ambition, purpose, in practice, ideas, open questions** as written
  in `portfolio.future.experiments[0].concept` in CONTENT.md.
- **Desk sketch** (top, `DeskSketch.astro`, `src/scripts/desk-sketch.ts`): three
  objects on a laptop desk. Pick one up and it travels to your phone, a
  meeting-room screen, or a headset's view; keep working and its changes stay on
  it; put it back and it lands in its place, which stayed marked while it was
  away.
- **In practice:** four cases (take it to the meeting, spread out on a bigger
  table, hands busy, an in-tray for invisible work), each with a small device
  illustration (`Vignette.astro`).
- **Phase sketch** (`secondary`, at the top of "How it could work",
  `MultitaskingSketch.astro`): three phases on native radios.
  Today: each device runs its own apps, badges, and alerts. Transition: devices
  become viewports onto one canvas of working groups, and background tasks
  report progress in one place. Ambient: the headset brings the canvas into the
  room, voice moves work, and one next step remains. "Asking you to decide"
  counts the decisions drawn in the sketch for the current phase.

## Open

- Sketches, prototypes, or writing you want to add.
