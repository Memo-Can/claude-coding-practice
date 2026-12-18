import { NextResponse } from "next/server";
import { aiErrorResponse, badRequest } from "@/lib/api-errors";
import { estimateFromText } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_LENGTH = 500;

/**
 * POST /api/ai/text
 * Body: { "description": "grilled chicken with rice and salad" }
 * 200 → NutritionEstimate (see lib/types.ts)
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return badRequest("Body must be JSON.");
  }
  const raw = (body as { description?: unknown } | null)?.description;
  const description = typeof raw === "string" ? raw.trim() : "";
  if (!description) return badRequest("'description' is required.");
  if (description.length > MAX_LENGTH) return badRequest(`'description' must be at most ${MAX_LENGTH} characters.`);

  try {
    return NextResponse.json(await estimateFromText(description));
  } catch (err) {
    return aiErrorResponse(err);
  }
}
