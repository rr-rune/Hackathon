/**
 * components/home/skill-categories.ts — maps skill names to the homepage filter pills.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * Front-end only grouping; the database stores plain skill names (Section 5).
 */
export const CATEGORIES = ["All", "Smart Matches", "WebDev", "Figma", "Editing", "Photo", "Math"] as const;
export type Category = (typeof CATEGORIES)[number];

const groups: Record<Exclude<Category, "All" | "Smart Matches">, string[]> = {
  WebDev: ["next.js", "html & css", "python", "git & github", "react", "javascript"],
  Figma: ["figma", "ui design"],
  Editing: ["video editing", "premiere", "davinci"],
  Photo: ["photography", "lightroom"],
  Math: ["calculus", "discrete math", "statistics"],
};

export function inCategory(skills: string[], cat: Exclude<Category, "All" | "Smart Matches">) {
  return skills.some((s) => groups[cat].includes(s.toLowerCase()));
}
