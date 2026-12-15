/**
 * components/motion/success-check.tsx — a circle and tick that draw themselves.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Used when something worked: a match found, a session signed, a request sent.
 * The stroke-draw keyframes live in motion.css (.check-draw).
 */
export function SuccessCheck({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`check-draw shrink-0 ${className}`}
    >
      <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="2" />
      <path d="M8.5 14.5l3.6 3.6 7.4-7.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The same drawn tick without the circle, for small "signed" marks and checklists. */
export function DrawnTick({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`check-draw ${className}`}>
      <path d="M3 8.5l3.2 3.2L13 4.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
