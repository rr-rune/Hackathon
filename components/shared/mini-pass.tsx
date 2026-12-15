/**
 * components/shared/mini-pass.tsx — a small PeerLink ID (name, program, tap code).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * Used in the homepage tap preview and on the Tap / Connect result. Static, no animation.
 */
const firstName = (name: string) => name.split(" ")[0];

export function MiniPass({ name, program, code }: { name: string; program: string; code: string }) {
  return (
    <div className="bg-hau-pass w-[44%] overflow-hidden rounded-2xl p-3 text-white shadow-md">
      <p className="truncate font-display text-lg leading-tight">{firstName(name)}</p>
      <p className="truncate text-[11px] text-white/85">{program.replace("BS ", "")}</p>
      <p className="mt-2 font-mono text-[11px] font-bold tracking-wider text-gold-200">{code}</p>
    </div>
  );
}
