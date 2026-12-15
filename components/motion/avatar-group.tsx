/**
 * components/motion/avatar-group.tsx — overlapping initials that spread apart on hover/focus.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * Shows up to `max` people, then a "+N" chip. The visible label lists who is in the group.
 */
import { Avatar } from "@/components/shared/avatar";

export function AvatarGroup({ names, max = 5, label }: { names: string[]; max?: number; label: string }) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  return (
    <div className="avatar-group flex items-center" role="img" aria-label={label} tabIndex={0}>
      {shown.map((n, i) => (
        <span key={n + i} title={n} className="rounded-full ring-2 ring-card">
          <Avatar name={n} size="sm" />
        </span>
      ))}
      {extra > 0 && (
        <span className="grid size-9 place-items-center rounded-full bg-canvas text-xs font-bold text-muted ring-2 ring-card">+{extra}</span>
      )}
    </div>
  );
}
