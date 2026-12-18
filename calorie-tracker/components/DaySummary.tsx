"use client";

import { useState } from "react";
import { goalStatus, macroTargets, MAX_GOAL, MIN_GOAL, type GoalStatus } from "@/lib/goal";
import type { Totals } from "@/lib/types";
import { PencilIcon } from "./icons";

const STATUS: Record<GoalStatus, { bar: string; text: string; message: (left: number) => string }> = {
  ok: { bar: "bg-ok", text: "text-ok", message: () => "On track for today." },
  near: { bar: "bg-near", text: "text-near", message: (left) => (left > 0 ? "Getting close to your goal." : "Right on your goal.") },
  over: { bar: "bg-over", text: "text-over", message: () => "Over today's goal." },
};

const MACROS = [
  { key: "protein", label: "Protein", bar: "bg-protein", kcal: 4 },
  { key: "carbs", label: "Carbs", bar: "bg-carbs", kcal: 4 },
  { key: "fat", label: "Fat", bar: "bg-fat", kcal: 9 },
] as const;

export function DaySummary({
  totals,
  goal,
  loading,
  unavailable = false,
  onGoalChange,
}: {
  totals: Totals;
  goal: number | null;
  loading: boolean;
  /** The day's log failed to load: show no numbers rather than misleading zeros. */
  unavailable?: boolean;
  onGoalChange: (goal: number) => Promise<void>;
}) {
  const ready = !loading && !unavailable && goal !== null;
  const eaten = Math.round(totals.calories);
  const g = goal ?? 0;
  const left = g - eaten;
  const status = goalStatus(eaten, g || 1);
  const pct = g ? Math.min(100, (eaten / g) * 100) : 0;
  const targets = macroTargets(g || 2000);
  const macroKcal = totals.protein * 4 + totals.carbs * 4 + totals.fat * 9;

  return (
    <section aria-labelledby="summary-heading" className="rounded-2xl border border-line bg-surface">
      <h2 id="summary-heading" className="sr-only">Daily summary</h2>
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div aria-live="polite">
            {ready ? (
              <p className="flex items-baseline gap-2">
                <span className={`font-display text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl ${left < 0 ? "text-over" : ""}`}>
                  {Math.abs(left).toLocaleString()}
                </span>
                <span className="text-lg text-muted">{left < 0 ? "kcal over" : "kcal left"}</span>
              </p>
            ) : unavailable ? (
              <p className="flex items-baseline gap-2">
                <span className="font-display text-5xl font-semibold text-faint sm:text-6xl">–</span>
                <span className="text-lg text-muted">kcal left</span>
              </p>
            ) : (
              <div className="h-14 w-48 animate-pulse rounded-lg bg-wash sm:h-[60px]" />
            )}
          </div>
          <dl className="flex gap-6 text-sm">
            <div>
              <dt className="text-muted">Eaten</dt>
              <dd className="font-display text-lg font-semibold tabular-nums">{ready ? eaten.toLocaleString() : "–"}</dd>
            </div>
            <div>
              <dt className="text-muted">Daily goal</dt>
              <dd>{goal !== null ? <GoalEditor goal={goal} onSave={onGoalChange} /> : "–"}</dd>
            </div>
          </dl>
        </div>

        <div
          className="mt-5 h-3 overflow-hidden rounded-full bg-wash"
          role="progressbar"
          aria-label="Calories eaten against daily goal"
          aria-valuemin={0}
          aria-valuemax={g}
          aria-valuenow={eaten}
          aria-valuetext={`${eaten} of ${g} kcal`}
        >
          <div
            className={`h-full rounded-full transition-[width,background-color] duration-500 ease-out-soft ${ready ? STATUS[status].bar : "bg-transparent"}`}
            style={{ width: ready ? `${pct}%` : "0%" }}
          />
        </div>
        {unavailable ? (
          <p className="mt-2 text-sm text-muted">Totals appear once your log loads.</p>
        ) : ready && eaten === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing logged yet. The bar fills as you add food.</p>
        ) : (
          <p className={`mt-2 flex items-center gap-1.5 text-sm font-medium ${ready ? STATUS[status].text : "text-transparent"}`}>
            <span className={`h-2 w-2 rounded-full ${ready ? STATUS[status].bar : ""}`} aria-hidden="true" />
            {ready ? STATUS[status].message(left) : "Loading"}
            {ready && <span className="font-normal text-muted">{Math.round((eaten / g) * 100)}% of goal</span>}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 divide-x divide-line border-t border-line">
        {MACROS.map((m) => {
          const grams = totals[m.key];
          const target = targets[m.key];
          const share = macroKcal > 0 ? Math.round(((grams * m.kcal) / macroKcal) * 100) : 0;
          return (
            <div key={m.key} className="px-3 py-4 sm:px-6">
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <span className={`h-2 w-2 rounded-full ${m.bar}`} aria-hidden="true" />
                {m.label}
              </p>
              <p className="mt-1 tabular-nums">
                <span className="font-display text-xl font-semibold">{ready ? Math.round(grams) : "–"}</span>
                <span className="text-sm text-muted"> / {target} g</span>
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-wash" aria-hidden="true">
                <div
                  className={`h-full rounded-full ${m.bar} transition-[width] duration-500 ease-out-soft`}
                  style={{ width: `${ready ? Math.min(100, (grams / target) * 100) : 0}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-muted">{ready && macroKcal > 0 ? `${share}% of calories` : "\u00a0"}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function GoalEditor({ goal, onSave }: { goal: number; onSave: (g: number) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(goal));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    const n = Number(value);
    if (!Number.isInteger(n) || n < MIN_GOAL || n > MAX_GOAL) {
      setError(`Enter ${MIN_GOAL}–${MAX_GOAL}`);
      return;
    }
    setSaving(true);
    try {
      await onSave(n);
      setEditing(false);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setValue(String(goal));
          setEditing(true);
        }}
        className="group inline-flex items-center gap-1.5 rounded-md font-display text-lg font-semibold tabular-nums hover:text-pine"
        aria-label={`Daily goal ${goal} kcal. Edit`}
      >
        {goal.toLocaleString()}
        <PencilIcon className="h-3.5 w-3.5 text-faint group-hover:text-pine" />
      </button>
    );
  }

  return (
    <form
      noValidate
      className="flex items-center gap-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <input
        autoFocus
        type="number"
        inputMode="numeric"
        min={MIN_GOAL}
        max={MAX_GOAL}
        step={50}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
        aria-label="Daily calorie goal"
        aria-invalid={!!error}
        className={`w-20 rounded-md border px-2 py-1 text-right font-display font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-pine-wash ${
          error ? "border-over" : "border-line focus:border-pine"
        }`}
      />
      <button type="submit" disabled={saving} className="rounded-md bg-pine px-2.5 py-1 text-sm font-medium text-white hover:bg-pine-dark disabled:opacity-50">
        Save
      </button>
      <button type="button" onClick={() => setEditing(false)} className="rounded-md px-1.5 py-1 text-sm text-muted hover:text-ink">
        Cancel
      </button>
      {error && <span className="sr-only" role="alert">{error}</span>}
      {error && <span className="text-xs text-over">{error}</span>}
    </form>
  );
}
