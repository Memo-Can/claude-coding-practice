# Calorie Tracker

A single-page calorie and macro tracker. No login, no accounts. You set a daily calorie
goal, log food into **Breakfast, Lunch, Dinner and Snacks**, and see how much of the goal
is left. A bar turns green, then amber, then red as you approach and pass the goal,
with protein, carbs and fat tracked against targets below it.

There are three ways to add food (the "Add food" panel, which becomes a bottom sheet on mobile):
1. **Search**: 30 common foods; tap one, choose servings, add.
2. **Describe**: type the meal in plain English; Google Gemini estimates each item.
3. **Photo**: take or upload a photo; Gemini identifies every food on the plate.

AI results open in a review list: untick wrong items, adjust servings, then add.
Entries can be moved between meals or removed (with Undo). Everything is stored in a
local SQLite file.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npm run lint       # TypeScript check only (tsc --noEmit)
```

- Needs **Node.js 22.13+** (built-in `node:sqlite`). The `ExperimentalWarning: SQLite`
  line at startup is expected.
- The database is `data/calorie-tracker.db` (+ `-wal`/`-shm`), created on first request.
  Stop the server and delete those files to reset.
- AI features need `GEMINI_API_KEY` in `.env` (see Environment).

## Tech stack

- **Next.js 16** (App Router) + **React 19**, **TypeScript** (strict)
- **Tailwind CSS v4**: design tokens in `@theme` in `app/globals.css` (no config file)
- **Fonts** via `next/font`: Bricolage Grotesque (display) + Instrument Sans (body)
- **SQLite** via `node:sqlite`, with no ORM or native dependency
- **Google Gemini** (`gemini-3.5-flash-lite` by default) over REST with `fetch`, no SDK

## Folder structure

```
app/
  page.tsx                Client page: state, data loading, add/move/remove/undo, toasts
  layout.tsx, globals.css Fonts, tokens, keyframes, reduced-motion rule
  api/log/route.ts        GET ?date= · POST catalog {foodId,servings,meal,date}
                          POST AI {items[],source,meal,date} · POST {restore} (undo)
  api/log/[id]/route.ts   PATCH {meal} (move) · DELETE
  api/settings/route.ts   GET/PUT { calorieGoal }  (800–6000)
  api/ai/text|image/      Gemini nutrition estimates → NutritionEstimate
components/
  AppHeader               Name, logo, date with prev/next and "Today"
  DaySummary              kcal left, goal bar (ok/near/over), goal editor, macro targets
  MealLog                 Meal sections, subtotals, entry cards, empty states, skeletons
  EntryMenu               ⋯ menu: move to meal / remove (keyboard accessible)
  AddFoodPanel            Sticky panel (desktop) / bottom sheet (mobile); meal picker + tabs
  MealPicker, FoodSearch  "Add to" segmented control; search with expandable rows
  DescribeMeal, PhotoMeal AI inputs; EstimateReview shows found foods to confirm
  Toast, ErrorNote, Spinner, MacroDots, icons
lib/
  db.ts                   Schema, migrations, entries, settings
  meals.ts, goal.ts       Meal list + time-of-day default; goal status + macro targets
  foods.ts, nutrition.ts  Food catalog; totals and date helpers
  gemini.ts, api-errors.ts  Server-side Gemini client and error mapping
  ai-client.ts, ai-source.ts  Browser AI calls, friendly errors, image resize; AI food ids
docs/                     Dated decision logs + ralph-review-log.md
PLAN.md                   What we built, what we improved, roadmap
```

## How it works

- **Data:** `log_entries` holds one row per logged food. Name, serving and per-serving
  nutrition are **copied in**, so the catalog can change without rewriting history.
  `meal` is breakfast|lunch|dinner|snack. AI rows have `food_id` `ai:text`/`ai:image`.
  `settings` is a key/value table (`calorie_goal`, default 2000).
- **Migrations** run in `getDb()` (additive only). The `meal` column was backfilled
  from each row's local `created_at` hour. Restart the dev server after schema changes,
  because the connection is cached on `globalThis`.
- **Goal status** (`lib/goal.ts`): green < 85 %, amber 85–100 %, red > 100 %. Macro
  targets are 25/50/25 % of the goal (protein/carbs/fat at 4/4/9 kcal per gram).
- **Default meal** follows the clock: 4–10 breakfast, 11–15 lunch, 16–20 dinner, else snack.
- **Undo:** remove deletes immediately; Undo re-inserts under the **same id** so the
  order is kept (409 if the id was reused). Move-undo PATCHes the old meal back.
- **Dates** are local `YYYY-MM-DD` strings chosen in the browser.
- **AI:** `/api/ai/*` returns `{ isFood, items[{name,portion,calories,protein,carbs,fat}],
  totals, confidence, notes }`. Totals are summed on the server. "No food" is a 200 with
  `isFood: false`. Photos are resized in the browser to ≤ 1600 px JPEG; the server
  accepts ≤ 5 MB and checks the file's first bytes.
- **Errors:** every API returns `{ error }`. `lib/ai-client.ts` maps status codes to plain
  messages (busy, overloaded, not set up, timeout, too large, offline).

## Design system

- Tokens: `paper`, `surface`, `ink`, `muted`, `faint`, `line`, `wash`, `pine`(+`-dark`,
  `-wash`), status `ok`/`near`/`over`, macros `protein`/`carbs`/`fat`. Use the tokens
  rather than raw Tailwind palette colors.
- One bold element (the goal bar and the kcal-left number); everything else is bordered
  and flat. No shadows on cards (only on floating layers: sheet, menu, toast, button).
- Copy: sentence case, active verbs, and an action keeps its name ("Add to Lunch" →
  "Added … to Lunch"). No ALL-CAPS labels, no middle-dot strings, no emoji icons.
- Motion only answers user actions (new, moved or restored entries, menus, sheet,
  toasts) and is turned off entirely under `prefers-reduced-motion`.
- Every status color comes with text. Icon-only buttons have `aria-label`s.

## Conventions

- `lib/db.ts` and `lib/gemini.ts` import `server-only`; never import them from client code.
- API routes set `runtime = "nodejs"` and validate everything (servings 0.25–20, meal
  enum, real dates, AI item limits).
- State lives in `app/page.tsx`; components are presentational plus local UI state.
- Path alias `@/` → project root. `AGENTS.md` is generated by `next dev`; leave it.

## Environment

`.env` (gitignored):
- `GEMINI_API_KEY`: needed for `/api/ai/*`; server-side only.
- `GEMINI_MODEL` (optional): defaults to `gemini-3.5-flash-lite`
  (`gemini-2.5-flash-lite` returns 404 for new keys).

## Next Steps

- **Deploy to Vercel.** SQLite on local disk won't persist on serverless, so move storage
  to a hosted database first (e.g. Vercel Postgres/Neon or Turso, which speaks SQLite),
  set `GEMINI_API_KEY` in Vercel env vars, and add basic auth or accounts before it is public.
- **Food history charts.** A weekly/monthly view: calories against goal per day, macro
  trends, streaks. Data is already date-indexed.
- **User preferences.** Custom macro split, units (g/oz, kcal/kJ), meal time windows,
  saved custom foods and favorites (extends the `settings` table).
- **Barcode scanning.** Camera barcode reader on mobile → product lookup (e.g. Open Food
  Facts) → the same review panel as AI results.
- Also: edit an entry's servings in place, offline support, automated tests
  (`lib/nutrition.ts`, `lib/goal.ts`, API routes, Playwright flows).
