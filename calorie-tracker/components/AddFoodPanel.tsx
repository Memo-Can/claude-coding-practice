"use client";

import { useEffect, useState } from "react";
import type { Meal } from "@/lib/meals";
import type { Food } from "@/lib/types";
import { DescribeMeal } from "./DescribeMeal";
import type { ReviewedItem } from "./EstimateReview";
import { FoodSearch } from "./FoodSearch";
import { CameraIcon, CloseIcon, SearchIcon, SparkleIcon } from "./icons";
import { MealPicker } from "./MealPicker";
import { PhotoMeal } from "./PhotoMeal";

const TABS = [
  { id: "search", label: "Search", Icon: SearchIcon },
  { id: "describe", label: "Describe", Icon: SparkleIcon },
  { id: "photo", label: "Photo", Icon: CameraIcon },
] as const;
type TabId = (typeof TABS)[number]["id"];

/**
 * Sticky side panel on desktop; a bottom sheet on smaller screens (opened from the
 * floating button or a meal's Add button). Rendered once so state survives both layouts.
 */
export function AddFoodPanel({
  meal,
  onMealChange,
  sheetOpen,
  onCloseSheet,
  onAddFood,
  onAddAiItems,
}: {
  meal: Meal;
  onMealChange: (m: Meal) => void;
  sheetOpen: boolean;
  onCloseSheet: () => void;
  onAddFood: (food: Food, servings: number) => Promise<void>;
  onAddAiItems: (items: ReviewedItem[], source: "text" | "image") => Promise<void>;
}) {
  const [tab, setTab] = useState<TabId>("search");
  const [describeSeed, setDescribeSeed] = useState<{ text: string; n: number } | null>(null);

  // Escape closes the sheet; lock page scroll behind it on small screens.
  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseSheet();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    if (window.matchMedia("(max-width: 1023px)").matches) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [sheetOpen, onCloseSheet]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onCloseSheet}
        className={`fixed inset-0 z-40 bg-ink/30 transition-opacity lg:hidden ${sheetOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <section
        aria-labelledby="add-food-heading"
        className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-3xl border border-line bg-surface shadow-[0_-12px_40px_rgb(29_38_34/0.18)] transition-[transform,visibility] duration-300 ease-out-soft
          lg:sticky lg:top-24 lg:z-auto lg:max-h-[calc(100dvh-7.5rem)] lg:translate-y-0 lg:rounded-2xl lg:shadow-none lg:visible
          ${sheetOpen ? "visible translate-y-0" : "invisible translate-y-full"}`}
      >
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-line lg:hidden" aria-hidden="true" />
        <div className="space-y-4 px-4 pb-3 pt-3 sm:px-5 lg:pt-5">
          <div className="flex items-center justify-between">
            <h2 id="add-food-heading" className="font-display text-xl font-semibold">Add food</h2>
            <button type="button" onClick={onCloseSheet} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-wash hover:text-ink lg:hidden">
              <CloseIcon />
            </button>
          </div>
          <MealPicker value={meal} onChange={onMealChange} />
          <div role="tablist" aria-label="Ways to add food" className="flex gap-5 border-b border-line">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`panel-${id}`}
                onClick={() => setTab(id)}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 pt-1 text-sm font-medium transition-colors ${
                  tab === id ? "border-pine text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                <Icon className={`h-4 w-4 ${tab === id ? "text-pine" : ""}`} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Panels stay mounted (just hidden) so switching tabs never loses a pending AI result. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
          <div role="tabpanel" id="panel-search" aria-labelledby="tab-search" hidden={tab !== "search"}>
            <FoodSearch
              meal={meal}
              onAdd={onAddFood}
              onAskAi={(q) => {
                setDescribeSeed((s) => ({ text: q, n: (s?.n ?? 0) + 1 }));
                setTab("describe");
              }}
            />
          </div>
          <div role="tabpanel" id="panel-describe" aria-labelledby="tab-describe" hidden={tab !== "describe"}>
            <DescribeMeal meal={meal} seed={describeSeed} onAdd={(items) => onAddAiItems(items, "text")} />
          </div>
          <div role="tabpanel" id="panel-photo" aria-labelledby="tab-photo" hidden={tab !== "photo"}>
            <PhotoMeal meal={meal} onAdd={(items) => onAddAiItems(items, "image")} />
          </div>
        </div>
      </section>
    </>
  );
}
