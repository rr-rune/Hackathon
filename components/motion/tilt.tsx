"use client";

/**
 * components/motion/tilt.tsx — a featured card turns very slightly toward the cursor.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Max 3 degrees, mouse only, off for reduced motion, springs flat on leave.
 * Used once: the PeerLink ID pass, so it feels like a card you're holding.
 */
import { useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "./use-reduced-motion";

export function Tilt({ children, max = 3, className = "" }: { children: ReactNode; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div style={{ perspective: "1200px" }} className={className}>
      <div
        ref={ref}
        className="tilt"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse" || prefersReducedMotion() || !ref.current) return;
          const box = ref.current.getBoundingClientRect();
          const x = (e.clientX - box.left) / box.width - 0.5;
          const y = (e.clientY - box.top) / box.height - 0.5;
          ref.current.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
        }}
        onPointerLeave={() => {
          if (ref.current) ref.current.style.transform = "";
        }}
      >
        {children}
      </div>
    </div>
  );
}
