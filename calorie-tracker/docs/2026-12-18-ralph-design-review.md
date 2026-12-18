# 2026-12-18 — Design review with the Ralph Loop

## How it was run

- **Loop:** the `ralph-loop` plugin, started with `--max-iterations 3` and the completion
  phrase "DESIGN STANDARD MET". Each time the agent tried to stop, the same brief was
  fed back, so every round started from the code and the log of the previous one.
- **Quality check:** the `frontend-design` skill (project-installed under
  `.agents/skills/frontend-design`). Its guidance was turned into a checklist: a palette
  and type chosen for the subject, one bold element, no generic tells, motion only in
  answer to actions, a quality floor (responsive, focus, reduced motion, accessible
  color), and plain, consistent copy.
- **Method per round:** desktop (1280 px) and mobile (390 px) screenshots of the running
  app in a headless browser; functional checks by script; fixes; re-screenshots; a
  written verdict. The full round-by-round record is in `docs/ralph-review-log.md`.
- **Data safety:** the database was backed up before the schema change. All test entries
  went on future dates and were deleted. Goal-state screenshots used a mocked goal, so
  the user's real goal stayed at 2,000.

## What Ralph found

**Round 1 (structure and identity):**
- No goal, so the total had no meaning; no meal grouping; no date in the header.
- A template look: a big number on a green slab, ALL-CAPS label, default Tailwind colors,
  middle-dot strings that wrapped badly on mobile, emoji tabs, the default font.
- 30 servings inputs and Add buttons at once; on mobile, adding meant scrolling
  past the whole log.
- Found while verifying: a 15 px horizontal overflow on mobile, a delete gap, the native
  validation popup, and a cramped header on other days.

**Round 2 (interaction quality):**
- Remove was permanent; no way to fix an entry logged under the wrong meal.
- Every card animated on page load (a generated-design tell).
- Two spinners at once in the photo flow; on mobile the preview hid the results.
- Focus went nowhere after desktop "Add" and was lost after a move.

**Round 3 (states and release check):**
- The amber and red goal states were checked and look right.
- Bug: when the log failed to load, the summary still showed "2,000 kcal left. Nothing
  logged yet."; missing data looked like an empty day.

## What was improved

- **New features:** daily calorie goal (editable, stored in a new `settings` table) with a
  green/amber/red progress bar and status text; macro breakdown against targets with
  share of calories; Breakfast/Lunch/Dinner/Snacks with subtotals (new `meal` column,
  older rows backfilled by time); a header with app name, logo and the date; card-style
  entries; moving entries between meals; Undo for remove and move.
- **Design system:** cool paper/pine palette, status and macro colors, Bricolage
  Grotesque + Instrument Sans, an SVG icon set, consistent radius/border/shadow scale.
- **Add food:** "Add to" meal picker that defaults by time of day; Search/Describe/Photo
  tabs with icons; expandable search rows with a servings stepper; a search with no results
  hands off to AI; example prompts in Describe; the photo shrinks after analysis.
- **Mobile:** a bottom sheet with a floating "Add food" button, toasts that sit above it,
  no overflow.
- **States:** skeletons, a "Log your first meal" empty state with an action,
  per-meal empty hints, inline and toast errors with "Try again", an honest
  load-failure summary.
- **Accessibility and motion:** keyboard menu (arrows, Escape, focus return and
  follow), visible focus rings, aria-live totals, status text with every color, motion only on
  user actions and off entirely under reduced motion.

## How the design skill verified quality

Each round ended with the skill's checks applied to fresh screenshots (see the table in
round 3 of the review log). Concretely:
- **Generic-tell scan:** ALL-CAPS labels, middle-dot meta strings, "→" buttons, emoji
  icons, identical shadowed cards and gradient washes were all removed by round 1. The one
  "big number" treatment was kept on purpose because it answers the product's main question.
- **"Motion answers actions":** this caught the on-load card animation in round 2.
- **"Errors explain what went wrong and how to fix it; emptiness is an invitation":** this
  drove the empty-day card with an action, and caught the misleading failure summary in round 3.
- **Quality floor:** checked by script: no overflow at 390 px, tab order, focus visibility,
  reduced-motion rendering, no console warnings.

## Decisions worth remembering

- **Remaining kcal as the hero**, not total eaten: it answers "how much room do I have?".
- **Undo re-inserts under the original id** instead of delaying the delete, so data is
  never left half-deleted if the tab closes, and order is kept.
- **The goal is a server setting** (not localStorage) so it lives with the log.
- **The mobile sheet and desktop panel are one component**, so state (a pending AI result)
  survives a resize.
- **Reduced motion means none**, not 0.01 ms; this also made reliable screenshots possible
  when the test browser's animation clock stalled.

## Known limits

No servings edit in place (move/remove only); macro targets use a fixed 25/50/25 split;
single-user, local storage; no automated test suite yet. See `PLAN.md`.
