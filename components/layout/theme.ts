"use client";

/**
 * components/layout/theme.ts — light / dark mode.
 * OWNER: Front end · Dec 15 (feature/theme-type-orgs)
 *
 * The theme is the class "dark" on <html>. All colours are tokens in app/globals.css,
 * re-valued under html.dark, so nothing else needs to know about the theme.
 *   - first visit: follow the device setting (prefers-color-scheme)
 *   - after you press the toggle: your choice is saved in localStorage ("peerlink-theme")
 * themeScript runs in <head> before the page paints, so there is no white flash.
 */
import { useCallback, useSyncExternalStore } from "react";

export const THEME_KEY = "peerlink-theme";
export type Theme = "light" | "dark";

export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark")document.documentElement.classList.add("dark")}catch(e){}})();`;

// Tiny store: components re-render when the class on <html> changes.
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const read = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme);
  const toggle = useCallback(() => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    // Fade colours for this one change (not on page load).
    root.classList.add("theme-anim");
    root.classList.toggle("dark", next === "dark");
    window.setTimeout(() => root.classList.remove("theme-anim"), 350);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage blocked: the theme still changes for this visit
    }
    listeners.forEach((fn) => fn());
  }, []);
  return { theme, toggle };
}
