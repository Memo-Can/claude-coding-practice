"use client";

import { useMemo, useState } from "react";
import { searchFoods } from "@/lib/foods";
import { mealLabel, type Meal } from "@/lib/meals";
import { round1 } from "@/lib/nutrition";
import type { Food } from "@/lib/types";
import { CloseIcon, MinusIcon, PlusIcon, SearchIcon, SparkleIcon } from "./icons";
import { MacroDots } from "./MacroDots";
import { Spinner } from "./Spinner";

const STEP = 0.5;
const MIN = 0.25;
const MAX = 20;

export function FoodSearch({
  meal,
  onAdd,
  onAskAi,
}: {
  meal: Meal;
  onAdd: (food: Food, servings: number) => Promise<void>;
  onAskAi: (query: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const results = useMemo(() => searchFoods(query), [query]);

  return (
    <div>
      <div className="px-4 pb-3 sm:px-5">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpenId(null);
            }}
            placeholder="Search foods"
            aria-label="Search foods"
            className="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-10 placeholder:text-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine-wash [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-faint hover:bg-wash hover:text-ink"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="px-5 pb-6 pt-3 text-center">
          <p className="font-medium">No common food matches “{query}”</p>
          <p className="mt-1 text-sm text-muted">The AI can estimate anything you describe.</p>
          <button
            type="button"
            onClick={() => onAskAi(query)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-pine px-4 py-2 text-sm font-medium text-white hover:bg-pine-dark"
          >
            <SparkleIcon className="h-4 w-4" />
            Estimate “{query.length > 24 ? `${query.slice(0, 24)}…` : query}” with AI
          </button>
        </div>
      ) : (
        <ul className="border-t border-line">
          {results.map((food) => (
            <FoodRow
              key={food.id}
              food={food}
              open={openId === food.id}
              onToggle={() => setOpenId((id) => (id === food.id ? null : food.id))}
              meal={meal}
              onAdd={async (s) => {
                await onAdd(food, s);
                setOpenId(null);
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function FoodRow({
  food,
  open,
  onToggle,
  meal,
  onAdd,
}: {
  food: Food;
  open: boolean;
  onToggle: () => void;
  meal: Meal;
  onAdd: (servings: number) => Promise<void>;
}) {
  const [servings, setServings] = useState(1);
  const [busy, setBusy] = useState(false);
  const set = (n: number) => setServings(Math.min(MAX, Math.max(MIN, Math.round(n * 4) / 4)));

  async function add() {
    setBusy(true);
    try {
      await onAdd(servings);
      setServings(1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={`border-b border-line last:border-b-0 ${open ? "bg-paper" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-paper sm:px-5"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{food.name}</span>
          <span className="block truncate text-sm text-muted">{food.servingSize}</span>
        </span>
        <span className="shrink-0 text-sm tabular-nums">
          <span className="font-semibold">{food.calories}</span> <span className="text-muted">kcal</span>
        </span>
        <span
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors ${
            open ? "bg-pine text-white" : "bg-wash text-pine"
          }`}
          aria-hidden="true"
        >
          <PlusIcon className={`h-4 w-4 transition-transform ${open ? "rotate-45" : ""}`} />
        </span>
      </button>

      {open && (
        <div className="space-y-3 px-4 pb-4 sm:px-5">
          <p className="text-xs text-muted">
            Per serving: <MacroDots protein={food.protein} carbs={food.carbs} fat={food.fat} />
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-line bg-surface">
              <button type="button" onClick={() => set(servings - STEP)} disabled={servings <= MIN} aria-label="Fewer servings" className="grid h-10 w-10 place-items-center rounded-l-xl text-muted hover:text-ink disabled:opacity-30">
                <MinusIcon />
              </button>
              <input
                type="number"
                inputMode="decimal"
                min={MIN}
                max={MAX}
                step={0.25}
                value={servings}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isFinite(n) && n > 0) set(n);
                }}
                onKeyDown={(e) => e.key === "Enter" && add()}
                aria-label={`Servings of ${food.name}`}
                className="h-10 w-12 border-x border-line text-center font-medium tabular-nums focus:outline-none"
              />
              <button type="button" onClick={() => set(servings + STEP)} disabled={servings >= MAX} aria-label="More servings" className="grid h-10 w-10 place-items-center rounded-r-xl text-muted hover:text-ink disabled:opacity-30">
                <PlusIcon />
              </button>
            </div>
            <button
              type="button"
              onClick={add}
              disabled={busy}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-pine px-4 text-sm font-medium text-white hover:bg-pine-dark disabled:opacity-60"
            >
              {busy ? <Spinner className="h-4 w-4" label="Adding" /> : `Add to ${mealLabel(meal)}`}
              {!busy && <span className="font-normal text-white/75 tabular-nums">{Math.round(food.calories * servings)} kcal</span>}
            </button>
          </div>
          {servings !== 1 && (
            <p className="text-xs text-muted tabular-nums">
              {round1(servings)} × {food.servingSize}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
