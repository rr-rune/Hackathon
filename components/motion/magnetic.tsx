"use client";

/**
 * components/motion/magnetic.tsx — the primary CTA leans a few pixels toward the cursor.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Mouse/trackpad only (touch has no hover), max 4px, off for reduced motion.
 * The CSS class .magnetic springs it back when the pointer leaves.
 */
import { useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "./use-reduced-motion";

export function Magnetic({ children, strength = 4, className = "" }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`magnetic ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || prefersReducedMotion() || !ref.current) return;
        const box = ref.current.getBoundingClientRect();
        // -1 … 1 from the centre of the button
        const dx = (e.clientX - box.left) / box.width - 0.5;
        const dy = (e.clientY - box.top) / box.height - 0.5;
        ref.current.style.transform = `translate(${dx * strength * 2}px, ${dy * strength * 2}px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}
