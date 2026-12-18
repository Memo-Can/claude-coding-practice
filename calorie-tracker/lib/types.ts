import type { Meal } from "./meals";

export type Food = {
  id: string;
  name: string;
  /** Human-readable serving, e.g. "100 g" or "1 large (50 g)". */
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type LogEntry = {
  id: number;
  foodId: string;
  name: string;
  servingSize: string;
  /** Nutrition for ONE serving, copied from the catalog when the entry was added. */
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servings: number;
  meal: Meal;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  createdAt: string;
};

export type Totals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

/** One food the AI identified, with nutrition for the estimated portion (not per serving). */
export type EstimatedItem = Totals & {
  name: string;
  /** The AI's portion estimate, e.g. "150 g" or "1 cup". */
  portion: string;
};

/** Response body of POST /api/ai/text and POST /api/ai/image. */
export type NutritionEstimate = {
  source: "text" | "image";
  model: string;
  /** False when the input had no recognisable food; items is then empty. */
  isFood: boolean;
  items: EstimatedItem[];
  /** Sum of items, computed on the server. */
  totals: Totals;
  confidence: "high" | "medium" | "low";
  notes: string;
};
