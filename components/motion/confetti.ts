/**
 * components/motion/confetti.ts — a short maroon / gold / white confetti burst.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 *
 * Used once per milestone: a session verified by both sides (credits moved).
 * Plain <canvas>, no library. The canvas is created on demand and removed after
 * ~1.6s, so it costs nothing until it fires. Skipped entirely for reduced motion.
 */
import { prefersReducedMotion } from "./use-reduced-motion";

const COLORS = ["#7A122B", "#5C0A1E", "#CC9831", "#FDE68A", "#FFFFFF"];

export function confettiBurst(origin?: { x: number; y: number }) {
  if (typeof window === "undefined" || prefersReducedMotion()) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "60" });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);

  const x0 = origin?.x ?? innerWidth / 2;
  const y0 = origin?.y ?? innerHeight / 3;
  // Each piece: position, velocity, spin, size, colour.
  const pieces = Array.from({ length: 90 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const speed = 6 + Math.random() * 7;
    return {
      x: x0,
      y: y0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    };
  });

  const start = performance.now();
  const frame = (now: number) => {
    const t = now - start;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalAlpha = Math.max(0, 1 - t / 1600);
    for (const p of pieces) {
      p.vy += 0.28; // gravity
      p.vx *= 0.985; // air drag
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      // white pieces get a hairline so they show on the off-white canvas
      if (p.c === "#FFFFFF") {
        ctx.strokeStyle = "#E8E2E4";
        ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (t < 1600) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}
