export const MEALS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snacks" },
] as const;

export type Meal = (typeof MEALS)[number]["id"];

export const MEAL_IDS = MEALS.map((m) => m.id) as readonly Meal[];

export function isMeal(v: unknown): v is Meal {
  return typeof v === "string" && (MEAL_IDS as readonly string[]).includes(v);
}

export function mealLabel(m: Meal): string {
  return MEALS.find((x) => x.id === m)!.label;
}

/** Best guess for which meal is being logged right now: 4–10 breakfast, 11–15 lunch, 16–20 dinner, else snack. */
export function mealForHour(hour: number): Meal {
  if (hour >= 4 && hour < 11) return "breakfast";
  if (hour >= 11 && hour < 16) return "lunch";
  if (hour >= 16 && hour < 21) return "dinner";
  return "snack";
}
