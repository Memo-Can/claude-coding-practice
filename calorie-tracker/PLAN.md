# Calorie Tracker: Plan

## What We Built

A single-page calorie and macro tracker in Next.js 16, React 19, TypeScript and Tailwind
CSS v4, with a local SQLite database (`node:sqlite`) and Google Gemini for AI lookups.

- **Daily log** split into Breakfast, Lunch, Dinner and Snacks, with per-meal subtotals and
  card-style entries showing serving, macros and calories.
- **Daily goal** (editable, saved in the database) with a progress bar that is green on
  track, amber near the goal and red over it, plus status text.
- **Macro breakdown**: protein, carbs and fat against targets, with each one's share
  of calories.
- **Three ways to add food:**
  - Search 30 common foods and add servings in two taps.
  - Describe a meal in plain English; Gemini estimates each item.
  - Take or upload a photo; Gemini identifies every food on the plate.
- **Review before saving** for AI results: untick wrong items, adjust servings.
- **Entry actions:** move to another meal, remove, and Undo for both.
- **Day navigation** with a header showing the app name and the selected date.
- **APIs:** `/api/log` (list, add, AI batch, restore), `/api/log/:id` (move, delete),
  `/api/settings` (goal), `/api/ai/text`, `/api/ai/image`, all validated with clear errors.

## What We Improved

Three Ralph Loop review rounds, each checked against the frontend-design skill
(details in `docs/ralph-review-log.md` and `docs/2026-12-18-ralph-design-review.md`):

1. **Identity and structure:** replaced the tutorial look (green slab, ALL-CAPS, default
   colors, emoji, middle-dot strings) with its own palette and type; added the goal, the
   macro visual, meal grouping, the dated header and entry cards; made the add panel a
   bottom sheet on mobile; fixed mobile overflow and header wrapping.
2. **Interaction quality:** Undo for remove and move; the ⋯ menu with full keyboard
   support; motion only in response to actions; focus management; a single loading
   indicator for photos; toasts that don't hide the main button.
3. **States and release:** checked the amber and red goal states; fixed a misleading
   summary when the log fails to load; production build and final desktop and mobile check.

## Future Roadmap

**Next**
- **Deploy to Vercel:** move storage to a hosted database (Vercel Postgres/Neon or Turso),
  add `GEMINI_API_KEY` to project env vars, and put the app behind sign-in.
- **Food history charts:** daily calories against goal over weeks and months, macro trends,
  logging streaks.
- **User preferences:** custom macro split, kcal/kJ and g/oz units, meal time windows,
  custom foods and favorites.
- **Barcode scanning:** scan packaged foods with the phone camera, look them up (e.g. Open
  Food Facts), and confirm in the existing review panel.

**Later**
- Edit an entry's servings in place; copy yesterday's meal.
- Accounts and sync across devices.
- Offline support (PWA) with queued writes.
- Automated tests: unit tests for `lib/nutrition.ts` and `lib/goal.ts`, API route tests,
  Playwright end-to-end flows for add, move, undo and AI review.
- Water and weight tracking.
