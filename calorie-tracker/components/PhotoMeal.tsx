"use client";

import { useEffect, useRef, useState } from "react";
import { estimateFromImage, MAX_NOTE, prepareImage } from "@/lib/ai-client";
import type { Meal } from "@/lib/meals";
import type { NutritionEstimate } from "@/lib/types";
import { ErrorNote } from "./ErrorNote";
import { EstimateReview, type ReviewedItem } from "./EstimateReview";
import { CameraIcon, SparkleIcon } from "./icons";
import { Spinner } from "./Spinner";

export function PhotoMeal({ meal, onAdd }: { meal: Meal; onAdd: (items: ReviewedItem[]) => Promise<void> }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<NutritionEstimate | null>(null);

  // Release the object URL when the photo changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function choose(f: File | undefined) {
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setPreviewFailed(false);
    setEstimate(null);
    setError(null);
  }

  function clear() {
    setFile(null);
    setPreviewUrl(null);
    setNote("");
    setEstimate(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function analyze() {
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    setEstimate(null);
    try {
      const image = await prepareImage(file);
      setEstimate(await estimateFromImage(image, note));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 px-4 pb-5 sm:px-5">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => choose(e.target.files?.[0])}
        className="sr-only"
        id="meal-photo"
        aria-label="Meal photo"
      />

      {!file ? (
        <label
          htmlFor="meal-photo"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-faint/60 bg-paper px-4 py-10 text-center transition-colors hover:border-pine hover:bg-pine-wash has-[:focus-visible]:border-pine"
        >
          <span className="grid h-12 w-12 place-items-center rounded-full bg-pine-wash text-pine">
            <CameraIcon className="h-6 w-6" />
          </span>
          <span className="font-medium">Take or choose a photo</span>
          <span className="max-w-xs text-sm text-muted">Shoot from above with the whole plate in frame. Every food on it is identified.</span>
        </label>
      ) : (
        <>
          <div className="relative overflow-hidden rounded-xl bg-wash">
            {previewUrl && !previewFailed ? (
              <img
                src={previewUrl}
                alt="Preview of your meal photo"
                onError={() => setPreviewFailed(true)}
                className={`mx-auto w-full object-contain transition-[max-height] duration-300 ease-out-soft ${estimate ? "max-h-32" : "max-h-72"}`}
              />
            ) : (
              <p className="px-4 py-10 text-center text-sm text-muted">
                Preview isn&apos;t available for this format, but it can still be analyzed.
              </p>
            )}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-surface/75 font-medium text-pine backdrop-blur-[2px]">
                <Spinner className="h-6 w-6" label="Identifying foods…" />
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate text-muted">{file.name}</span>
            <div className="flex shrink-0 gap-3">
              <label htmlFor="meal-photo" className={`cursor-pointer font-medium text-pine hover:underline ${loading ? "pointer-events-none opacity-50" : ""}`}>
                Change
              </label>
              <button type="button" onClick={clear} disabled={loading} className="font-medium text-muted hover:underline disabled:opacity-50">
                Remove
              </button>
            </div>
          </div>

          {!estimate && (
            <>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={MAX_NOTE}
                disabled={loading}
                placeholder="Add a note (optional), e.g. “I ate about half”"
                aria-label="Optional note about the photo"
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm placeholder:text-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine-wash"
              />
              <button
                type="button"
                onClick={analyze}
                disabled={loading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {/* The overlay on the photo is the loading indicator; the button just goes quiet. */}
                <SparkleIcon className="h-4 w-4" />
                {loading ? "Identifying…" : "Identify foods"}
              </button>
            </>
          )}
        </>
      )}

      {error && <ErrorNote message={error} onRetry={file ? analyze : undefined} />}
      {estimate && (
        <EstimateReview
          key={JSON.stringify(estimate)}
          estimate={estimate}
          meal={meal}
          emptyHint="Try a clearer, closer photo of your plate in good light."
          onDiscard={() => setEstimate(null)}
          onConfirm={async (items) => {
            await onAdd(items);
            clear();
          }}
        />
      )}
    </div>
  );
}
