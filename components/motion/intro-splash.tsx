"use client";

/**
 * components/motion/intro-splash.tsx — the first-visit intro: two chain links snap together.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 *
 * How it works:
 *   1. A tiny inline script in app/layout.tsx runs before the page paints. On a first
 *      visit (nothing in localStorage), or with ?intro in the URL, it sets
 *      <html data-intro="play">. CSS only shows .intro-root when that attribute is set,
 *      so returning visitors never see a flash of maroon.
 *   2. The links slide in from both sides, lock with a spring, a soft ring "clicks",
 *      and a light sweep runs across the metal. Then the wordmark rises. (~1.9s)
 *   3. It fades away and the site is underneath. Skip: the button, Esc/Enter/Space,
 *      or a click anywhere. Reduced motion: a still logo for 0.7s.
 *   4. `next` (optional): a page to go to as the intro leaves.
 */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export const INTRO_KEY = "peerlink-intro-seen";
const PLAY_MS = 1900;
const LEAVE_MS = 420;

/** Inline script for <head>: decides before first paint whether the intro plays. */
export const introScript = `try{if(location.search.indexOf('intro')>-1||!localStorage.getItem('${INTRO_KEY}'))document.documentElement.dataset.intro='play'}catch(e){}`;

export function IntroSplash({ next }: { next?: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<"playing" | "leaving" | "done">("playing");
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {}
    if (next) router.replace(next); // start loading the next page under the fading intro
    setPhase("leaving");
    setTimeout(() => {
      delete document.documentElement.dataset.intro;
      setPhase("done");
    }, LEAVE_MS);
  }, [next, router]);

  useEffect(() => {
    // Returning visitor: CSS already keeps the overlay hidden, nothing to play.
    if (document.documentElement.dataset.intro !== "play") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(finish, reduced ? 700 : PLAY_MS);
    const onKey = (e: KeyboardEvent) => {
      if (["Escape", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish]);

  if (phase === "done") return null;

  return (
    <div
      className="intro-root fixed inset-0 z-[100] place-items-center text-white"
      data-leaving={phase === "leaving"}
      onClick={finish}
      role="dialog"
      aria-modal="true"
      aria-label="PeerLink intro"
      style={{ background: "radial-gradient(120% 90% at 50% 45%, #7A122B 0%, #5C0A1E 45%, #3A0612 100%)" }}
    >
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 40 40" className="size-36 sm:size-44" aria-hidden="true" overflow="visible">
          <defs>
            <clipPath id="intro-over">
              <rect x="18" y="20" width="8" height="8" />
            </clipPath>
            <linearGradient id="intro-shine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            {/* Only the link strokes let the light sweep through */}
            <mask id="intro-links">
              <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#fff" strokeWidth="2.6" />
              <rect x="16.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#fff" strokeWidth="2.6" />
            </mask>
          </defs>

          {/* "click" ring as the links lock */}
          <circle className="intro-lock-ring" cx="20" cy="20" r="13" fill="none" stroke="#CC9831" strokeWidth="0.6" />

          <g className="intro-link-left">
            <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#FDE68A" strokeWidth="2.6" />
          </g>
          <g className="intro-link-right">
            <rect x="16.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#CC9831" strokeWidth="2.6" />
          </g>
          {/* Once locked, redraw the left link at the lower crossing so the two links weave */}
          <g className="intro-weave" clipPath="url(#intro-over)">
            <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#6E1026" strokeWidth="4.4" />
            <rect x="8.5" y="14" width="15" height="12" rx="6" fill="none" stroke="#FDE68A" strokeWidth="2.6" />
          </g>
          <g mask="url(#intro-links)">
            <g transform="skewX(-20)">
              <rect className="intro-sweep" x="14" y="8" width="8" height="24" fill="url(#intro-shine)" />
            </g>
          </g>
        </svg>

        <p className="intro-wordmark mt-3 font-display text-4xl sm:text-5xl">
          Peer<span className="text-gold-200">Link</span>
        </p>
        <p className="intro-wordmark mt-2 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-white/75" style={{ animationDelay: "1120ms" }}>
          Tap to find out
        </p>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        className="intro-skip on-maroon absolute bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-5 min-h-11 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white/90 backdrop-blur-md hover:bg-white/20"
      >
        Skip intro
      </button>
    </div>
  );
}
