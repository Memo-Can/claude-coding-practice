import type { NutritionEstimate } from "./types";

/** Browser-side helpers for the /api/ai/* routes. */

export const MAX_DESCRIPTION = 500;
export const MAX_NOTE = 200;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const RESIZE_MAX_DIMENSION = 1600;
const UPLOADABLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

/** An error whose message is already written for the user. */
export class FriendlyError extends Error {}

function friendlyMessage(status: number, serverMessage?: string): string {
  switch (status) {
    case 400:
      return serverMessage ?? "That request didn't look right. Please try again.";
    case 413:
      return "That photo is too large. Please use one under 5 MB.";
    case 415:
      return "That file type isn't supported. Please use a JPEG, PNG, WebP or HEIC photo.";
    case 422:
      return "The AI couldn't analyze that. Try a different photo or description.";
    case 429:
      return "The AI is busy right now. Wait a minute and try again.";
    case 503: // Either the key is missing or Gemini is overloaded; the server message says which.
      return serverMessage ?? "The AI is unavailable right now. Please try again in a moment.";
    case 504:
      return "The AI took too long to answer. Please try again.";
    default:
      return "Something went wrong with the AI lookup. Please try again.";
  }
}

export async function postJson<T>(url: string, init: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new FriendlyError("Can't reach the server. Check your connection and try again.");
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new FriendlyError(friendlyMessage(res.status, body.error));
  }
  return (await res.json()) as T;
}

export function estimateFromText(description: string): Promise<NutritionEstimate> {
  return postJson("/api/ai/text", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });
}

export function estimateFromImage(image: Blob, note: string): Promise<NutritionEstimate> {
  const form = new FormData();
  form.append("image", image, image instanceof File ? image.name : "meal.jpg");
  if (note.trim()) form.append("note", note.trim());
  return postJson("/api/ai/image", { method: "POST", body: form });
}

/**
 * Shrink a photo to at most 1600 px on its longest side as JPEG, so phone photos fit the
 * 5 MB upload limit and upload faster. Falls back to the original file if the browser
 * can't decode it (e.g. HEIC in Chrome) and it's small enough to send as-is.
 */
export async function prepareImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, RESIZE_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= MAX_UPLOAD_BYTES && UPLOADABLE_TYPES.has(file.type)) {
      bitmap.close();
      return file; // Already small: send untouched.
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob) throw new Error("encode failed");
    return blob;
  } catch {
    if (!UPLOADABLE_TYPES.has(file.type)) {
      throw new FriendlyError("That file type isn't supported. Please use a JPEG, PNG, WebP or HEIC photo.");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new FriendlyError("That photo is too large to upload. Please use one under 5 MB.");
    }
    return file;
  }
}
