# Fluid continuity

> What if all your devices worked as one computer?

| | |
| --- | --- |
| Chapter | Future (independent concept) |
| Site | Future chapter on the homepage and `/future/`, concept 03; its own page at `/future/fluid-continuity/` |
| Stage | Concept with an interactive sketch |
| Formerly | "Decentralized file sync." |
| Origin | [DoRemember](../before-microsoft/doremember.md), "The Vision" slide (`298:6041`) |

## Source

Your brief, "Ambient, Device-Agnostic Application Ecosystems & Fluid State
Continuity": computing is anchored to isolated devices; apps are siloed in
operating systems; moving between screens needs session recovery, file
transfers, or one platform's ecosystem (such as Apple's Continuity). People
think in workflows, tasks, and intents. Central servers sit in the middle of
even nearby exchanges, adding latency, privacy risk, and overhead, and apps keep
isolated state, so UIs and execution contexts cannot migrate. The challenge: a
decentralised, peer-to-peer ecosystem where device boundaries dissolve, with
ambient AI as the orchestrator, turning gadgets into one personal computing
fabric. Plus your question: why do we need a web server to host our data or run
our applications?

## Direction

Your feedback: moving a session from one device to the next is already solved by
Apple's Continuity. The concept needed more: things that stick rather than pass
through, and pieces that connect. It is now framed as **compose, don't hand
off**: every device nearby takes the part of one task it is best at, work sticks
to people and places rather than to the device that opened it, the fabric
re-forms as devices come and go, it is local-first with no server, and it is
open to every maker. Apple's Continuity is not named on the site.

## On the site

- **Problem, ambition, purpose, in practice, ideas, open questions** as written
  in `portfolio.future.experiments[2].concept` in CONTENT.md.
- **Fabric sketch** (`FabricSketch.astro`, `src/scripts/fabric-sketch.ts`): a
  laptop, tablet, phone, and watch share one task in three moments (cooking,
  making, presenting). Compose gives each device its own part; hand off puts
  everything on the first device while the rest wait. Take a device out of the
  room and its part moves to the next best device (laptop to tablet, tablet to
  laptop, phone to tablet, watch to phone), labelled with where it came from;
  bring it back and it takes its part again. Turning the internet off changes
  nothing but the banner. Moments and the internet work without scripts.
- **In practice:** cooking for friends, making something, the weekly shop shared
  across a household, and work anchored where it happens, each with a small
  device illustration.

## Open

- Anything prototyped beyond DoRemember's plan (question 26).
