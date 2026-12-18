import { MEALS, type Meal } from "@/lib/meals";

export function MealPicker({ value, onChange }: { value: Meal; onChange: (m: Meal) => void }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm text-muted">Add to</legend>
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-wash p-1">
        {MEALS.map((m) => (
          <label
            key={m.id}
            className={`cursor-pointer rounded-lg px-1 py-1.5 text-center text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine ${
              value === m.id ? "bg-surface text-ink shadow-[0_1px_2px_rgb(29_38_34/0.12)]" : "text-muted hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name="meal"
              value={m.id}
              checked={value === m.id}
              onChange={() => onChange(m.id)}
              className="sr-only"
            />
            {m.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
