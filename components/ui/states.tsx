/**
 * components/ui/states.tsx — the loading / empty / error blocks every section reuses
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * (CLAUDE.md Section 7: every screen handles loading, empty, error, success).
 */
import { AlertCircle } from "lucide-react";

export function SkeletonCards({ count = 2, label }: { count?: number; label: string }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-card" />
      ))}
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-card p-5 text-center">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-2xl border border-maroon/30 bg-maroon-50 p-4">
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-maroon" aria-hidden="true" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-maroon">Something went wrong</p>
        <p className="text-sm text-ink">{message}</p>
      </div>
      <button type="button" onClick={onRetry} className="min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-semibold">
        Try again
      </button>
    </div>
  );
}
