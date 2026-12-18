# Ralph Loop review log

A design review loop run with the `ralph-loop` plugin (max 3 iterations). Each round
audits the running app with desktop (1280 px) and mobile (390 px) screenshots, fixes
the weakest areas, and then checks the result against the `frontend-design` skill.

## Design plan (written at the start of round 1)

- **Subject.** A personal daily food journal. Its main job is to answer *"how much
  room do I have left today?"* and make logging a meal fast.
- **Color.** Cool paper `#F6F7F4` (deliberately not the warm cream the skill flags as
  a generated-design tell), ink `#1D2622`, muted `#66736C`, line `#DDE3DE`, pine
  `#24584A` for actions. Status colors: ok `#2E9455`, near `#E07B1F`, over `#CC3D3D`.
  Macro colors: protein `#3F6FB5`, carbs `#E0A43A`, fat `#C2577A`. Each macro keeps its
  color everywhere (summary, entry cards, review list).
- **Type.** Bricolage Grotesque for the app name, headings and numbers; Instrument Sans
  for body text. Sentence case only.
- **Layout.** Header (name + date navigation) → one summary band (kcal left, goal bar
  with status color, macro progress) → meals on the left, a sticky "Add food" panel on
  the right. Below 1024 px the panel becomes a bottom sheet.
- **The bold element.** The goal bar. Everything else is quiet: borders, not shadows;
  no gradients; no decoration.
- **Checked against the skill's generic tells.** No ALL-CAPS labels, no middle-dot meta
  strings, no "→" in buttons, no emoji as icons, no identical shadowed cards. The large
  "kcal left" number is the one "big number" treatment. It stays because it is the
  answer to the product's main question, not decoration.

## Round 1

**Audit (before):**
1. No daily goal, so the total had no meaning.
2. No meal grouping; one flat list.
3. The header read like a tutorial ("Log what you eat. Totals update as you go.") and
   showed no date.
4. The summary was a template hero: a big number on a green slab, an ALL-CAPS label,
   an unlabeled bar in default Tailwind sky/amber/rose.
5. Middle-dot strings ("P 31g · C 0g · F 3.6g") everywhere; on mobile they wrapped
   mid-value ("F⏎14g").
6. Quick add was noisy: 30 servings inputs and 30 green Add buttons on screen at once.
7. Emoji in the tabs (✨ 📷) looked like a hackathon demo.
8. On mobile, adding food meant scrolling past the whole log.
9. The desktop columns were unbalanced; the default Geist font had no personality.

**Changes:**
- New design tokens (`app/globals.css`), fonts (`app/layout.tsx`), an SVG icon set, and
  a logo mark (a two-thirds ring that echoes the goal bar).
- **Header:** app name and mark, the full date ("Friday, December 18"), a
  Today/Yesterday/Tomorrow label, previous/next buttons, and a "Today" button. It is
  sticky with a blurred background.
- **Daily goal:** stored in a new `settings` table (`GET/PUT /api/settings`), editable
  inline, 800–6000 kcal. The bar is green below 85 %, amber from 85 % to 100 %, red
  over the goal. Text always comes with the color: "On track for today." / "Getting
  close to your goal." / "Over today's goal."
- **Macro breakdown:** protein, carbs and fat as grams against targets (25/50/25 % of the
  goal), with a progress bar each and their share of calories.
- **Meal categories:** a new `meal` column. Older rows were backfilled from the time
  they were created. `PATCH /api/log/:id` was added to move entries (not in the UI yet).
  The log is grouped into Breakfast/Lunch/Dinner/Snacks with subtotals and an Add
  button on each meal.
- **Entry cards:** bordered cards with name, AI badge, serving, colored macro dots and kcal.
- **Add food panel:** an "Add to" meal picker (defaults to the current meal by time
  of day) and Search/Describe/Photo tabs with icons. Search rows expand on click to a
  servings stepper and an "Add to Lunch 105 kcal" button. A search with no results
  hands the text to Describe ("Estimate 'pad thai' with AI").
- **Mobile:** a floating "Add food" button and a bottom sheet (Escape and backdrop
  close it, and the page doesn't scroll behind it).
- **Feedback:** a toast for added, removed and goal-saved actions. Skeletons while loading.
- Next.js dev indicator hidden for cleaner previews.

**Bugs found while verifying and fixed in the same round:**
- On mobile the page was 15+ px wider than the screen. The grid column sized itself to
  the full width of truncated text; fixed with `grid-cols-1` (`minmax(0,1fr)`).
- The delete button was hidden until hover but still took space, which left a gap
  on the right of each card. It is now always visible in a faint color.
- A goal under 800 triggered the browser's native popup instead of our message
  (`noValidate`).
- On days other than today, the mobile header wrapped the app name and the date
  onto two lines. "Today" moved under the date as "Back to today", and the text no
  longer wraps.
- An empty day showed an intro card plus four "No … logged" rows, and "On track" at
  0 kcal. Now it shows one "Log your first meal" card with an action button, and the
  status says "Nothing logged yet".

**Check against the frontend-design skill:**
- Pass: palette and type are specific to this app; no ALL-CAPS, middle dots, arrows
  or emoji; there is one bold element (the goal bar); borders, not shadows.
- Pass: works at 390 px with no horizontal overflow; visible focus rings; reduced
  motion respected; error and empty states tell the user what to do next.
- Not yet: deleting has no undo (a misclick loses data). Entries can't be moved
  between meals from the UI. On desktop a meal's "Add" button doesn't focus the
  search field. The AI review screens haven't been re-screenshotted with the new
  styles. Keyboard flow not yet audited.

**Verdict:** not yet at the bar. Carried into round 2.

## Round 2

**Audit (open items from round 1, plus a fresh look):**
1. Removing an entry was permanent. One misclick lost data.
2. An entry logged under the wrong meal could only be fixed by removing and re-adding it.
3. On desktop, a meal's "Add" button didn't move the cursor anywhere.
4. Every entry card faded in on each day load. The design skill flags this kind of
   scattered entrance animation as a generated-design tell.
5. Photo flow: two spinners at once (overlay and button), and on mobile the full-size
   preview pushed the found foods below the fold.
6. On mobile the floating "Add food" button disappeared whenever a toast showed.
7. Under reduced motion, animations were shortened to 0.01 ms rather than removed.

**Changes:**
- **Undo for remove.** Remove deletes right away; the toast offers **Undo**, which
  re-inserts the entry under its original id (`POST /api/log { restore }`), so it comes
  back in the same place. If the id was reused, the API answers 409.
- **Entry menu (⋯).** "Move to Breakfast / Lunch / Dinner / Snacks" and "Remove". It
  works with the keyboard (arrow keys, Escape, focus returns to the button), and
  focus follows the entry into its new meal section. Moves can be undone too.
- **Motion only in answer to an action.** Only entries just added, moved or restored
  get a brief entrance and a pine outline, which fade after about 1.6 s. A day loading
  in doesn't animate.
- **Desktop "Add":** sets the meal and focuses the search field, so you can type at once.
- **Photo flow:** the overlay on the photo is the only spinner. Once results arrive the
  preview shrinks to a 128 px strip so the list is visible.
- **Toasts** sit above the floating button on mobile instead of hiding it.
- **Reduced motion** now sets `animation: none` and `transition: none`.

**Verification:**
- On a test day: add oats and a banana from search, move the banana by keyboard (menu
  opens with focus on the first item, ↓↓ Enter), remove the oats, Undo, and the oats
  come back in Breakfast. Escape closes the menu.
- Desktop meal "Add" focuses "Search foods" (it didn't at first, because the focus
  call ran before the panel re-rendered; fixed with a deferred focus).
- Keyboard tab order: logo → previous/next day → goal → meal Add buttons and entry
  menus in reading order → meal picker (one tab stop, arrow keys switch) → tabs →
  search → food rows. The focus ring is visible everywhere.
- The Describe and Photo screens were screenshotted with mocked Gemini responses on
  desktop and mobile: review list, confidence badge, note, unticked item dimmed,
  "Add 2 foods to Lunch 453 kcal".
- **Test-harness note:** the Playwright window's animation clock didn't advance
  (`currentTime` stuck at 0), so screenshots showed toasts and new cards at their
  first frame (invisible). It was confirmed as a test-browser problem, not an app bug
  (in the DOM the elements end at opacity 1). Final screenshots were taken with reduced
  motion on, which also exercises that path.

**Check against the frontend-design skill:**
- Pass: motion now only responds to user actions ("motion that answers a person's
  action … is welcome"). No ambient entrances.
- Pass: errors and empty states give a next step; the copy is in active voice, and an
  action keeps its name through the flow ("Add to Lunch" → "Added Banana to Lunch",
  "Remove" → "Removed Banana · Undo").
- Pass: one bold element; the rest stays quiet. Menus and toasts use the same radius,
  border and shadow scale.
- Not yet: near-goal (amber) and over-goal (red) states haven't been checked visually;
  load-failure state not checked; production build not re-run since the redesign;
  documentation not updated.

**Verdict:** close, not yet complete. Round 3 covers the goal-state visuals, failure
states, the production build, and the final documentation.

## Round 3 (final)

**Audit:**
1. Amber (near) and red (over) goal states not yet seen. Checked with a mocked goal so
   the user's real goal stayed at 2,000:
   - 1,150 goal: amber bar, "Getting close to your goal. 91% of goal", "106 kcal left"
   - 900 goal: red bar, the remaining number turns red, "144 kcal over", "Over today's goal. 116% of goal"
   Both read clearly, and each color comes with text.
2. **Bug: the load-failure state was misleading.** With `/api/log` returning 500, the
   error banner showed correctly, but the summary above it still said "2,000 kcal left.
   Nothing logged yet." That presents missing data as "you ate nothing".
3. Production build not yet re-run after the redesign.

**Changes:**
- `DaySummary` gained an `unavailable` state: dashes instead of numbers, empty bars,
  and "Totals appear once your log loads." "Try again" reloads and the real totals
  return (verified: "–" became "956 kcal left").

**Verification:**
- `npm run build`: passes (type-check plus all routes, including `/api/settings`).
- Final screenshots at 1280 px and 390 px: no horizontal overflow, no console warnings
  or errors.
- Real data untouched: the goal is still 2,000. Every test entry from all three rounds was
  created on future dates and deleted afterwards.

**Final check against the frontend-design skill:**
| Skill guideline | Result |
|---|---|
| Palette and type chosen for this subject, not defaults | Cool paper + pine, macro colors used consistently; Bricolage Grotesque + Instrument Sans |
| One bold element, the rest quiet | The goal bar and "kcal left"; everything else is bordered and flat |
| No generic tells (ALL CAPS, middle dots, "→", emoji, identical shadowed cards, gradients) | None remain |
| Visual structure carries information | Meal headers hold subtotals; colored dots match the macro legend; badges mark AI entries |
| Motion only where it answers an action | New, moved and restored entries, toasts, menus, sheet; no ambient motion; off under reduced motion |
| Quality floor | Responsive to 390 px, visible focus, keyboard menus, aria-live totals, text with every status color |
| Copy: active voice, consistent action names, errors that say what to do | "Add to Lunch" → "Added Banana to Lunch"; "Remove" → "Removed Banana · Undo"; "Couldn't load your log … Try again" |

**Brief checklist:**
- Daily calorie goal with a green/amber/red progress bar ✔
- Macro breakdown with a visual ✔
- Breakfast / Lunch / Dinner / Snacks with grouped entries ✔
- Header with the app name and the date ✔
- Card-style food entries ✔
- Loading (skeletons, spinners), empty states, smooth interactions (sheet, menu,
  toasts, undo), clear error messages ✔
- Desktop and mobile ✔

**Verdict:** the design standard is met. Known limits are recorded in
`docs/2026-12-18-ralph-design-review.md` and `PLAN.md`.
