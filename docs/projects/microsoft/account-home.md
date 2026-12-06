# Microsoft account home

> Redesigning the Microsoft account home page around what each person needs next.

| | |
| --- | --- |
| Chapter | Past / At Microsoft (Windows Experience team) |
| Your list | "HomePage - [internal acronym], I am the lead designer owner of Microsoft accounts on web and Windows settings" (full wording in your local `docs/Projects.md`) |
| Site page | `/work/account-home/` |
| Stage | Case study |
| Period | Jun - Oct 2026 (gradual rollout from October 2026) |
| Role | Lead designer for Microsoft accounts on the web and in Windows Settings |
| Team | Paritosh (lead designer), one other designer, a product manager; AI in the loop throughout |
| Source | Figma "Home Page vNext" file (`T59nS0hrBKTGUsHQFeoiNd`); the file name contains the internal acronym, so it is not repeated here |

## Story (as published)

1. **Jun 2026 - Start from the page people already know.** The old home page acted as a
   directory: sections repeating the left navigation, generic copy instead of status, no
   free vs paid distinction, competing alerts. The proposal had been through several
   iterations before; this redesign starts a gradual modernisation with the most dynamic page.
2. **Jun 2026 - Map the jobs, not the menu.** User insights and friction points became 13
   customer jobs (new free, mature free, Microsoft 365, Xbox, both, rewards, family with and
   without members, privacy/security free and paid, devices, storage healthy and low), each
   with Given / When / Then and a success outcome.
3. **Jul 2026 - Take an in-between step.** "Refined design for better conversation": a
   benefits card (storage, free apps), suggested actions, rewards progress, fewer banners.
4. **Jul 2026 - Explore wide, with AI in the loop.** AI-generated and prototyped layout
   options (bento, feed, dashboard, feature aside, hero + grid, magazine, sidebar accordions,
   split focus, and more), reviewed and voted on. Cards sorted into three attention modes:
   Attention (urgent), Discovery (unlockable), Control (calm management).
5. **Aug 2026 - One card system, every state.** Card framework (header / body / footer, one
   primary + one persistent action), subscription states (active, expiring, payment failed,
   expired) across Personal, Family, Premium; PC-to-mobile rules; in-card actions aligned right.
6. **Sep 2026 - Let insight decide the order.** An insight layer chooses and orders cards by
   plan, lifecycle stage, and likely next action.
7. **Oct 2026 - Roll it out, step by step.** A gradual rollout from October, with experiments
   running alongside, opening to another 5% of people (millions, given over a billion Windows devices) at each step; first step of a gradual
   redesign across account experiences on the web and in Windows Settings.

Hero figures: 4 months (first exploration to release), 13 customer jobs, 1 card system.
These are process facts, not business metrics; none are claimed.

## Visuals

Cleared by the user and published from `src/assets/work/account-home/`, with
entries in `src/assets/work/compositions.json`.

| Composition | Figma source | Story moment |
| --- | --- | --- |
| `old-home` | Journey / "Old design": "Current Home Page" (free, `563000:174907`) and "Single sub" (`563000:172769`), top 1366x1398 of each, staggered (the third, annotated frame was dropped as a near-duplicate) | Jun 2026, Start from the page people already know |
| `north-star` | Personalized Homepage / north-star wireframe (`563000:91205`) | Jun 2026, Map the jobs, not the menu |
| `interim` | Journey / "Refined design for better conversation" (`563000:44660`, `563000:44853`) | Jul 2026, Take an in-between step |
| `layout-skeletons` | Journey / "Layouts" (`563000:78421`) | Jul 2026, Explore wide, with AI in the loop |
| `layout-options` | Components & layouts / "Layout options - set1" (`5282:14436`, top rows) | Jul 2026, Explore wide, with AI in the loop |
| `card-states` | Personalized Homepage / "Different card states" (`6670:151325`) | Aug 2026, One card system, every state |
| `final` | Personalized Homepage / "Experiment #1" mock + mobile (`6470:121285`, `6481:221419`) | Sep 2026, Let insight decide the order |

The exports key out the grey Figma canvas (neutral greys connected to the
export border become transparent), so only the screens remain.

## Kept out on purpose

- The internal acronym, "POR", internal shorthand, and team members' names.
- Audience percentages, measurement plans, and pricing copy. The user asked to name the
  rollout steps (5% more people each, already millions) and that experiments run alongside; what the
  experiments test is not stated.
- The card guidelines deck (marked "Proprietary + Confidential") as an image; its ideas
  are described in general terms only.
- Earlier shareout decks by other team members; the story credits the earlier iterations
  to the team, not to Paritosh.

## Local review media

- Development-only recording: `.local/review/ai-prototyping.mp4`. The user said it is the
  wrong video for this page, so it is not published.

## Open questions

See [QUESTIONS.md](../QUESTIONS.md), questions 6 and 32-35.
