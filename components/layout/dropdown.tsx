"use client";

/**
 * components/layout/dropdown.tsx — a button that opens a small panel under it.
 * Used by the top bar's credits pill, "needs you" bell and profile menu.
 * OWNER: Front end · Dec 15 (redesign/ui-overhaul)
 *
 * Closes on a click outside, on Escape (focus goes back to the button), and when the
 * page changes. The panel scales in from its top-right corner (.pop-in in motion.css).
 *
 *   <Dropdown label="Account menu" buttonClassName="…" button={<Avatar … />}>
 *     {(close) => <Link href="/profile" onClick={close}>My Profile</Link>}
 *   </Dropdown>
 */
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function Dropdown({
  label,
  button,
  buttonClassName = "",
  panelClassName = "",
  wrapperClassName = "",
  children,
}: {
  label: string; // what the button does, for screen readers
  button: ReactNode | ((open: boolean) => ReactNode);
  buttonClassName?: string;
  panelClassName?: string;
  wrapperClassName?: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const pathname = usePathname();

  // A new page closes the menu.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={root} className={`relative ${wrapperClassName}`}>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={buttonClassName}
      >
        {typeof button === "function" ? button(open) : button}
      </button>
      {open && (
        <div
          id={id}
          className={`pop-in absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-card p-2 shadow-lift ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
