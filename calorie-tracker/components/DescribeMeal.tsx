"use client";

import { useEffect, useRef, useState } from "react";
import { estimateFromText, MAX_DESCRIPTION } from "@/lib/ai-client";
import type { Meal } from "@/lib/meals";
import type { NutritionEstimate } from "@/lib/types";
import { ErrorNote } from "./ErrorNote";
import { EstimateReview, type ReviewedItem } from "./EstimateReview";
import { SparkleIcon } from "./icons";
import { Spinner } from "./Spinner";

const EXAMPLES = ["Two eggs, toast with butter and a latte", "Chicken burrito bowl with guacamole", "A slice of pepperoni pizza and a cola"];

export function DescribeMeal({
  meal,
  seed,
  onAdd,
}: {
  meal: Meal;
  /** Text handed over from a search with no results; `n` changes on every hand-over. */
  seed: { text: string; n: number } | null;
  onAdd: (items: ReviewedItem[]) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<NutritionEstimate | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!seed) return;
    setText(seed.text);
    setEstimate(null);
    setError(null);
    textareaRef.current?.focus();
  }, [seed]);

  const trimmed = text.trim();
  const canSubmit = !loading && trimmed.length > 0 && text.length <= MAX_DESCRIPTION;

  async function submit() {
    if (!canSubmit) return;
    setLoading(true);
    setError(null);
    setEstimate(null);
    try {
      setEstimate(await estimateFromText(trimmed));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 px-4 pb-5 sm:px-5">
      <label htmlFor="meal-description" className="block text-sm text-muted">
        Write what you ate the way you&apos;d say it. Amounts help.
      </label>
      <div className="relative">
        <textarea
          ref={textareaRef}
          id="meal-description"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          rows={3}
          maxLength={MAX_DESCRIPTION}
          readOnly={loading}
          placeholder="e.g. grilled chicken with rice and a side salad"
          className="w-full resize-none rounded-xl border border-line bg-surface px-3.5 py-3 placeholder:text-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine-wash read-only:bg-paper"
        />
        {text.length > MAX_DESCRIPTION * 0.8 && (
          <span className="absolute bottom-2.5 right-3 text-xs tabular-nums text-muted">
            {MAX_DESCRIPTION - text.length}
          </span>
        )}
      </div>

      {!text && !estimate && (
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setText(ex)}
              className="rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-pine hover:text-pine"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {!estimate && (
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Spinner className="h-4 w-4" label="Estimating nutrition…" />
          ) : (
            <>
              <SparkleIcon className="h-4 w-4" />
              Estimate nutrition
            </>
          )}
        </button>
      )}

      {error && <ErrorNote message={error} onRetry={submit} />}
      {estimate && (
        <EstimateReview
          key={JSON.stringify(estimate)}
          estimate={estimate}
          meal={meal}
          emptyHint="Try naming the foods and amounts, like “2 eggs and a slice of toast”."
          onDiscard={() => setEstimate(null)}
          onConfirm={async (items) => {
            await onAdd(items);
            setText("");
            setEstimate(null);
          }}
        />
      )}
    </div>
  );
}
