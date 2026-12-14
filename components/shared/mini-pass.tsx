/**
 * components/shared/mini-pass.tsx — a small HAU pass card (name, program, tap code).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Used in the homepage handshake preview and on the Tap / Connect result.
 * `side` adds the tilt + slide classes used by the handshake animation (globals.css).
 */
import { Guilloche } from "./graphics";

const firstName = (name: string) => name.split(" ")[0];

export function MiniPass({ name, program, code, side }: { name: string; program: string; code: string; side?: "left" | "right" }) {
  return (
    <div className={`${side ? `hs-${side}` : ""} bg-hau-pass relative w-[46%] overflow-hidden rounded-2xl p-3 text-white shadow-lg`}>
      <Guilloche className="pointer-events-none absolute -right-10 -top-10 size-32 text-gold-200 opacity-20" />
      <div aria-hidden="true" className="lanyard-slot absolute left-1/2 top-1.5 h-1.5 w-8 -translate-x-1/2 rounded-full" />
      <p className="relative mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-200">HAU Pass</p>
      <p className="relative mt-3 truncate font-display text-lg leading-tight">{firstName(name)}</p>
      <p className="relative truncate text-[11px] text-white/85">{program.replace("BS ", "")}</p>
      <p className="relative mt-2 font-mono text-[11px] font-bold tracking-wider text-gold-200">{code}</p>
    </div>
  );
}

