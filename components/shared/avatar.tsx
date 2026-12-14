/**
 * components/shared/avatar.tsx — initials avatar (no photos, so no personal images are stored).
 * OWNER: Front end · Created by Dang in Step 1 (branch frontend)
 * The colour is picked from the name so each person looks consistent everywhere.
 */
const tones = [
  "bg-maroon-50 text-maroon",
  "bg-gold-50 text-gold-800",
  "bg-teach-bg text-teach-fg",
  "bg-want-bg text-want-fg",
];

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Avatar({
  name,
  size = "md",
  ring = false,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  ring?: boolean; // gold "active now" ring, like a story ring
}) {
  const tone = tones[name.length % tones.length];
  const dims = { sm: "size-9 text-xs", md: "size-12 text-sm", lg: "size-16 text-lg" }[size];
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-full font-display font-bold ${dims} ${tone} ${
        ring ? "ring-2 ring-gold ring-offset-2 ring-offset-card" : ""
      }`}
    >
      {initials(name)}
    </span>
  );
}
