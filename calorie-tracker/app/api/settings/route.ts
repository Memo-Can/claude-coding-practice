import { NextResponse } from "next/server";
import { getCalorieGoal, setCalorieGoal } from "@/lib/db";
import { MAX_GOAL, MIN_GOAL } from "@/lib/goal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/settings → { calorieGoal } */
export async function GET() {
  return NextResponse.json({ calorieGoal: getCalorieGoal() });
}

/** PUT /api/settings { calorieGoal } → { calorieGoal } */
export async function PUT(req: Request) {
  const body = (await req.json().catch(() => null)) as { calorieGoal?: unknown } | null;
  const goal = body?.calorieGoal;
  if (typeof goal !== "number" || !Number.isInteger(goal) || goal < MIN_GOAL || goal > MAX_GOAL) {
    return NextResponse.json(
      { error: `Daily goal must be a whole number from ${MIN_GOAL} to ${MAX_GOAL} kcal.` },
      { status: 400 },
    );
  }
  setCalorieGoal(goal);
  return NextResponse.json({ calorieGoal: goal });
}
