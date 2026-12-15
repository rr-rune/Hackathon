"use client";

/**
 * components/motion/count-up.tsx — a number that pops in when it scrolls into view,
 * and pops again whenever its value changes (e.g. credits 3 → 4 after a session).
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Small numbers (credits are 0–10) pop in rather than count; bigger ones count up.
 */
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./use-reduced-motion";

export function CountUp({ value, className = "" }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [shown, setShown] = useState(value);

  // Wait until the number is on screen, so the pop is actually seen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Count up for numbers above 20; small ones are shown as-is (the CSS pop does the rest).
  const counts = value > 20;
  useEffect(() => {
    if (!seen || !counts) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = prefersReducedMotion() ? 1 : Math.min(1, (now - start) / 700);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, value, counts]);

  return (
    <span ref={ref} className={`tabular ${className}`}>
      {/* key = value: React re-mounts the span, so the pop replays when the number changes */}
      <span key={seen ? value : "hidden"} className={seen ? "number-pop" : "opacity-0"}>
        {counts ? shown : value}
      </span>
    </span>
  );
}
