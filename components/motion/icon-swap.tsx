/**
 * components/motion/icon-swap.tsx — crossfade between two icons (show/hide, open/close, copy/copied).
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Both icons stay in the DOM, stacked in one grid cell; CSS fades/scales between them.
 * The button that holds this must carry the accessible label, the icons are decorative.
 */
import type { ReactNode } from "react";

export function IconSwap({ on, onIcon, offIcon }: { on: boolean; onIcon: ReactNode; offIcon: ReactNode }) {
  return (
    <span className="icon-swap" aria-hidden="true">
      <span data-on={!on}>{offIcon}</span>
      <span data-on={on}>{onIcon}</span>
    </span>
  );
}
