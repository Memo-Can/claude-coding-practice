"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AddFoodPanel } from "@/components/AddFoodPanel";
import { AppHeader } from "@/components/AppHeader";
import { DaySummary } from "@/components/DaySummary";
import { ErrorNote } from "@/components/ErrorNote";
import type { ReviewedItem } from "@/components/EstimateReview";
import { PlusIcon } from "@/components/icons";
import { MealLog } from "@/components/MealLog";
import { Toast, type ToastData } from "@/components/Toast";
import { postJson } from "@/lib/ai-client";
import { mealForHour, mealLabel, type Meal } from "@/lib/meals";
import { localToday, sumTotals } from "@/lib/nutrition";
import type { Food, LogEntry } from "@/lib/types";

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Something went wrong (${res.status}). Please try again.`);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export default function Home() {
  const [date, setDate] = useState<string | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [goal, setGoal] = useState<number | null>(null);
  const [meal, setMeal] = useState<Meal>("breakfast");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  const toastId = useRef(0);
  const [freshIds, setFreshIds] = useState<ReadonlySet<number>>(new Set());
  const markFresh = useCallback((ids: number[]) => {
    setFreshIds(new Set(ids));
    setTimeout(() => setFreshIds((cur) => (ids.every((id) => cur.has(id)) ? new Set() : cur)), 1600);
  }, []);
  // Lets async callbacks (like Undo) check which day is on screen without re-binding.
  const dateRef = useRef<string | null>(null);
  dateRef.current = date;

  const showToast = useCallback((message: string, action?: ToastData["action"]) => {
    toastId.current += 1;
    setToast({ id: toastId.current, message, action });
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  // Pick "today" and the likely meal on the client so they follow the browser's clock.
  useEffect(() => {
    setDate(localToday());
    setMeal(mealForHour(new Date().getHours()));
    api<{ calorieGoal: number }>("/api/settings")
      .then((s) => setGoal(s.calorieGoal))
      .catch(() => setGoal(2000));
  }, []);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    api<{ entries: LogEntry[] }>(`/api/log?date=${date}`)
      .then((d) => !cancelled && setEntries(d.entries))
      .catch((e: Error) => !cancelled && setLoadError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [date, reloadKey]);

  const totals = useMemo(() => sumTotals(entries), [entries]);

  const focusAfterRender = useRef<number | null>(null);
  useEffect(() => {
    if (focusAfterRender.current === null) return;
    document.querySelector<HTMLElement>(`[data-entry-menu="${focusAfterRender.current}"]`)?.focus();
    focusAfterRender.current = null;
  }, [entries]);

  const addFood = useCallback(
    async (food: Food, servings: number) => {
      if (!date) return;
      try {
        const { entry } = await api<{ entry: LogEntry }>("/api/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ foodId: food.id, servings, date, meal }),
        });
        setEntries((prev) => [...prev, entry]);
        markFresh([entry.id]);
        showToast(`Added ${food.name} to ${mealLabel(meal)}`);
      } catch (e) {
        showToast((e as Error).message);
      }
    },
    [date, meal, showToast, markFresh],
  );

  // Errors are thrown (not toasted) so the review panel can show them next to the foods.
  const addAiItems = useCallback(
    async (items: ReviewedItem[], source: "text" | "image") => {
      if (!date) return;
      const { entries: saved } = await postJson<{ entries: LogEntry[] }>("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, source, items, meal }),
      });
      setEntries((prev) => [...prev, ...saved]);
      markFresh(saved.map((e) => e.id));
      showToast(`Added ${saved.length === 1 ? saved[0].name : `${saved.length} foods`} to ${mealLabel(meal)}`);
      setSheetOpen(false);
    },
    [date, meal, showToast, markFresh],
  );

  const restoreEntry = useCallback(
    async (entry: LogEntry) => {
      try {
        const { entry: back } = await api<{ entry: LogEntry }>("/api/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date: entry.date, restore: entry }),
        });
        if (back.date === dateRef.current) {
          setEntries((prev) => [...prev, back].sort((a, b) => a.id - b.id));
          markFresh([back.id]);
        }
        showToast(`Restored ${back.name}`);
      } catch (e) {
        showToast((e as Error).message);
      }
    },
    [showToast, markFresh],
  );

  const removeEntry = useCallback(
    async (entry: LogEntry) => {
      try {
        await api<void>(`/api/log/${entry.id}`, { method: "DELETE" });
        setEntries((prev) => prev.filter((e) => e.id !== entry.id));
        showToast(`Removed ${entry.name}`, { label: "Undo", run: () => restoreEntry(entry) });
      } catch (e) {
        showToast((e as Error).message);
      }
    },
    [showToast, restoreEntry],
  );

  const moveEntry = useCallback(
    async (entry: LogEntry, to: Meal) => {
      try {
        const { entry: moved } = await api<{ entry: LogEntry }>(`/api/log/${entry.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ meal: to }),
        });
        setEntries((prev) => prev.map((e) => (e.id === moved.id ? moved : e)));
        markFresh([moved.id]);
        // The card remounts under its new meal; keep keyboard focus on it (see effect below).
        focusAfterRender.current = moved.id;
        showToast(`Moved ${entry.name} to ${mealLabel(to)}`, {
          label: "Undo",
          run: () => {
            api<{ entry: LogEntry }>(`/api/log/${entry.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ meal: entry.meal }),
            })
              .then(({ entry: back }) => setEntries((prev) => prev.map((e) => (e.id === back.id ? back : e))))
              .catch((e: Error) => showToast(e.message));
          },
        });
      } catch (e) {
        showToast((e as Error).message);
      }
    },
    [showToast, markFresh],
  );

  const saveGoal = useCallback(
    async (g: number) => {
      const res = await api<{ calorieGoal: number }>("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ calorieGoal: g }),
      });
      setGoal(res.calorieGoal);
      showToast(`Daily goal set to ${res.calorieGoal.toLocaleString()} kcal`);
    },
    [showToast],
  );

  const openAddFor = useCallback((m: Meal) => {
    setMeal(m);
    setSheetOpen(true);
    // Desktop: the panel is already visible, so put the cursor where typing starts.
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setTimeout(() => {
        document.querySelector<HTMLElement>("#panel-search:not([hidden]) input, #panel-describe:not([hidden]) textarea")?.focus();
      }, 0);
    }
  }, []);

  return (
    <>
      <AppHeader date={date} onDateChange={setDate} />

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
          <div className="space-y-8">
            <DaySummary
              totals={totals}
              goal={goal}
              loading={loading || !date}
              unavailable={!!loadError}
              onGoalChange={saveGoal}
            />
            {loadError ? (
              <ErrorNote message={`Couldn't load your log. ${loadError}`} onRetry={() => setReloadKey((k) => k + 1)} />
            ) : (
              <MealLog
                entries={entries}
                loading={loading || !date}
                onRemove={removeEntry}
                onMove={moveEntry}
                onAddTo={openAddFor}
                suggestedMeal={meal}
                freshIds={freshIds}
              />
            )}
          </div>

          <AddFoodPanel
            meal={meal}
            onMealChange={setMeal}
            sheetOpen={sheetOpen}
            onCloseSheet={() => setSheetOpen(false)}
            onAddFood={addFood}
            onAddAiItems={addAiItems}
          />
        </div>
      </main>

      {/* Mobile: one obvious way in. */}
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className={`fixed bottom-5 left-1/2 z-30 inline-flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-pine pl-4 pr-5 font-medium text-white shadow-[0_8px_24px_rgb(36_88_74/0.35)] transition-opacity hover:bg-pine-dark lg:hidden ${
          sheetOpen ? "pointer-events-none opacity-0" : ""
        }`}
      >
        <PlusIcon className="h-5 w-5" />
        Add food
      </button>

      <Toast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
