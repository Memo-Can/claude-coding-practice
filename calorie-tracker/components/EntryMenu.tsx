"use client";

import { useEffect, useRef, useState } from "react";
import { MEALS, type Meal } from "@/lib/meals";
import { MoreIcon, TrashIcon } from "./icons";

/** Per-entry actions: move to another meal, or remove. Keyboard: arrows move, Escape closes. */
export function EntryMenu({
  id,
  name,
  meal,
  onMove,
  onRemove,
}: {
  id: number;
  name: string;
  meal: Meal;
  onMove: (m: Meal) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function close(refocus = true) {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Tab") {
      close(false);
    }
  }

  const item = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-wash focus:bg-wash focus:outline-none";

  return (
    <div ref={wrapRef} className="relative -mr-2 shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        data-entry-menu={id}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Options for ${name}`}
        className={`grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-wash hover:text-ink ${open ? "bg-wash text-ink" : "text-faint"}`}
      >
        <MoreIcon />
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Options for ${name}`}
          onKeyDown={onKeyDown}
          className="absolute right-0 top-10 z-20 w-48 origin-top-right animate-[menu-in_140ms_var(--ease-out-soft)] rounded-xl border border-line bg-surface p-1 shadow-[0_10px_30px_rgb(29_38_34/0.14)]"
        >
          <p className="px-3 pb-1 pt-1.5 text-xs text-muted">Move to</p>
          {MEALS.filter((m) => m.id !== meal).map((m) => (
            <button
              key={m.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                close();
                onMove(m.id);
              }}
              className={item}
            >
              {m.label}
            </button>
          ))}
          <div className="my-1 border-t border-line" />
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              close(false);
              onRemove();
            }}
            className={`${item} text-over hover:bg-over/10 focus:bg-over/10`}
          >
            <TrashIcon className="h-4 w-4" />
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
