/**
 * components/shared/states.tsx — the loading / empty / error blocks every section reuses
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * (CLAUDE.md Section 7: every screen handles loading, empty, error, success).
 */
import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";
import { SpotArt, type SpotKind } from "./graphics";

export function SkeletonCards({ count = 2, label }: { count?: number; label: string }) {
  return (
    <div role="status" aria-live="polite" className="grid gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton grid h-28 content-center gap-2.5 rounded-2xl p-4">
          {/* placeholder shapes in the rough layout of a card: avatar + two text lines */}
          <span className="flex items-center gap-3">
            <span className="size-10 rounded-full bg-white/70" />
            <span className="h-3 w-1/3 rounded-full bg-white/70" />
          </span>
          <span className="h-3 w-2/3 rounded-full bg-white/60" />
        </div>
      ))}
    </div>
  );
}

/** Empty = an invitation to act: a small drawing, one plain sentence, and (optionally) the next step. */
export function EmptyState({ title, body, art, action }: { title: string; body: string; art?: SpotKind; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-field/60 bg-card p-5 text-center">
      {art && <SpotArt kind={art} className="mx-auto mb-2 h-20 w-28" />}
      <p className="font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-3 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="shake flex items-start gap-3 rounded-2xl border border-maroon/30 bg-maroon-50 p-4">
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
