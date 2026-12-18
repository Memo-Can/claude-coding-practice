import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DEFAULT_CALORIE_GOAL } from "./goal";
import type { Meal } from "./meals";
import type { Food, LogEntry } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "calorie-tracker.db");

type Row = {
  id: number;
  food_id: string;
  name: string;
  serving_size: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servings: number;
  meal: Meal;
  date: string;
  created_at: string;
};

// Reuse one connection across hot reloads in dev.
const globalForDb = globalThis as unknown as { __calorieDb?: DatabaseSync };

function getDb(): DatabaseSync {
  if (globalForDb.__calorieDb) return globalForDb.__calorieDb;

  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS log_entries (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      food_id      TEXT    NOT NULL,
      name         TEXT    NOT NULL,
      serving_size TEXT    NOT NULL,
      calories     REAL    NOT NULL,
      protein      REAL    NOT NULL,
      carbs        REAL    NOT NULL,
      fat          REAL    NOT NULL,
      servings     REAL    NOT NULL,
      date         TEXT    NOT NULL,
      created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    CREATE INDEX IF NOT EXISTS idx_log_entries_date ON log_entries(date);
    CREATE TABLE IF NOT EXISTS settings (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  migrate(db);
  globalForDb.__calorieDb = db;
  return db;
}

/** Additive migrations for databases created by earlier versions. */
function migrate(db: DatabaseSync) {
  const cols = db.prepare("PRAGMA table_info(log_entries)").all() as { name: string }[];
  if (!cols.some((c) => c.name === "meal")) {
    db.exec("BEGIN");
    try {
      db.exec("ALTER TABLE log_entries ADD COLUMN meal TEXT NOT NULL DEFAULT 'snack'");
      // Backfill from the local time each entry was created, using the same rule as the UI (lib/meals.ts).
      db.exec(`
        UPDATE log_entries SET meal = CASE
          WHEN CAST(strftime('%H', created_at, 'localtime') AS INTEGER) BETWEEN 4 AND 10 THEN 'breakfast'
          WHEN CAST(strftime('%H', created_at, 'localtime') AS INTEGER) BETWEEN 11 AND 15 THEN 'lunch'
          WHEN CAST(strftime('%H', created_at, 'localtime') AS INTEGER) BETWEEN 16 AND 20 THEN 'dinner'
          ELSE 'snack' END
      `);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }
}

function toEntry(r: Row): LogEntry {
  return {
    id: r.id,
    foodId: r.food_id,
    name: r.name,
    servingSize: r.serving_size,
    calories: r.calories,
    protein: r.protein,
    carbs: r.carbs,
    fat: r.fat,
    servings: r.servings,
    meal: r.meal,
    date: r.date,
    createdAt: r.created_at,
  };
}

export function listEntries(date: string): LogEntry[] {
  const rows = getDb()
    .prepare("SELECT * FROM log_entries WHERE date = ? ORDER BY id ASC")
    .all(date) as unknown as Row[];
  return rows.map(toEntry);
}

/** Nutrition snapshot for a new log row (per serving). */
export type NewEntry = Pick<
  LogEntry,
  "foodId" | "name" | "servingSize" | "calories" | "protein" | "carbs" | "fat" | "servings" | "meal"
>;

const INSERT_SQL = `INSERT INTO log_entries (food_id, name, serving_size, calories, protein, carbs, fat, servings, meal, date)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    RETURNING *`;

function insert(db: DatabaseSync, e: NewEntry, date: string): LogEntry {
  const row = db
    .prepare(INSERT_SQL)
    .get(e.foodId, e.name, e.servingSize, e.calories, e.protein, e.carbs, e.fat, e.servings, e.meal, date) as unknown as Row;
  return toEntry(row);
}

export function addEntry(food: Food, servings: number, meal: Meal, date: string): LogEntry {
  return insert(getDb(), { ...food, foodId: food.id, servings, meal }, date);
}

/** Insert several entries atomically: either all are saved or none are. */
export function addEntries(entries: NewEntry[], date: string): LogEntry[] {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const saved = entries.map((e) => insert(db, e, date));
    db.exec("COMMIT");
    return saved;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

/**
 * Re-insert a just-deleted entry under its original id (for "Undo"), so it returns to the
 * same place in the list. Returns null if that id is taken.
 */
export function restoreEntry(id: number, e: NewEntry, date: string, createdAt: string): LogEntry | null {
  try {
    const row = getDb()
      .prepare(
        `INSERT INTO log_entries (id, food_id, name, serving_size, calories, protein, carbs, fat, servings, meal, date, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         RETURNING *`,
      )
      .get(id, e.foodId, e.name, e.servingSize, e.calories, e.protein, e.carbs, e.fat, e.servings, e.meal, date, createdAt) as unknown as Row;
    return toEntry(row);
  } catch (err) {
    if (String(err).includes("UNIQUE")) return null;
    throw err;
  }
}

export function deleteEntry(id: number): boolean {
  const res = getDb().prepare("DELETE FROM log_entries WHERE id = ?").run(id);
  return Number(res.changes) > 0;
}

export function moveEntry(id: number, meal: Meal): LogEntry | null {
  const row = getDb().prepare("UPDATE log_entries SET meal = ? WHERE id = ? RETURNING *").get(meal, id) as
    | Row
    | undefined;
  return row ? toEntry(row) : null;
}

export function getCalorieGoal(): number {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = 'calorie_goal'").get() as
    | { value: string }
    | undefined;
  const n = Number(row?.value);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_CALORIE_GOAL;
}

export function setCalorieGoal(goal: number): void {
  getDb()
    .prepare("INSERT INTO settings (key, value) VALUES ('calorie_goal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(String(goal));
}
