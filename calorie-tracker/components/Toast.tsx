"use client";

import { useEffect } from "react";
import { CheckIcon, CloseIcon } from "./icons";

export type ToastData = { id: number; message: string; action?: { label: string; run: () => void } };

/** Single bottom toast; replaced by the next one, auto-dismisses after 5 s. */
export function Toast({ toast, onDismiss }: { toast: ToastData | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex justify-center px-4 lg:bottom-6">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex max-w-md animate-[toast-in_220ms_var(--ease-out-soft)] items-center gap-3 rounded-xl bg-ink py-2.5 pl-3.5 pr-2 text-sm text-white shadow-[0_8px_24px_rgb(29_38_34/0.25)]"
        >
          <CheckIcon className="h-4 w-4 shrink-0 text-[#8fd3a8]" />
          <span className="min-w-0">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              onClick={() => {
                toast.action!.run();
                onDismiss();
              }}
              className="shrink-0 rounded-lg px-2 py-1 font-semibold text-[#8fd3a8] hover:bg-white/10"
            >
              {toast.action.label}
            </button>
          )}
          <button type="button" onClick={onDismiss} aria-label="Dismiss" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
