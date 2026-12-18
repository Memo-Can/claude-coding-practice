import { NextResponse } from "next/server";
import { aiErrorResponse, badRequest } from "@/lib/api-errors";
import { estimateFromImage } from "@/lib/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB keeps the inline Gemini request well under its 20 MB cap.
const MAX_NOTE_LENGTH = 200;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

/** Check the file's first bytes so a renamed non-image is rejected before it reaches Gemini. */
function looksLikeImage(bytes: Uint8Array, mimeType: string): boolean {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  switch (mimeType) {
    case "image/jpeg":
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return ascii(1, 4) === "PNG";
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    default: // HEIC/HEIF: ISO-BMFF "ftyp" box
      return ascii(4, 8) === "ftyp";
  }
}

/**
 * POST /api/ai/image
 * multipart/form-data: image=<file> (jpeg/png/webp/heic, ≤ 5 MB), note=<optional text>
 * 200 → NutritionEstimate (see lib/types.ts)
 */
export async function POST(req: Request) {
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES + 64 * 1024) return badRequest("Image must be 5 MB or smaller.", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return badRequest("Body must be multipart/form-data with an 'image' file.");
  }

  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) return badRequest("'image' file is required.");
  if (file.size > MAX_BYTES) return badRequest("Image must be 5 MB or smaller.", 413);
  if (!ALLOWED_TYPES.has(file.type)) return badRequest("Image must be JPEG, PNG, WebP or HEIC.", 415);

  const noteRaw = form.get("note");
  const note = typeof noteRaw === "string" ? noteRaw.trim() : "";
  if (note.length > MAX_NOTE_LENGTH) return badRequest(`'note' must be at most ${MAX_NOTE_LENGTH} characters.`);

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!looksLikeImage(bytes, file.type)) return badRequest("File content does not match its image type.", 415);

  try {
    const estimate = await estimateFromImage(
      { data: Buffer.from(bytes).toString("base64"), mimeType: file.type },
      note || undefined,
    );
    return NextResponse.json(estimate);
  } catch (err) {
    return aiErrorResponse(err);
  }
}
