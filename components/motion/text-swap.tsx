"use client";

/**
 * components/motion/text-swap.tsx — a label that slides up when its text changes,
 * e.g. "Connect" → "Looking up…" or "Confirm" → "Signing…".
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * The old text slides out above while the new one slides in from below.
 */
import { useEffect, useRef, useState } from "react";

export function TextSwap({ text }: { text: string }) {
  const [current, setCurrent] = useState(text);
  const [previous, setPrevious] = useState<string | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setCurrent((old) => {
      if (old !== text) setPrevious(old);
      return text;
    });
    const t = setTimeout(() => setPrevious(null), 220);
    return () => clearTimeout(t);
  }, [text]);

  return (
    <span className="text-swap">
      {previous && (
        <span key={`out-${previous}`} className="text-swap-out" aria-hidden="true">
          {previous}
        </span>
      )}
      <span key={current} className={previous ? "text-swap-in" : undefined}>
        {current}
      </span>
    </span>
  );
}
