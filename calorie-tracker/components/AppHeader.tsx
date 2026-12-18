import { localToday, shiftDate } from "@/lib/nutrition";
import { ChevronLeftIcon, ChevronRightIcon, LogoMark } from "./icons";

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    long: dt.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }),
    short: dt.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }),
  };
}

function relative(iso: string): string | null {
  const today = localToday();
  if (iso === today) return "Today";
  if (iso === shiftDate(today, -1)) return "Yesterday";
  if (iso === shiftDate(today, 1)) return "Tomorrow";
  return null;
}

export function AppHeader({ date, onDateChange }: { date: string | null; onDateChange: (d: string) => void }) {
  const isToday = date === localToday();
  const p = date ? parts(date) : null;
  const rel = date ? relative(date) : null;
  const navBtn =
    "grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-wash hover:text-ink";

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5 rounded-lg">
          <LogoMark />
          <span className="whitespace-nowrap font-display text-lg font-semibold tracking-tight max-[360px]:sr-only">Calorie Tracker</span>
        </a>

        {date && p && (
          <nav aria-label="Choose day" className="flex items-center gap-1">
            <button type="button" className={navBtn} onClick={() => onDateChange(shiftDate(date, -1))} aria-label="Previous day">
              <ChevronLeftIcon />
            </button>
            <div className="min-w-0 text-center leading-tight" aria-live="polite">
              <p className="whitespace-nowrap font-display font-semibold">
                <span className="hidden sm:inline">{p.long}</span>
                <span className="sm:hidden">{p.short}</span>
              </p>
              {rel && <p className={`text-xs text-muted ${isToday ? "" : "max-sm:hidden"}`}>{rel}</p>}
              {!isToday && (
                <button type="button" onClick={() => onDateChange(localToday())} className="text-xs font-medium text-pine sm:hidden">
                  Back to today
                </button>
              )}
            </div>
            <button type="button" className={navBtn} onClick={() => onDateChange(shiftDate(date, 1))} aria-label="Next day">
              <ChevronRightIcon />
            </button>
            {!isToday && (
              <button
                type="button"
                onClick={() => onDateChange(localToday())}
                className="ml-1 rounded-full border border-line px-3 py-1.5 text-sm font-medium text-pine hover:bg-pine-wash max-sm:hidden"
              >
                Today
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
