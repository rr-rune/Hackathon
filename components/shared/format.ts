/**
 * components/shared/format.ts — keeps skill and tag names in one consistent format.
 * OWNER: Front end
 *
 * The database stores whatever students typed ("video editing", "web design", "UI/UX").
 * formatSkill() shows them in Title Case everywhere, without breaking names that are
 * already capitalised on purpose (GitHub, JavaScript, DaVinci) or acronyms (UI, SQL, CSS).
 *
 *   formatSkill("video editing")  → "Video Editing"
 *   formatSkill("ui design")      → "UI Design"
 *   formatSkill("html & css")     → "HTML & CSS"
 *   formatSkill("next.js")        → "Next.js"
 *   formatSkill("GitHub")         → "GitHub"
 */

// Lowercase words that should always be written in capitals
const ACRONYMS: Record<string, string> = {
  ui: "UI",
  ux: "UX",
  "ui/ux": "UI/UX",
  html: "HTML",
  css: "CSS",
  sql: "SQL",
  api: "API",
  apis: "APIs",
  ai: "AI",
  ml: "ML",
  "3d": "3D",
  "2d": "2D",
  php: "PHP",
  seo: "SEO",
  ios: "iOS",
  nfc: "NFC",
  it: "IT",
  cs: "CS",
  ppt: "PPT",
  pdf: "PDF",
  "c++": "C++",
  "c#": "C#",
};

// Small joining words stay lowercase unless they start the name
const SMALL = new Set(["and", "or", "of", "for", "in", "on", "to", "the", "a", "an", "with"]);

function formatWord(word: string, isFirst: boolean): string {
  if (!word) return word;
  const lower = word.toLowerCase();
  if (ACRONYMS[lower]) return ACRONYMS[lower];
  if (!isFirst && SMALL.has(lower)) return lower;
  // Already has a capital inside (GitHub, JavaScript): keep it, just make sure it starts with a capital
  if (word !== lower) return word.charAt(0).toUpperCase() + word.slice(1);
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export function formatSkill(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((w, i) => formatWord(w, i === 0))
    .join(" ");
}

/** Same skill written differently ("Web design" vs "web Design") counts as one. */
export const sameSkill = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Removes duplicates that only differ in capitals, then sorts A–Z (already formatted). */
export function uniqueSkills(list: string[]): string[] {
  const seen = new Map<string, string>();
  for (const s of list) {
    const key = s.trim().toLowerCase();
    if (key && !seen.has(key)) seen.set(key, formatSkill(s));
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}
