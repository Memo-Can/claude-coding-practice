"use client";

import { isAiEntry } from "@/lib/ai-source";
import { MEALS, mealLabel, type Meal } from "@/lib/meals";
import { entryTotals, round1 } from "@/lib/nutrition";
import type { LogEntry } from "@/lib/types";
import { EntryMenu } from "./EntryMenu";
import { PlusIcon } from "./icons";
import { MacroDots } from "./MacroDots";

export function MealLog({
  entries,
  loading,
  onRemove,
  onMove,
  onAddTo,
  suggestedMeal,
  freshIds,
}: {
  entries: LogEntry[];
  loading: boolean;
  onRemove: (entry: LogEntry) => void;
  onMove: (entry: LogEntry, meal: Meal) => void;
  onAddTo: (meal: Meal) => void;
  /** Meal to suggest from the empty state (the one that fits the current time). */
  suggestedMeal: Meal;
  /** Entries added or restored moments ago, briefly highlighted so the change is visible. */
  freshIds: ReadonlySet<number>;
}) {
  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading your log">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-6 w-28 animate-pulse rounded bg-wash" />
            <div className="h-[72px] animate-pulse rounded-xl bg-wash" />
            <div className="h-[72px] animate-pulse rounded-xl bg-wash" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {entries.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line px-5 py-7 text-center">
          <p className="font-display text-lg font-semibold">Log your first meal</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
            Search a common food, describe what you ate in a sentence, or take a photo of your plate.
          </p>
          <button
            type="button"
            onClick={() => onAddTo(suggestedMeal)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-pine px-4 py-2 text-sm font-medium text-white hover:bg-pine-dark"
          >
            <PlusIcon className="h-4 w-4" />
            Add {mealLabel(suggestedMeal).toLowerCase()}
          </button>
        </div>
      )}

      {MEALS.map((meal) => {
        const items = entries.filter((e) => e.meal === meal.id);
        const kcal = items.reduce((s, e) => s + e.calories * e.servings, 0);
        return (
          <section key={meal.id} aria-labelledby={`meal-${meal.id}`}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 id={`meal-${meal.id}`} className="font-display text-lg font-semibold">
                {meal.label}
                {items.length > 0 && (
                  <span className="ml-2 font-sans text-sm font-normal text-muted tabular-nums">{Math.round(kcal).toLocaleString()} kcal</span>
                )}
              </h3>
              <button
                type="button"
                onClick={() => onAddTo(meal.id)}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-pine hover:bg-pine-wash"
              >
                <PlusIcon className="h-4 w-4" />
                Add<span className="sr-only"> to {meal.label}</span>
              </button>
            </div>

            {items.length === 0 ? (
              entries.length > 0 && (
                <p className="rounded-xl border border-dashed border-line px-4 py-2.5 text-sm text-faint">No {meal.label.toLowerCase()} logged</p>
              )
            ) : (
              <ul className="space-y-2">
                {items.map((e) => (
                  <EntryCard
                    key={e.id}
                    entry={e}
                    fresh={freshIds.has(e.id)}
                    onRemove={() => onRemove(e)}
                    onMove={(m) => onMove(e, m)}
                  />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function EntryCard({
  entry,
  fresh,
  onRemove,
  onMove,
}: {
  entry: LogEntry;
  fresh: boolean;
  onRemove: () => void;
  onMove: (m: Meal) => void;
}) {
  const t = entryTotals(entry);
  const ai = isAiEntry(entry.foodId);
  return (
    <li
      className={`flex items-center gap-3 rounded-xl border bg-surface px-4 py-3 transition-[border-color,box-shadow] duration-700 ${
        fresh ? "animate-[entry-in_260ms_var(--ease-out-soft)] border-pine/40 shadow-[0_0_0_3px_var(--color-pine-wash)]" : "border-line"
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <span className="truncate font-medium">{entry.name}</span>
          {ai && (
            <span
              className="shrink-0 rounded-md bg-pine-wash px-1.5 py-0.5 text-[11px] font-medium text-pine"
              title={entry.foodId === "ai:image" ? "Estimated by AI from a photo" : "Estimated by AI from a description"}
            >
              {entry.foodId === "ai:image" ? "AI photo" : "AI estimate"}
            </span>
          )}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-sm text-muted">
          <span className="min-w-0 truncate">
            {entry.servings === 1 ? entry.servingSize : `${round1(entry.servings)} × ${entry.servingSize}`}
          </span>
          <span className="text-xs">
            <MacroDots {...t} />
          </span>
        </p>
      </div>
      <p className="shrink-0 text-right">
        <span className="font-display text-lg font-semibold tabular-nums">{Math.round(t.calories)}</span>
        <span className="ml-1 text-sm text-muted">kcal</span>
      </p>
      <EntryMenu id={entry.id} name={entry.name} meal={entry.meal} onMove={onMove} onRemove={onRemove} />
    </li>
  );
}
