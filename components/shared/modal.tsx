"use client";

/**
 * components/shared/modal.tsx — accessible preview modal built on the native <dialog>.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Why <dialog>: the browser already traps focus inside it, closes on Escape, and
 * returns focus to the button that opened it. Less code for us to explain.
 * On phones it slides up as a bottom sheet; on desktop it is a centred card.
 */
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  description,
  bare = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  bare?: boolean; // hero layout: children fill the card edge to edge, the title is for screen readers only
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  // Keep the real <dialog> in sync with the `open` prop.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Clicking the dark backdrop (the dialog element itself) closes it.
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-card p-0 text-ink shadow-2xl sm:m-auto sm:max-w-lg sm:rounded-3xl"
    >
      {bare ? (
        <div className="pb-safe relative">
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
          {description && (
            <p id={descId} className="sr-only">
              {description}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className="on-maroon absolute right-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Close"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          {children}
        </div>
      ) : (
        <div className="pb-safe p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="font-display text-xl">
                {title}
              </h2>
              {description && (
                <p id={descId} className="mt-1 text-sm text-muted">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid size-11 shrink-0 place-items-center rounded-full border border-line hover:bg-canvas"
              aria-label="Close"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
