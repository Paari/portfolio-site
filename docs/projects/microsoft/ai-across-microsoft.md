# AI across Microsoft products

> Guarding the Microsoft account design system as AI arrived across products, from a
> shared AI usage card to a workflow that turns requirements into on-spec prototypes.

| | |
| --- | --- |
| Chapter | Past / At Microsoft |
| Your list | "[internal codename] - AI usage across Microsoft products" (full wording in your local `docs/Projects.md`) |
| Site page | `/work/ai-across-microsoft/` |
| Stage | Case study (visuals and recording local until cleared) |
| Public name | "AI across Microsoft products". Internal codenames (the project, the accounts acronym, and the design-system name) stay off the site; a content test blocks them by hash. |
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
`src/components/SystemMap.astro`): the role at the centre, three parts above (web,
Windows Settings, partner products) and three below (design-system guardrails, product
leaders and large forums, the AI workflow). It is original, text-based, and publishable.

## Story

1. Hold one line for every team: the role and the guardrails (web and Windows Settings).
2. A small card with a lot riding on it: the AI usage brief; first coloured versions.
3. Even a colour takes a room: brand, Copilot, grey, and dark-mode explorations.
4. Aug 2026, make the call: version one, version two, and the proposal; one calm palette.
5. Build a harness, not a prompt: reuse-only retrieval, tokens and rules as data, a gate.
6. Any model, the same page: three models, and a whiteboard sketch as the requirement.
7. From weeks to a week: the generated, annotated card states and the approved card.
8. A template others start from: who uses it now, and the Figma bridge experiment.

## Visuals

Ten local compositions in `.local/work/ai-across-microsoft/` (manifest entries in
`.local/work/compositions.json`), marked `local: true`. They render only on the dev
server. Product-specific mechanics shown in them (limit types, packs, plans, prices)
are deliberately not described in the public copy until confirmed (question 38).

## Open questions

See [QUESTIONS.md](../QUESTIONS.md), questions 7 and 36-40.
