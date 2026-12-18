# 2026-12-18 — Three ways to add food (AI connected to the UI)

## What changed

The "Add food" panel now has three tabs:

1. **Quick add**: the existing catalog search, unchanged apart from moving into a tab.
2. **✨ Describe**: a text box (max 500 chars, with a counter; Ctrl/Cmd+Enter submits).
   Calls `POST /api/ai/text`.
3. **📷 Photo**: a "Take or upload a photo" picker (opens the camera on phones), an
   image preview with Change and Remove, and an optional note ("I ate about half").
   Calls `POST /api/ai/image`.

Both AI tabs open the same **review panel**. It lists every food Gemini found, with a
checkbox (all ticked by default) and a servings field for each, a live total of the
ticked items, Gemini's confidence and note, and the buttons **Add N items to log**
and **Discard**. Saved AI entries show an **AI** or **AI · PHOTO** badge in the log.

Loading: the buttons show a spinner ("Analyzing your meal…", "Adding…"), and the
photo gets a "Identifying foods…" overlay. Inputs are disabled while a request runs,
so you can't submit twice.

Errors: shown inside the tab where they happened, with a **Try again** button.

### Files
- New components: `AddFoodPanel`, `DescribeMeal`, `PhotoMeal`, `EstimateReview` (includes `ErrorNote`), `Spinner`
- New lib files: `lib/ai-client.ts` (browser fetch, friendly errors, image resizing) and `lib/ai-source.ts`
- Changed: `app/page.tsx` (new `addAiItems` handler), `FoodSearch` (no longer draws
  its own card), `FoodLog` (AI badge), `app/api/log/route.ts` (batch AI items),
  `lib/db.ts` (`addEntries` in a transaction), and `lib/gemini.ts` (overload handling)

## Decisions

**Tabs, not three separate cards.** Three input methods side by side would push the
log off-screen. Tabs keep one compact panel. The panels stay **mounted but hidden**,
so switching tabs never loses a photo, a typed description or a pending result.

**Review before saving, for text too.** You asked for confirmation on photos. Using
the same review panel for text costs nothing and is safer, because AI guesses can be
wrong either way. It is one component, one UX and one code path.

**Tick boxes and servings, but no free editing of AI numbers (yet).** Unticking
covers "that's not on my plate", and servings covers "I had two". Editing the name
and macros of each item would make the panel much busier. It is listed as a next step.

**Save AI items to the existing table; no schema change.** `log_entries` already
copies name, serving and nutrition into each row. AI rows use `food_id = "ai:text"`
or `"ai:image"`, and the AI's portion text becomes `serving_size`. Nutrition is per
estimated portion, so `servings` defaults to 1. That gave persistence, totals and
delete with no migration.

**One batch request, saved in one transaction.** Confirming 3 items is one
`POST /api/log { items, source, date }`, and `addEntries` wraps the inserts in
`BEGIN/COMMIT`. If anything fails, nothing is saved, so you never get half a meal.
The catalog form of `POST /api/log` still works the same way.

**The server re-validates AI items.** The review panel sends values back from the
browser, so the server doesn't trust them: at most 20 items, name 1–100 chars,
portion ≤ 60, 0–5000 kcal, 0–500 g per macro, servings 0.25–20. This stops bad or
tampered data from reaching the database.

**Resize photos in the browser.** Phone photos are often 3–12 MB, over the API's
5 MB limit, and slow to upload. Images are drawn to a canvas, capped at 1600 px on
the longest side (plenty for food recognition) and encoded as JPEG at quality 0.85.
In testing, a 39 MB image was sent as 0.77 MB. Small images that are already
supported are sent unchanged. If the browser can't decode the file (HEIC in Chrome),
the original is sent when it is ≤ 5 MB, and the preview shows a short "Preview isn't
available" note instead of a broken image.

**Friendly errors chosen by status code, in one place.** `lib/ai-client.ts` maps
statuses to plain-language messages: busy (429), overloaded or not set up (503),
too slow (504), too large (413), wrong type (415), couldn't analyze (422), and
offline (network failure). Errors show inside the tab, next to what failed, with
Try again. The log stays visible.

**Gemini overload is now its own case.** During testing Gemini returned
`503 "This model is currently experiencing high demand"` several times; it usually
cleared within seconds. Previously this became a generic 502 "Gemini returned an
error". Now upstream 500/503 become our 503 with "The AI is overloaded right now.
Please try again in a moment." For 503 the client shows the server's message,
because 503 also covers a missing API key and the two need different advice.

**"No food found" is an answer, not an error.** It shows a soft amber hint suited to
the input ("Try naming the foods and amounts…" or "Try a clearer, closer photo…").

**Save errors stay in the review panel.** If saving fails, the review stays open
with the error, so you don't lose the estimate and need a second AI call.

## Verification

Tested in a headless browser against the live dev server, with real Gemini calls
unless noted:

- Describe: the spinner showed. A real Gemini 503 (overloaded) showed the error, then
  Try again returned 3 items (eggs, toast, coffee), and Add saved all 3 with AI badges.
- Photo: hamburger photo, preview loaded, overlay spinner showed. Found bun, patty
  and lettuce. Unticked lettuce and set the patty to ×2, and the footer showed 840
  kcal. "Add 2 items" saved both. After a page reload, both entries and the total
  (1,884 kcal, checked by hand) were still there.
- Mocked responses: 429 showed "The AI is busy right now…"; a network failure showed
  "Can't reach the server…"; `isFood: false` showed the friendly hint; a failed save
  kept the review open with the error.
- Quick add still works (banana added, total 1,989 matched the database).
- Resize: a 4000×3000, 39 MB PNG was uploaded as a 0.77 MB JPEG.
- Mobile width (390 px): tabs, photo picker and log badges lay out correctly.
- API: batch save returns 201, a bad item returns 400 with nothing saved, a bad
  `source` returns 400, and catalog adds are unchanged.
- `npm run build` passes.
- Test entries I created were deleted afterwards. Existing entries were not touched.

## Known limitations

- On phones the "Add food" panel sits below the log, so a long log means scrolling.
- AI values can't be edited, only ticked or scaled.
- There is no automatic retry when Gemini is overloaded. You press Try again.
