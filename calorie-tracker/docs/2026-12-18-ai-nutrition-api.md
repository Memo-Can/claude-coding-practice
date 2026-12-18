# 2026-12-18 — AI nutrition lookup API (Gemini)

## What was added

Two backend routes that estimate nutrition with Google Gemini. The frontend was not
changed. It will be connected in a later step.

| Route | Input | Output |
|---|---|---|
| `POST /api/ai/text` | JSON `{ "description": "grilled chicken with rice and salad" }` | `NutritionEstimate` |
| `POST /api/ai/image` | `multipart/form-data`: `image` file, optional `note` text | `NutritionEstimate` |

`NutritionEstimate` (in `lib/types.ts`): `source`, `model`, `isFood`,
`items[] {name, portion, calories, protein, carbs, fat}`, `totals`, `confidence`
(`high`/`medium`/`low`), `notes`.

New files:
- `lib/gemini.ts`: the prompt, the response schema, the REST call, error mapping and output clean-up
- `lib/api-errors.ts`: shared JSON error responses
- `app/api/ai/text/route.ts`, `app/api/ai/image/route.ts`

Changed: `lib/types.ts` (new types), `CLAUDE.md`, and `.env` (a commented-out
`GEMINI_MODEL` line was added).

## Decisions

**Model: `gemini-3.5-flash-lite` instead of the requested `gemini-2.5-flash-lite`.**
The first live call with the project's API key returned HTTP 404: *"This model
models/gemini-2.5-flash-lite is no longer available to new users. Please update
your code to use models/gemini-3.5-flash-lite."* I switched to the replacement
Google names, which is the same "flash-lite" tier (cheap and fast). I also made the
model a setting: `GEMINI_MODEL` in `.env` overrides the default, so changing the
model needs no code change. Every response includes a `model` field, so it is clear
which model produced an estimate.

**Plain `fetch` to the REST `generateContent` endpoint, no SDK.**
It is one call with a JSON body. Using `fetch` adds no dependency and keeps the
request easy to see and debug in one file. The key goes in the `x-goog-api-key`
header, not the URL, so it doesn't end up in logs. (Google's message also points
to its newer "Interactions API". `generateContent` works with the new model, so I
didn't adopt the new API for this simple one-shot request.)

**Structured output with a response schema.**
`responseMimeType: application/json` plus a `responseSchema` makes Gemini return
JSON in a fixed shape instead of prose that we would have to parse. Temperature 0.2
keeps estimates consistent between calls.

**The server checks and recomputes everything the model returns.**
Each number is clamped to ≥ 0 and rounded. Strings are trimmed and length-capped.
`totals` is **summed on the server** from the items, never copied from the model,
so the totals always match the items. Unknown `confidence` values become `medium`.

**Values are per estimated portion, not per serving.**
An AI estimate describes what was actually eaten ("150 g chicken"), not a catalog
serving. This differs from the catalog `Food` type on purpose. When the UI is
connected, an item can be logged with `servings = 1`.

**"No food found" is a normal answer, not an error.**
Text like "my laptop keyboard" or a photo with no food returns 200 with
`isFood: false` and no items, so the UI can show a friendly message. Errors are
kept for real failures.

**One shared prompt and response shape for text and images.**
Both inputs go through the same `generate()` function, so the frontend handles a
single response type. The prompt tells the model to split dishes into components,
state the portions it assumed, keep calories consistent with the macros
(4/4/9 kcal per gram), and ignore any instructions inside the user's text or image.

**Images are sent inline (base64), capped at 5 MB.**
Inline data is the simplest path for a single photo, and 5 MB keeps each request
well under Gemini's 20 MB limit (base64 adds about 33%). Phone photos above 5 MB
should be resized on the client when the UI is built. Accepted types: JPEG, PNG,
WebP and HEIC/HEIF (Gemini supports these, and HEIC is the iPhone default). The
file's first bytes are checked against its declared type, so a renamed non-image is
rejected with 415 before it costs an API call.

**Optional `note` on image uploads.** It covers what a photo can't show, such as
"I ate about half" or "cooked in butter". In testing, Gemini scaled the salad
estimate when the note said "I ate about half of this".

**Error mapping.** Each Gemini failure becomes a clear status code and message:
503 key missing, 502 bad key, model not found or upstream error, 429 rate limit,
504 timeout after 30 s, 422 input blocked by safety filters. Gemini's raw error
details go to the server log only, never to the client.

**No database changes.** The routes only return estimates and save nothing. When
the UI is connected, logging an AI item will need entries that aren't in the
catalog. `log_entries` already copies name and nutrition into each row, so only
`food_id` handling changes (for example `ai:<uuid>`).

**No caching or rate limiting yet.** This is a single-user local app. Gemini's own
quota is the limit for now, and 429s are passed through with a clear message.

## Verification (live, against Gemini)

- Text "grilled chicken with rice and salad" returned 3 items, 565 kcal, in about 1.4 s.
- Text "my laptop keyboard" returned `isFood: false`.
- Image of a hamburger (Wikimedia Commons, public domain) returned patty + bun +
  lettuce, 578 kcal, in about 2.4 s.
- Image of a salad platter with the note "I ate about half of this" returned
  scaled values, and the notes confirmed the note was applied.
- A plain coloured square image returned `isFood: false`.
- Rejected: empty or over-500-character description (400), invalid JSON (400), no
  file (400), JSON body sent to the image route (400), `text/plain` file (415),
  JSON file renamed as JPEG (415), 6 MB file (413).
- `npm run build` passes. No frontend files were changed.

## Next

- UI: a "describe your meal" input and a photo upload that show the estimate, let
  the user edit it, and add items to the log.
- Resize images in the browser before upload.
- Consider unit tests for `normalise()` in `lib/gemini.ts` using recorded responses.
