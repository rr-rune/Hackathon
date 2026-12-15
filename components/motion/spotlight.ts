"use client";

/**
 * components/motion/spotlight.ts — the soft light that follows the pointer over cards.
 * OWNER: Front end · Dec 15 (redesign/ui-overhaul)
 *
 * One listener for the whole app (mounted once in the app shell): when the pointer
 * moves over an element with class "bento", it writes the pointer position into
 * that element's --mx / --my CSS variables. The glow itself is CSS (.bento::before
 * in motion.css). Touch screens and reduced-motion users skip it.
 */
import { useEffect } from "react";

export function useSpotlight() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    if (!fine.matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const card = (e.target as Element | null)?.closest?.(".bento") as HTMLElement | null;
        if (!card) return;
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - box.left}px`);
        card.style.setProperty("--my", `${e.clientY - box.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
    };
  }, []);
}
