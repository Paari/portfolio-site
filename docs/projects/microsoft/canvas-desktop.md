# Canvas desktop

> Rethinking Windows multitasking as a canvas of working groups that remember
> where you left off, rather than a stack of windows.

| | |
| --- | --- |
| Chapter | Past / At Microsoft (Windows Experience team) |
| Your list | "Multitasking - Canvas desktop" |
| Site page | `/work/canvas-desktop/` (featured on the homepage) |
| Stage | Case study (visuals and recording local until cleared) |
| Period on site | 2025 - 2026 (question 5) |
| Role on site | Concept lead / Research / Interaction design / Functional prototyping |
| Status on site | Taken up for exploration in the next Windows release |

## Sources

- The Windows team presentation (PDF supplied locally), its last slide,
  "Spatial Desktop".
- Design file `SkcCa69vYW081p7BbYO9tH`, page "Final slides - WIP", slide
  `512769:532` (F2 Slide 28). Exportable images: `512769:545` (canvas),
  `512769:546` (window search), `512770:568` (zoomed-out canvas), and
  `512770:576` (augmented-reality desk).
- Research board `FcjptgvwPYadskrjgoDClg` ("Context and window management"):
  Xerox PARC's *Rooms* (Henderson and Card, 1986) and "window thrashing";
  "after so many years, the overview is still the same"; external monitors move
  the problem rather than solving it; Stage Manager's theatrical metaphor
  (centre stage, wings); working groups, with the viewport moving to focus on
  a group.
- Your notes: windowing has barely changed since Xerox; Stage Manager tackles
  part of it; windows are grouped into workflows that can be restored and
  resumed, remembering position and context; you pan around a canvas, so the
  monitor is no longer the boundary, and zoom into sections. The concept has
  moved to the responsible team and is a feature set to explore for the next
  release of Windows.
- Recording: `canvas-desktop.mp4` (85 s, H.264 and AAC audio). Its review copy
  is `.local/review/spatial-desktop.mp4`, an unmodified copy with the sound
  intact. An earlier review copy had lost its audio track.

## Story on the site

1. **The desk that never grew.** Rooms (1986) and window thrashing; forty years
   of overlapping windows, virtual desktops, and Alt+Tab; extra monitors.
2. **Learn from the stage.** Stage Manager makes focus visible, but sets are
   arranged by hand and bound to one screen.
3. **Group windows by what they are for.** On-device AI groups windows by usage
   context into workflows you can restore and resume. Visual: window search.
4. **Let the screen become a viewport.** A spatial canvas you pan and zoom.
   Visual: the canvas and its zoomed-out view.
5. **Take it past the edge of the display.** The augmented-reality extension.
   Visual: the AR desk.
6. **From concept to the next release.** Presented to Windows leadership; taken
   up by the responsible team for the next release.

The top of the page has an interactive explainer (`canvas` in CONTENT.md,
rendered by `SpatialCanvas.astro`): five working groups on a canvas three
screens wide and two tall, a viewport that pans by drag or arrow keys and
settles on the nearest group, edge markers for groups off-screen, a minimap,
and a whole-canvas view. The groups are illustrative, not product UI.

## Visuals and media

- Published compositions in `src/assets/work/canvas-desktop/`:
  `window-search`, `canvas` (two images), and `beyond`.
- Published recording with sound (`public/media/spatial-desktop.mp4`), introduced by `videoIntro`.

## Open

- Public name, exact period, and whether visuals or the recording can be
  published (question 5).
- How this differs from the independent [Future of multitasking](../future/future-of-multitasking.md) concept (question 24).
