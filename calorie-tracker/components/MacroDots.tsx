import { round1 } from "@/lib/nutrition";

const MACROS = [
  { key: "protein", label: "protein", dot: "bg-protein" },
  { key: "carbs", label: "carbs", dot: "bg-carbs" },
  { key: "fat", label: "fat", dot: "bg-fat" },
] as const;

/** Compact macro readout: a colored dot per macro (same colors as the summary) and grams. */
export function MacroDots({ protein, carbs, fat }: { protein: number; carbs: number; fat: number }) {
  const v = { protein, carbs, fat };
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums">
      {MACROS.map((m) => (
        <span key={m.key} className="inline-flex items-center gap-1" title={`${round1(v[m.key])} g ${m.label}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} aria-hidden="true" />
          {round1(v[m.key])} g<span className="sr-only"> {m.label}</span>
        </span>
      ))}
    </span>
  );
}
