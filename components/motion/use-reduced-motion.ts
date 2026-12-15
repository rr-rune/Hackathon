"use client";

/**
 * components/motion/use-reduced-motion.ts — true when the user asked the OS for less motion.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * CSS animations are already shortened by globals.css; JS-driven motion (magnetic, tilt,
 * confetti, count-up) checks this and simply doesn't move.
 */
import { useEffect, useState } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}
