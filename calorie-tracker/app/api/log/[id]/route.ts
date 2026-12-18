import { NextResponse } from "next/server";
import { deleteEntry, moveEntry } from "@/lib/db";
import { isMeal } from "@/lib/meals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function parseId(ctx: { params: Promise<{ id: string }> }): Promise<number | null> {
  const num = Number((await ctx.params).id);
  return Number.isInteger(num) && num > 0 ? num : null;
}

/** PATCH /api/log/:id { meal } → 200 { entry }: move an entry to another meal. */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const num = await parseId(ctx);
  if (num === null) return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  const body = (await req.json().catch(() => null)) as { meal?: unknown } | null;
  if (!isMeal(body?.meal)) {
    return NextResponse.json({ error: "'meal' must be breakfast, lunch, dinner or snack." }, { status: 400 });
  }
  const entry = moveEntry(num, body.meal);
  if (!entry) return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  return NextResponse.json({ entry });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const num = await parseId(ctx);
  if (num === null) {
    return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  }
  if (!deleteEntry(num)) {
    return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
