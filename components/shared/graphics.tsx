/**
 * components/shared/graphics.tsx — PeerLink's own inline SVG graphics (no image files, no libraries).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 *   PeerLinkEmblem  the logo: two interlocking links inside a seal, i.e. two students connecting
 *   Guilloche       fine "security print" linework like on a real ID card (drawn with math, below)
 *   ContactlessMark the NFC tap symbol
 *   CreditStamp     the Learning Credits count, drawn as a gold registrar rubber stamp
 *   IdBarcode       the barcode strip found on real school IDs, generated from the tap code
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
 * Learning Credits as a registrar's rubber stamp in gold ink, pressed slightly crooked.
 * An SVG turbulence filter roughens the edges so it reads as ink, not a vector badge.
 * Pale gold (#FDE68A) on the maroon pass = 6.9:1 contrast. The number is real text.
 */
export function CreditStamp({ credits, size = 108 }: { credits: number; size?: number }) {
  return (
    <div className="relative shrink-0 -rotate-[9deg]" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="absolute inset-0">
        <defs>
          <filter id="ink-rough" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
          </filter>
          <path id="stamp-top" d="M18,60 a42,42 0 0,1 84,0" />
          <path id="stamp-bottom" d="M14,60 a46,46 0 0,0 92,0" />
        </defs>
        <g filter="url(#ink-rough)" fill="none" stroke="#FDE68A" opacity="0.95">
          <circle cx="60" cy="60" r="56" strokeWidth="3" />
          <circle cx="60" cy="60" r="50" strokeWidth="1" />
          <circle cx="60" cy="60" r="30" strokeWidth="1.4" />
          <text fill="#FDE68A" stroke="none" fontSize="10.5" letterSpacing="1.6" style={{ fontFamily: "var(--font-courier)", fontWeight: 700 }}>
            <textPath href="#stamp-top" startOffset="50%" textAnchor="middle">LEARNING CREDITS</textPath>
          </text>
          <text fill="#FDE68A" stroke="none" fontSize="9" letterSpacing="2.2" style={{ fontFamily: "var(--font-courier)", fontWeight: 700 }}>
            <textPath href="#stamp-bottom" startOffset="50%" textAnchor="middle">★ HAU ★ PEER ★</textPath>
          </text>
        </g>
      </svg>
      <span className="tabular absolute inset-0 grid place-items-center font-display leading-none text-gold-200" style={{ fontSize: size * 0.34 }}>
        {credits}
      </span>
    </div>
  );
}

/**
 * Barcode strip like the one printed on HAU IDs. Purely decorative: bar widths are
 * worked out from the characters of the tap code, so each student's strip differs.
 */
export function IdBarcode({ code, className = "" }: { code: string; className?: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const ch of code) {
    const n = ch.charCodeAt(0);
    for (let bit = 0; bit < 4; bit++) {
      const w = ((n >> bit) & 1) + 1; // 1 or 2 units wide
      bars.push({ x, w });
      x += w + 1 + ((n >> (bit + 2)) & 1); // gap of 1 or 2
    }
  }
  return (
    <svg viewBox={`0 0 ${x} 20`} preserveAspectRatio="none" aria-hidden="true" className={className}>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="20" fill="currentColor" />
      ))}
    </svg>
  );
}
