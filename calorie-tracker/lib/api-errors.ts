import { NextResponse } from "next/server";
import { GeminiError } from "./gemini";

export function badRequest(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Map errors from lib/gemini to JSON responses; anything unexpected becomes a 500. */
export function aiErrorResponse(err: unknown) {
  if (err instanceof GeminiError) return badRequest(err.message, err.status);
  console.error("[ai] unexpected error", err);
  return badRequest("Unexpected server error.", 500);
}
