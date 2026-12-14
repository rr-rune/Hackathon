/**
 * components/shared/graphics.tsx — PeerLink's own inline SVG graphics (no image files, no libraries).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 *   PeerLinkEmblem  the logo: two interlocking links inside a seal, i.e. two students connecting
 *   Guilloche       fine "security print" linework like on a real ID card (drawn with math, below)
 *   ContactlessMark the NFC tap symbol
 *   CreditSeal      the gold Learning Credits coin with the number in the middle
 *
 * All are decorative (aria-hidden) unless they carry a number; the numbers are also
 * given as real text for screen readers.
 */

/* ------------------------------------------------------------------ */
/* Guilloché: a spirograph curve (hypotrochoid).                       */
/*   x = (R - r)·cos t + d·cos((R - r)/r · t)                           */
/*   y = (R - r)·sin t − d·sin((R - r)/r · t)                           */
/* Computed once when the file loads, then reused as a plain path.     */
/* ------------------------------------------------------------------ */
function hypotrochoid(R: number, r: number, d: number, turns: number, steps: number) {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns;
    const k = (R - r) / r;
    const x = (R - r) * Math.cos(t) + d * Math.cos(k * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin(k * t);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const ROSETTE_OUTER = hypotrochoid(150, 54, 92, 9, 900);
const ROSETTE_INNER = hypotrochoid(96, 36, 58, 3, 420);

export function Guilloche({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" aria-hidden="true" className={className} fill="none">
      <path d={ROSETTE_OUTER} stroke="currentColor" strokeWidth="0.6" />
      <path d={ROSETTE_INNER} stroke="currentColor" strokeWidth="0.6" opacity="0.8" />
      <circle r="190" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 5" />
    </svg>
  );
}

/** Logo mark. Maroon seal, two gold links that interlock (peer + peer). */
export function PeerLinkEmblem({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#710E1D" />
      <rect x="4" y="4" width="32" height="32" rx="8.5" fill="none" stroke="#CC9831" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="1.5 2" />
      <defs>
        {/* Area around the lower crossing, where the left link passes OVER the right one */}
        <clipPath id="pl-over">
          <rect x="18" y="20" width="8" height="8" />
        </clipPath>
      </defs>
      {/* left link (cream), then right link (gold) on top... */}
      <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#FDE68A" strokeWidth="2.6" />
      <rect x="16.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#CC9831" strokeWidth="2.6" />
      {/* ...then redraw the left link only at the lower crossing, so the two links weave */}
      <g clipPath="url(#pl-over)">
        <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#710E1D" strokeWidth="4.4" />
        <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#FDE68A" strokeWidth="2.6" />
      </g>
    </svg>
  );
}

/** Contactless / NFC tap symbol: three widening arcs. */
export function ContactlessMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M7.5 9.5a4 4 0 0 1 0 5" />
      <path d="M11 7a8 8 0 0 1 0 10" />
      <path d="M14.5 4.5a12 12 0 0 1 0 15" />
    </svg>
  );
}

/**
 * Gold credit coin. Ring text reads "LEARNING CREDITS" around a big number,
 * like a university seal. Gold background + ink text = 6.85:1 contrast.
 */
export function CreditSeal({ credits, size = 104 }: { credits: number; size?: number }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
        <defs>
          <path id="seal-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
          <radialGradient id="seal-face" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#E3B759" />
            <stop offset="60%" stopColor="#CC9831" />
            <stop offset="100%" stopColor="#B07F22" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="58" fill="url(#seal-face)" />
        <circle cx="60" cy="60" r="55" fill="none" stroke="#111827" strokeOpacity="0.55" strokeWidth="0.8" />
        {/* milled coin edge */}
        <circle cx="60" cy="60" r="57" fill="none" stroke="#111827" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="0.8 2.2" />
        <circle cx="60" cy="60" r="34" fill="none" stroke="#111827" strokeOpacity="0.55" strokeWidth="0.8" />
        <text fill="#111827" fontSize="9.5" fontWeight="700" letterSpacing="2.4" style={{ fontFamily: "var(--font-space-grotesk)" }}>
          <textPath href="#seal-ring" startOffset="0">
            LEARNING CREDITS · PEER TO PEER ·
          </textPath>
        </text>
      </svg>
      <span className="tabular absolute inset-0 grid place-items-center font-display text-4xl font-bold leading-none text-ink" style={{ fontSize: size * 0.36 }}>
        {credits}
      </span>
    </div>
  );
}
