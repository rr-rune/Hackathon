/**
 * components/shared/graphics.tsx — PeerLink's own inline SVG graphics (no image files, no libraries).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 *
 *   PeerLinkEmblem  the logo: two interlocking links inside a seal, i.e. two students connecting
 *   Guilloche       fine "security print" linework like on a real ID card (drawn with math, below)
 *   ContactlessMark the NFC tap symbol
 *   CreditStamp     the Learning Credits count, drawn as a gold registrar rubber stamp
 *   IdBarcode       the barcode strip found on real school IDs, generated from the tap code
 *   ConfirmStamp    registrar stamp on a session slip: "WAITING FOR ANA" → "VERIFIED & COMPLETED"
 *   OrgCrest        a small shield crest for each student org (monogram + colour)
 *   SpotArt         line drawings for empty states (yellow pad, session slip, ID + magnifier...)
 *
 * All are decorative (aria-hidden) unless they carry a number; the numbers are also
 * given as real text for screen readers.
 */

import { useId } from "react";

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
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#7A122B" />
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
        <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#7A122B" strokeWidth="4.4" />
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

/** A DOM-safe unique id for SVG filters/paths (several stamps can be on one page). */
function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

/**
 * Rubber-stamp ink: edges roughened (displacement) + a few specks where the ink
 * didn't take (a noise mask). Put it inside <defs> and use filter="url(#id)".
 */
function InkFilter({ id, seed = 7 }: { id: string; seed?: number }) {
  return (
    <filter id={id} x="-6%" y="-6%" width="112%" height="112%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" result="rough" />
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed={seed + 4} result="speck" />
      {/* noise alpha (≈0.3–0.7) → mostly solid ink with small gaps */}
      <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.3" result="mask" />
      <feComposite in="rough" in2="mask" operator="in" />
    </filter>
  );
}

/**
 * Learning Credits as a registrar's rubber stamp in gold ink, pressed slightly crooked.
 * An SVG turbulence filter roughens the edges so it reads as ink, not a vector badge.
 * Pale gold (#FDE68A) on the maroon pass = 6.9:1 contrast. The number is real text.
 */
export function CreditStamp({ credits, size = 108 }: { credits: number; size?: number }) {
  const ink = useSvgId("ink");
  const top = useSvgId("stamp-top");
  const bottom = useSvgId("stamp-bottom");
  return (
    <div className="relative shrink-0 -rotate-[9deg]" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="absolute inset-0">
        <defs>
          <InkFilter id={ink} />
          <path id={top} d="M18,60 a42,42 0 0,1 84,0" />
          <path id={bottom} d="M14,60 a46,46 0 0,0 92,0" />
        </defs>
        <g filter={`url(#${ink})`} fill="none" stroke="#FDE68A" opacity="0.95">
          <circle cx="60" cy="60" r="56" strokeWidth="3" />
          <circle cx="60" cy="60" r="50" strokeWidth="1" />
          <circle cx="60" cy="60" r="30" strokeWidth="1.4" />
          <text fill="#FDE68A" stroke="none" fontSize="10.5" letterSpacing="1.6" style={{ fontFamily: "var(--font-courier)", fontWeight: 700 }}>
            <textPath href={`#${top}`} startOffset="50%" textAnchor="middle">LEARNING CREDITS</textPath>
          </text>
          <text fill="#FDE68A" stroke="none" fontSize="9" letterSpacing="2.2" style={{ fontFamily: "var(--font-courier)", fontWeight: 700 }}>
            <textPath href={`#${bottom}`} startOffset="50%" textAnchor="middle">★ HAU ★ PEER ★</textPath>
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

/* ------------------------------------------------------------------ */
/* Session slip stamp (two-sided confirmation, CLAUDE.md Section 3.2)  */
/* ------------------------------------------------------------------ */

/**
 * The stamp a registrar would press on a session slip.
 *   waiting   → dashed, ink-grey "WAITING FOR ANA" (one or both sides still to confirm)
 *   verified  → solid maroon "VERIFIED & COMPLETED" with a check (credits moved)
 *   cancelled → struck-through "CANCELLED" (records are never deleted)
 * Decorative: the same words are always written as real text next to it.
 */
export function ConfirmStamp({
  state,
  waitingFor = "",
  className = "",
}: {
  state: "waiting" | "verified" | "cancelled";
  waitingFor?: string;
  className?: string;
}) {
  const ink = useSvgId("slip-ink");
  const color = state === "verified" ? "#7A122B" : "#57534E";
  const line1 = state === "verified" ? "VERIFIED &" : state === "cancelled" ? "SESSION" : "WAITING FOR";
  const line2 = state === "verified" ? "COMPLETED" : state === "cancelled" ? "CANCELLED" : waitingFor.toUpperCase();
  // Long names get squeezed to fit the stamp instead of overflowing it.
  const fit = line2.length > 9 ? { textLength: 150, lengthAdjust: "spacingAndGlyphs" as const } : {};
  return (
    <svg viewBox="0 0 200 76" aria-hidden="true" className={className}>
      <defs>
        <InkFilter id={ink} seed={state === "verified" ? 11 : 5} />
      </defs>
      <g filter={`url(#${ink})`} fill="none" stroke={color}>
        <rect x="3" y="3" width="194" height="70" rx="6" strokeWidth="3" strokeDasharray={state === "waiting" ? "9 5" : undefined} />
        <rect x="9" y="9" width="182" height="58" rx="3" strokeWidth="1" />
        {state === "verified" && <path d="M22 38l8 8 15-17" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
        {state === "cancelled" && <path d="M14 62L186 14" strokeWidth="2.5" />}
        <g fill={color} stroke="none" style={{ fontFamily: "var(--font-courier)", fontWeight: 700 }}>
          <text x={state === "verified" ? 116 : 100} y="33" fontSize="16" letterSpacing="1.5" textAnchor="middle">
            {line1}
          </text>
          <text x={state === "verified" ? 116 : 100} y="56" fontSize="22" letterSpacing="2" textAnchor="middle" {...fit}>
            {line2}
          </text>
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Org crests                                                          */
/* ------------------------------------------------------------------ */

const CREST_TONES = [
  { field: "#7A122B", ink: "#FDE68A" }, // maroon / pale gold  (6.9:1)
  { field: "#7A5410", ink: "#FDF6E7" }, // gold-800 / cream    (6.6:1)
  { field: "#065F46", ink: "#ECFDF5" }, // green / mint        (7.3:1)
  { field: "#1E3A8A", ink: "#EFF6FF" }, // navy / ice          (9.6:1)
];

/** "CSC-SOC" → "CS", "Code Geeks" → "CG", "LOOP" → "LOOP" */
export function monogram(name: string) {
  const words = name.split(/[\s-]+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 4).toUpperCase();
  return words.slice(0, 3).map((w) => w[0]).join("").toUpperCase();
}

/** A heraldic shield for a student org: coloured field, gold border, chevron band and monogram. */
export function OrgCrest({ name, index = 0, size = 44 }: { name: string; index?: number; size?: number }) {
  const tone = CREST_TONES[index % CREST_TONES.length];
  const mono = monogram(name);
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true" className="shrink-0">
      <path d="M20 1.5 L37.5 7 V21.5 C37.5 31.5 30 38.5 20 42.5 C10 38.5 2.5 31.5 2.5 21.5 V7 Z" fill={tone.field} />
      <path d="M20 4.5 L34.5 9 V21.5 C34.5 29.8 28.4 35.8 20 39.3 C11.6 35.8 5.5 29.8 5.5 21.5 V9 Z" fill="none" stroke="#CC9831" strokeWidth="1" />
      <path d="M6 30 L20 23.5 L34 30" fill="none" stroke={tone.ink} strokeOpacity="0.35" strokeWidth="2.2" />
      <text
        x="20"
        y="20"
        textAnchor="middle"
        fill={tone.ink}
        fontSize={mono.length > 2 ? 8.5 : 12}
        style={{ fontFamily: "var(--font-graduate)" }}
      >
        {mono}
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Empty-state spot illustrations (line drawings, maroon ink on cream) */
/* ------------------------------------------------------------------ */

export type SpotKind = "pad" | "slip" | "search" | "crest" | "tap";

/** Small drawing for an empty state. Always paired with a plain-English sentence. */
export function SpotArt({ kind, className = "" }: { kind: SpotKind; className?: string }) {
  const stroke = { fill: "none", stroke: "#7A122B", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true" className={className}>
      {kind === "pad" && (
        <g>
          {/* yellow pad + pencil */}
          <rect x="30" y="8" width="56" height="66" rx="3" {...stroke} fill="#FDF6E7" />
          <path d="M40 8v66" stroke="#7A122B" strokeOpacity="0.5" />
          {[22, 32, 42, 52, 62].map((y) => (
            <path key={y} d={`M33 ${y}h50`} stroke="#CC9831" strokeOpacity="0.6" />
          ))}
          <path d="M46 31c4-3 8 3 12 0s8 3 12 0" {...stroke} strokeWidth="1.3" />
          <path d="M84 60l18-30 5 3-18 30-6 3z" {...stroke} fill="#FDE68A" />
        </g>
      )}
      {kind === "slip" && (
        <g>
          {/* session slip with two empty signature lines + paper clip */}
          <rect x="22" y="12" width="76" height="58" rx="3" {...stroke} fill="#fff" />
          <path d="M30 24h40" {...stroke} strokeWidth="2.4" />
          <path d="M30 32h26" stroke="#CC9831" strokeWidth="1.4" />
          <path d="M30 56h24M66 56h24" {...stroke} strokeDasharray="2 3" />
          <path d="M84 6v20a5 5 0 0 1-10 0V10a3 3 0 0 1 6 0v14" {...stroke} />
        </g>
      )}
      {kind === "search" && (
        <g>
          {/* ID card + magnifier */}
          <rect x="16" y="16" width="64" height="44" rx="6" {...stroke} fill="#FCECEF" />
          <rect x="43" y="20" width="10" height="3" rx="1.5" fill="#7A122B" />
          <rect x="22" y="30" width="14" height="18" rx="2" {...stroke} />
          <path d="M42 34h28M42 41h20" stroke="#CC9831" strokeWidth="1.6" />
          <circle cx="84" cy="50" r="13" {...stroke} fill="#FDF6E7" strokeWidth="2.2" />
          <path d="M93.5 59.5l10 10" {...stroke} strokeWidth="3.4" />
        </g>
      )}
      {kind === "crest" && (
        <g>
          <path d="M60 8 L84 16 V36 C84 50 74 60 60 66 C46 60 36 50 36 36 V16 Z" {...stroke} fill="#FDF6E7" />
          <path d="M60 26v22M49 37h22" {...stroke} strokeWidth="2" />
          <path d="M24 66h72" stroke="#CC9831" strokeWidth="1.4" strokeDasharray="3 4" />
        </g>
      )}
      {kind === "tap" && (
        <g>
          <rect x="18" y="20" width="48" height="34" rx="5" {...stroke} fill="#FCECEF" transform="rotate(-8 42 37)" />
          <rect x="56" y="24" width="48" height="34" rx="5" {...stroke} fill="#FDF6E7" transform="rotate(8 80 41)" />
          <path d="M57 12a8 8 0 0 1 0 10M61 8a14 14 0 0 1 0 18" {...stroke} />
        </g>
      )}
    </svg>
  );
}
