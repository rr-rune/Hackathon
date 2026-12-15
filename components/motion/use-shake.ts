"use client";

/**
 * components/motion/use-shake.ts — a short horizontal shake for invalid input or a failed action.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 *
 *   const [shakeRef, shake] = useShake();
 *   <div ref={shakeRef}> ... </div>
 *   shake();   // after a failed lookup
 * Pair it with a visible message: motion alone never carries the error (WCAG 1.4.1).
 */
import { useCallback, useRef } from "react";

export function useShake<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const trigger = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.remove("shake");
    void el.offsetWidth; // restart the animation if it is shaken twice in a row
    el.classList.add("shake");
  }, []);
  return [ref, trigger] as const;
}
