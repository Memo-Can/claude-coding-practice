import { AlertIcon } from "./icons";

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-over/25 bg-over/5 px-4 py-3 text-sm">
      <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-over" />
      <p className="flex-1 text-ink">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="shrink-0 font-medium text-over hover:underline">
          Try again
        </button>
      )}
    </div>
  );
}
