"use client";

import { useState } from "react";
import { mealLabel, type Meal } from "@/lib/meals";
import type { EstimatedItem, NutritionEstimate } from "@/lib/types";
import { ErrorNote } from "./ErrorNote";
import { CheckIcon } from "./icons";
import { MacroDots } from "./MacroDots";
import { Spinner } from "./Spinner";

export type ReviewedItem = EstimatedItem & { servings: number };

const CONFIDENCE = {
  high: { label: "High confidence", cls: "bg-ok/10 text-ok" },
  medium: { label: "Medium confidence", cls: "bg-near/10 text-near" },
  low: { label: "Low confidence, check the numbers", cls: "bg-over/10 text-over" },
} as const;

/**
 * Shows the foods Gemini found so the user can untick wrong ones, adjust servings,
 * and add the rest to the log in one go.
 */
export function EstimateReview({
  estimate,
  meal,
  onConfirm,
  onDiscard,
  emptyHint,
}: {
  estimate: NutritionEstimate;
  meal: Meal;
  onConfirm: (items: ReviewedItem[]) => Promise<void>;
  onDiscard: () => void;
  emptyHint: string;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => estimate.items.map(() => true));
  const [servings, setServings] = useState<string[]>(() => estimate.items.map(() => "1"));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!estimate.isFood || estimate.items.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-paper p-4 text-sm">
        <p className="font-medium">No food found</p>
        <p className="mt-1 text-muted">{emptyHint}</p>
        <button type="button" onClick={onDiscard} className="mt-3 font-medium text-pine hover:underline">
          Start over
        </button>
      </div>
    );
  }

  const parsed = servings.map(Number);
  const validAt = (i: number) => Number.isFinite(parsed[i]) && parsed[i] >= 0.25 && parsed[i] <= 20;
  const selected = estimate.items.map((_, i) => i).filter((i) => checked[i]);
  const allValid = selected.every(validAt);
  const total = selected.reduce((sum, i) => sum + estimate.items[i].calories * (validAt(i) ? parsed[i] : 0), 0);
  const conf = CONFIDENCE[estimate.confidence];

  async function confirm() {
    if (saving || selected.length === 0 || !allValid) return;
    setSaving(true);
    setError(null);
    try {
      await onConfirm(selected.map((i) => ({ ...estimate.items[i], servings: parsed[i] })));
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-paper px-4 py-2.5">
          <p className="text-sm font-medium">
            {estimate.items.length === 1 ? "1 food found" : `${estimate.items.length} foods found`}
          </p>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${conf.cls}`}>{conf.label}</span>
        </div>

        <ul className="divide-y divide-line">
          {estimate.items.map((item, i) => (
            <li key={i} className={`flex items-start gap-3 px-4 py-3 transition-opacity ${checked[i] ? "" : "opacity-45"}`}>
              <label className="relative mt-0.5 grid h-5 w-5 shrink-0 cursor-pointer place-items-center">
                <input
                  type="checkbox"
                  checked={checked[i]}
                  onChange={(e) => setChecked((c) => c.map((v, j) => (j === i ? e.target.checked : v)))}
                  aria-label={`Include ${item.name}`}
                  className="peer absolute inset-0 cursor-pointer appearance-none rounded-md border border-line bg-surface checked:border-pine checked:bg-pine"
                />
                <CheckIcon className="pointer-events-none relative h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100" />
              </label>
              <div className="min-w-0 flex-1">
                <p className="font-medium leading-snug">{item.name}</p>
                <p className="text-sm text-muted">{item.portion}</p>
                <p className="mt-1 text-xs text-muted">
                  <MacroDots protein={item.protein} carbs={item.carbs} fat={item.fat} />
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <p className="text-sm tabular-nums">
                  <span className="font-semibold">{Math.round(item.calories * (validAt(i) ? parsed[i] : 1))}</span>{" "}
                  <span className="text-muted">kcal</span>
                </p>
                <label className="flex items-center gap-1 text-xs text-muted">
                  ×
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0.25}
                    max={20}
                    step={0.25}
                    value={servings[i]}
                    disabled={!checked[i]}
                    onChange={(e) => setServings((s) => s.map((v, j) => (j === i ? e.target.value : v)))}
                    aria-label={`Servings of ${item.name}`}
                    className={`h-8 w-12 rounded-lg border text-center text-sm tabular-nums text-ink focus:border-pine focus:outline-none ${
                      validAt(i) || !checked[i] ? "border-line" : "border-over bg-over/5"
                    }`}
                  />
                </label>
              </div>
            </li>
          ))}
        </ul>

        {estimate.notes && <p className="border-t border-line px-4 py-2.5 text-xs text-muted">{estimate.notes}</p>}
      </div>

      {error && <ErrorNote message={error} />}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onDiscard}
          disabled={saving}
          className="h-11 rounded-xl px-4 text-sm font-medium text-muted hover:bg-wash hover:text-ink disabled:opacity-50"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={saving || selected.length === 0 || !allValid}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Spinner className="h-4 w-4" label="Adding" />
          ) : selected.length === 0 ? (
            "Select at least one food"
          ) : (
            <>
              Add {selected.length === 1 ? "1 food" : `${selected.length} foods`} to {mealLabel(meal)}
              <span className="font-normal text-white/75 tabular-nums">{Math.round(total)} kcal</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
