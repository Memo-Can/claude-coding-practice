import { NextResponse } from "next/server";
import { AI_FOOD_IDS } from "@/lib/ai-source";
import { addEntries, addEntry, listEntries, restoreEntry, type NewEntry } from "@/lib/db";
import { FOODS_BY_ID } from "@/lib/foods";
import { isMeal } from "@/lib/meals";
import { isISODate } from "@/lib/nutrition";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_SERVINGS = 0.25;
const MAX_SERVINGS = 20;
const MAX_AI_ITEMS = 20;

const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

function validServings(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= MIN_SERVINGS && v <= MAX_SERVINGS;
}

function inRange(v: unknown, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
}

/** Validate one AI item from the client. Returns an error message or the entry to save. */
function parseAiItem(raw: unknown, foodId: string, meal: NewEntry["meal"]): NewEntry | string {
  if (!raw || typeof raw !== "object") return "Each item must be an object.";
  const i = raw as Record<string, unknown>;
  const name = typeof i.name === "string" ? i.name.trim() : "";
  const portion = typeof i.portion === "string" ? i.portion.trim() : "";
  if (!name || name.length > 100) return "Item name is required (max 100 characters).";
  if (portion.length > 60) return "Item portion must be at most 60 characters.";
  if (!inRange(i.calories, 5000)) return "Item calories must be 0–5000.";
  for (const k of ["protein", "carbs", "fat"] as const) {
    if (!inRange(i[k], 500)) return `Item ${k} must be 0–500 g.`;
  }
  const servings = i.servings ?? 1;
  if (!validServings(servings)) return `Item servings must be ${MIN_SERVINGS}–${MAX_SERVINGS}.`;
  return {
    foodId,
    name,
    servingSize: portion || "1 portion",
    calories: i.calories as number,
    protein: i.protein as number,
    carbs: i.carbs as number,
    fat: i.fat as number,
    servings,
    meal,
  };
}

/** Undo a delete: { restore: LogEntry, date } → 201 { entry } (409 if the id was reused). */
function restore(raw: unknown, date: string) {
  const r = (raw ?? {}) as Record<string, unknown>;
  const id = r.id;
  const foodId = r.foodId;
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) return bad("Invalid entry id.");
  if (typeof foodId !== "string" || !(FOODS_BY_ID.has(foodId) || Object.values(AI_FOOD_IDS).includes(foodId as never))) {
    return bad("Unknown food.");
  }
  if (!isMeal(r.meal)) return bad("Invalid meal.");
  const createdAt = typeof r.createdAt === "string" && !Number.isNaN(Date.parse(r.createdAt)) ? r.createdAt : new Date().toISOString();
  const parsed = parseAiItem({ ...r, portion: r.servingSize }, foodId, r.meal);
  if (typeof parsed === "string") return bad(parsed);
  const entry = restoreEntry(id, parsed, date, createdAt);
  if (!entry) return NextResponse.json({ error: "That entry can't be restored." }, { status: 409 });
  return NextResponse.json({ entry }, { status: 201 });
}

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get("date");
  if (!isISODate(date)) return bad("Query param 'date' must be YYYY-MM-DD.");
  return NextResponse.json({ entries: listEntries(date) });
}

/**
 * POST /api/log, either:
 * Both forms take an optional meal: "breakfast" | "lunch" | "dinner" | "snack" (default "snack").
 *   { foodId, servings, date, meal? }                 → catalog food  → 201 { entry }
 *   { items: [{name, portion, calories, protein, carbs, fat, servings?}], source: "text"|"image", date, meal? }
 *                                                     → AI estimate   → 201 { entries }
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return bad("Body must be JSON.");
  }
  const b = (body ?? {}) as Record<string, unknown>;
  if (!isISODate(b.date)) return bad("Date must be YYYY-MM-DD.");
  const meal = b.meal ?? "snack";
  if (!isMeal(meal)) return bad("'meal' must be breakfast, lunch, dinner or snack.");

  if ("restore" in b) return restore(b.restore, b.date);

  if ("items" in b) {
    if (b.source !== "text" && b.source !== "image") return bad("'source' must be 'text' or 'image'.");
    if (!Array.isArray(b.items) || b.items.length === 0 || b.items.length > MAX_AI_ITEMS) {
      return bad(`'items' must be a list of 1–${MAX_AI_ITEMS} foods.`);
    }
    const parsed: NewEntry[] = [];
    for (const raw of b.items) {
      const r = parseAiItem(raw, AI_FOOD_IDS[b.source], meal);
      if (typeof r === "string") return bad(r);
      parsed.push(r);
    }
    return NextResponse.json({ entries: addEntries(parsed, b.date) }, { status: 201 });
  }

  const food = typeof b.foodId === "string" ? FOODS_BY_ID.get(b.foodId) : undefined;
  if (!food) return bad("Unknown food.");
  if (!validServings(b.servings)) return bad(`Servings must be a number from ${MIN_SERVINGS} to ${MAX_SERVINGS}.`);
  return NextResponse.json({ entry: addEntry(food, b.servings, meal, b.date) }, { status: 201 });
}
