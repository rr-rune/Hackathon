"use client";

/**
 * components/motion/toast.tsx — small floating messages that spring in and fade out.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 *
 *   <ToastProvider> wraps the app (app-shell.tsx).
 *   const toast = useToast();  toast.show("Signed. Waiting for Ana.", "success");
 * The list is an aria-live region, so screen readers hear every toast.
 * Each toast stays 4.5s (long enough to read) and can be dismissed by hand.
 */
import { AlertCircle, X } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { SuccessCheck } from "./success-check";

type Tone = "success" | "error" | "info";
type Toast = { id: number; text: string; tone: Tone; leaving: boolean };

const ToastContext = createContext<{ show: (text: string, tone?: Tone) => void } | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  // Outside the provider (e.g. a unit render) toasts are a no-op instead of a crash.
  return ctx ?? { show: () => {} };
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    // Play the exit animation, then remove.
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 220);
  }, []);

  const show = useCallback(
    (text: string, tone: Tone = "info") => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { id, text, tone, leaving: false }]); // at most 3
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-8"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`glass pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl py-3 pl-3.5 pr-2 text-[15px] shadow-lift ${
              t.leaving ? "toast-out" : "toast-in"
            }`}
          >
            {t.tone === "success" && <SuccessCheck size={22} className="text-teach-fg" />}
            {t.tone === "error" && <AlertCircle className="size-5 shrink-0 text-maroon" aria-hidden="true" />}
            <p className="flex-1 font-medium">{t.text}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss message"
              className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-black/5"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
