# 2026-12-18 — Initial build

## What was built

A single-page calorie tracker in Next.js + TypeScript + Tailwind:

- A search bar over a built-in catalog of 30 common foods (chicken, rice, eggs,
  banana, oats, salmon, tofu and more). Each food has a serving size, calories,
  protein, carbs and fat.
- An Add button on each food, with a servings field (0.25–20, steps of 0.25).
- A daily food log listing each entry with its calories and macros, and a remove button.
- A summary card at the top: total calories, total protein, carbs and fat, and a
  bar showing how calories split across the macros.
- Previous / next day navigation, so past days can be viewed and filled in.
- Saving to a local SQLite database, so the log survives refreshes and restarts.

## Architecture

```
Browser (app/page.tsx, client component)
  ├─ FoodSearch → FoodRow ── POST /api/log ──┐
  ├─ FoodLog ─────────────── DELETE /api/log/:id ─┤
  ├─ DateNav ── date change → GET /api/log?date= ─┤
  └─ DailySummary (totals computed from entries)  │
                                                  ▼
                         Route handlers (app/api/log/...)
                                  │ validate input
                                  ▼
                         lib/db.ts → data/calorie-tracker.db (SQLite)
```

### Data model

`Food` (static, `lib/foods.ts`): `id, name, servingSize, calories, protein, carbs, fat`.

`log_entries` (SQLite):

| column | type | notes |
|---|---|---|
| id | INTEGER PK | autoincrement |
| food_id | TEXT | catalog id |
| name, serving_size | TEXT | copied from the catalog |
| calories, protein, carbs, fat | REAL | per serving, copied from the catalog |
| servings | REAL | multiplier |
| date | TEXT | local day, `YYYY-MM-DD`, indexed |
| created_at | TEXT | ISO timestamp |

### UI flow

1. Page loads, picks today's date in the browser, and fetches that day's entries.
2. Typing in search filters the catalog instantly (client-side).
3. Add posts to the API. The saved entry is appended and the totals recompute.
4. ✕ sends a delete. The entry is removed and the totals recompute.
5. Prev/Next changes the date and refetches.
6. Refreshing reloads everything from SQLite.

## Decisions

**SQLite via built-in `node:sqlite` instead of `better-sqlite3`, Prisma or a JSON file.**
The brief asked for a local database. `node:sqlite` ships with Node 22, so there is
no native module to compile, no ORM codegen step, and only a few lines of setup.
`better-sqlite3` needs a native build that can fail on some machines. Prisma adds a
schema and generate step that this one-table app doesn't need. A JSON file isn't a
real database and is easy to corrupt with concurrent writes.
*Trade-off:* the module is still marked experimental and prints a warning, and the
app needs Node ≥ 22.13. If its API changes, only `lib/db.ts` needs touching.

**Server database rather than browser storage (localStorage or IndexedDB).**
A real database file on disk is what was asked for. It also makes later features
(history queries, multiple devices on the same network, backups) straightforward.
*Trade-off:* the app needs its Node server running. It can't be a static export.

**Food catalog as a TypeScript constant, not a database table.**
The catalog is read-only reference data. Keeping it in code makes it type-checked,
lets client-side search work instantly with no requests, and keeps the database
schema to one table. The server re-checks `foodId` against the same constant, so
clients can't send made-up nutrition values.

**Copy nutrition into each log entry.**
If a catalog value is corrected later, past days don't silently change. This also
prepares for custom foods, which can be stored the same way.

**Local-date strings chosen on the client.**
"Today" must mean the user's day, not the server's (UTC) day. Dates are stored as
`YYYY-MM-DD` text, which sorts and compares correctly and is indexed.

**Route handlers + a client page, not Server Actions.**
A small JSON API (`GET`/`POST`/`DELETE`) is easy to test with `curl`, keeps the
client/server boundary explicit, and can be reused later by other clients.

**State in one client component, totals computed on the client.**
The app has a single screen, so a state library would be overkill. Totals come from
the loaded entries, so they always match what is on screen.

**Tailwind v4 CSS-first config.**
Theme colors (`brand-*`) are defined with `@theme` in `globals.css`, the v4 default,
so there is no `tailwind.config` file.

**Validation limits.** Servings 0.25–20. Dates must be real calendar dates
(`2026-02-30` is rejected). Unknown food ids are rejected. Errors return JSON
`{ error }` with status 400 or 404, and the UI shows them in a dismissible banner.

## Verification

- `npm run build` passes (includes the TypeScript check).
- API checked with `curl`: add, list, delete (204 then 404), and rejection of an
  unknown food, zero servings and an invalid date.
- In a browser: searched "egg", added it, and saw the totals update correctly
  (248 + 72 = 320 kcal). Refreshed and the log was still there. Removed an entry
  and the totals updated.
- Test entries were deleted afterwards, so the database starts empty.

## Not done yet

No automated tests, no way to edit an entry in place, no custom foods, no goals.
See "Coming next" in `CLAUDE.md`.
