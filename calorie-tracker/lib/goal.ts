import type { Totals } from "./types";

export const DEFAULT_CALORIE_GOAL = 2000;
export const MIN_GOAL = 800;
export const MAX_GOAL = 6000;

export type GoalStatus = "ok" | "near" | "over";

/** Green below 85% of goal, amber from 85% up to the goal, red once it's exceeded. */
export function goalStatus(consumed: number, goal: number): GoalStatus {
  const ratio = consumed / goal;
  if (ratio > 1) return "over";
  if (ratio >= 0.85) return "near";
  return "ok";
}

/** Default macro split of the calorie goal: 25% protein, 50% carbs, 25% fat (4/4/9 kcal per gram). */
export function macroTargets(goal: number): Omit<Totals, "calories"> {
  return {
    protein: Math.round((goal * 0.25) / 4),
    carbs: Math.round((goal * 0.5) / 4),
    fat: Math.round((goal * 0.25) / 9),
  };
}
