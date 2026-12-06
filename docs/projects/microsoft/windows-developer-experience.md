# Developer experience on Windows

> Exploring how AI could make Windows the place developers start, from
> agent-managed environments to an OS that holds your project context.

| | |
| --- | --- |
| Chapter | Past / At Microsoft (Windows Experience team) |
| Your list | "Developer experience on Windows" |
| Site page | `/work/windows-developer-experience/` (Past page only) |
| Stage | Case study (visuals local until cleared) |
| Period on site | Feb - May 2026 (from the user, Dec 2026) |
| Role on site | Concept lead / Product strategy / AI experiences / Interaction design |
| Status on site | Presented to the head of Windows; parts now in active workstreams |

## Sources

- The Windows team presentation (PDF supplied locally), slides 1 to 5.
- Design file `SkcCa69vYW081p7BbYO9tH`, page "Final slides - WIP":
  `512769:496` intro (`512769:505` ribbon artwork), `512769:440` disposable
  environments, scaffolding, and toolchain (`512769:447` composer,
  `512769:449` sandbox and WSL), `512769:367` OS-managed context and context
  swapping (`512769:377` recent projects, `512769:378` setup checklist),
  `512769:379` headless monitoring (`512769:389`), and `512769:391` Smart
  Group Alt+Tab and flow recovery (`512769:401`, `512769:405`).
- Strategy text on the same page: Windows already has WSL, Sandbox, Hyper-V,
  and Microsoft 365; AI accelerates them. Established developers rarely switch;
  win the next generation before they choose.
- Your notes: coming from a developer background, you explored how Windows
  could cater to developers; it was proposed to the head of Windows, and some
  aspects are already in active workstreams.
- From the user (Dec 2026): Paritosh created the proposal in collaboration with the VP of
  product experience, who presented it to the head of Windows. The site no longer says
  Paritosh presented it himself.

## Story on the site

1. Start from what Windows already has (the bet on the next generation).
2. Turn intent into a working project (composer, scaffolding, toolchain).
3. Disposable environments, managed by agents.
4. Let the OS manage your context (Git-aware files, project clustering,
   context swapping onto a fresh desktop).
5. Watch the pixels, not the logs (headless monitoring).
6. Switch by task, and find your flow again (Smart Group Alt+Tab, Back to flow).
7. Take it to the head of Windows.

Slide names such as "Watchdog" and "ghost desktop" are described in general
terms on the site.

## Visuals

Published compositions in `src/assets/work/windows-developer-experience/`:
`intro`, `composer`, `sandbox`, `context` (two images), `monitoring`, and
`switching` (two images). The images come from the user's exports on the "Exports"
page (`512773:446`): slide 34 `512778:607` intro; slide 29 `512778:534` composer and
`512778:536` sandbox; slide 30 `512778:555` recent projects and `512778:556` setup
checklist; slide 31 `512778:567` monitoring; slide 32 `512778:582` smart group and
`512778:583` back to flow. Figma's node export flattens them onto a cream panel, so
they are rebuilt from each node's image fill (transparent PNGs) with the node's crop
from get_design_context, at 2x, trimmed of empty margins, at most 1600px wide, and
saved as WebP with alpha: the composer, recent projects, setup checklist, monitoring,
and intro float on the page; sandbox, smart group, and back to flow are full-screen
shots and stay opaque. The intro layers its three fills; its gradient overlays are at
0% opacity in Figma and are left out.

From the user (Dec 2026): after the proposal, Paritosh organised the official Windows
Insider meetup in India (Hyderabad; the Figma file is "Windows Insiders May 26",
`E94Zu403zqYALf7aq0lAPP`). The "May 2026, Bring the insiders into the room." moment
shows the event photo (`20:2`, `insider-meetup`) and the two badges without bleed
(`15:8011` "I am an Insider", `15:8364` "I am building", the team badge) as
`insider-badges`. The user offered the photo for the page; the copy does not claim who
designed the badges.

## Open

- Exact period, team, which aspects are in workstreams and whether that can be
  named, and what can be published (question 8).
