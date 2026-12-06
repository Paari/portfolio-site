# Microsoft accounts (design lead)

> Guarding the Microsoft account design system as AI arrived across products, from a
> shared AI usage card to a workflow that turns requirements into on-spec prototypes.

| | |
| --- | --- |
| Chapter | Past / At Microsoft |
| Your list | "[internal codename] - AI usage across Microsoft products" (full wording in your local `docs/Projects.md`) |
| Site page | `/work/ai-across-microsoft/` |
| Stage | Case study (visuals and recording local until cleared) |
| Public name | "Microsoft accounts", titled "Leading design for Microsoft accounts." (was "AI across Microsoft products"; the slug stays `ai-across-microsoft`). Internal codenames (the project, the accounts acronym, and the design-system name) stay off the site; a content test blocks them by hash. |
| Role | Lead designer, Microsoft accounts on the web and in Windows Settings |
| Period | 2026 (the decision review is dated Aug 2026 from the Figma page "Present 25-Aug") |

## Sources

- Figma: the AI usage card plan file (versions in colour and black, colour and
  accessibility checks across accounts, Copilot, and Windows Settings, the Aug review,
  the approved flows) and the account design-system specs file.
- The AI workflow overview deck presented to Windows leadership.
- A 46-second recording of the AI workflow (local review copy `ai-workflow`).
- Your narrative: alignment owner and design-system guardian for accounts; stakeholder
  and product-leader management; presenting to groups of hundreds; partner designers
  from Outlook, Copilot, OneDrive, and others; Windows Settings and the new home page
  rule out banners and ads; concepts cut from two to three weeks to about a week.

## Explainer

The page opens with a system map (`system` in `docs/CONTENT.md`, rendered by
`src/components/SystemMap.astro`): the role at the centre, the three responsibilities above
(align many teams, own the design system, speed up exploration) and the result of each below
(the agreed AI usage card, slot-in specs, weeks to a week). The user wants the page to read as
responsibilities and results: the three are independent, not one causal chain.

## Story

The role opens the story on its own (Hold one line for every team). Then three parts, each
with its own numbered group heading (`part` in CONTENT.md): The AI usage card (the journey
of keeping many teams in sync), The design system (the component specs, with the spec
viewer), and The AI workflow (from the exploration bottleneck to the harness the user
anchored). The copy presents these as some of the role's responsibilities, never as "three".
Key phrases are marked `**like this**`.

Timeline (from the user): the role's work began in Jul 2026; the AI usage card ran Aug to Oct
(Aug brief, Sep colour, Oct decision) and was released in Nov; the design system and the AI
workflow both ran Jul to Oct (the workflow is still in use).

Rollout (from the user, Dec 2026): the AI usage card was released in late November 2026 as a
gradual rollout, has reached around 400 million paid users, and rolls out to other user groups
in the coming months. It appears as the "Nov 2026, Out to people." moment, a 400M metric, the
status, the system-map result, and the outcome.

## Visuals

The spec parts are `spec-*.webp` in the same folder, cut from the Figma file
`ERBZ87OiwvfHftSFQyj10X`, section "Final specs" (`4954:11674`), at 2x then at most 1600px
wide, trimmed: `4954:9201` in context, `4954:10138` variants, `4954:9267` options,
`4954:9305` image usage, `4954:9379` body slot, `4954:9397` sizing, `4954:9452` paired,
`4954:9576`/`9703`/`9758`/`9631` the page at four breakpoints, `4954:9522` image choices,
`4954:9852` anatomy, and from the accessibility patterns A-D only the annotated cards
(`4954:9860`, `9913`, `9966`, `10044`, as `spec-focus-a` to `-d`); their focus-order
readouts are rewritten as text notes beside each card, because the originals name the internal
design-system library. The frames' header and footer bars are left out for the same reason. The
user found whole spec pages too long: the viewer is one screen tall, with chapter tabs on top
and a part index beside one stage, so the controls never scroll away.
The user asked for the spec to be published in the design-system part of this story.

Ten compositions in `src/assets/work/ai-across-microsoft/` (entries in
`src/assets/work/compositions.json`), cleared by the user and published. Product-specific mechanics shown in them (limit types, packs, plans, prices)
are deliberately not described in the public copy until confirmed (question 38).

The `surfaces` composition pairs the web subscriptions page with the Windows Settings
Accounts page in light mode, from Figma file `dRlC39DGDHZtF3KQUq1QmE`, frame "Accounts"
(`755:59596`), exported at 2x and cropped to the window. The earlier dark Settings image
had a transparent hole where the card sat and read badly on the page; the user asked for
the light one. It shows cloud storage rather than the AI usage card, and the alt says so.

## Open questions

See [QUESTIONS.md](../QUESTIONS.md), questions 7 and 36-40.
