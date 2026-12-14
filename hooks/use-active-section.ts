"use client";

/**
 * hooks/use-active-section.ts — "scroll spy" for the navigation.
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 * Watches homepage sections with IntersectionObserver and reports which one is
 * in the middle of the screen, so the bottom bar / sidebar highlights the right item
 * as you scroll. `setActive` lets a click highlight an item right away.
 */
import { useEffect, useRef, useState } from "react";

export function useActiveSection<K extends string>(map: Record<string, K>, initial: K, ready: boolean) {
  const [active, setActiveState] = useState<K>(initial);
  const lockUntil = useRef(0); // after a click, ignore scroll updates briefly

  useEffect(() => {
    const els = Object.keys(map)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return;
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActiveState(map[hit.target.id]);
      },
      // A thin band across the middle of the screen decides the active section.
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // Re-run once the sections exist on the page (after data loads).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, Object.keys(map).join(",")]);

  const setActive = (k: K) => {
    lockUntil.current = Date.now() + 900;
    setActiveState(k);
  };

  return [active, setActive] as const;
}
