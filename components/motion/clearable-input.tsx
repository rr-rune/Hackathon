"use client";

/**
 * components/motion/clearable-input.tsx — a text input with a × button that
 * dissolves the text (fade + blur) instead of snapping it away.
 * OWNER: Front end · Created by Dang (UI overhaul, Dec 15)
 * All normal <input> props pass through, so labels, ids and aria-* work as usual.
 * `onClear` runs after the 220ms dissolve; focus goes back to the field.
 */
import { X } from "lucide-react";
import { forwardRef, useImperativeHandle, useRef, useState, type InputHTMLAttributes } from "react";
import { prefersReducedMotion } from "./use-reduced-motion";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  value: string;
  onClear: () => void;
  clearLabel?: string;
};

export const ClearableInput = forwardRef<HTMLInputElement, Props>(function ClearableInput(
  { value, onClear, clearLabel = "Clear", className = "", ...props },
  outerRef,
) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(outerRef, () => inner.current!);
  const [dissolving, setDissolving] = useState(false);

  const clear = () => {
    const done = () => {
      onClear();
      setDissolving(false);
      inner.current?.focus();
    };
    if (prefersReducedMotion()) return done();
    setDissolving(true);
    setTimeout(done, 220);
  };

  return (
    <span className="relative block w-full">
      <input
        ref={inner}
        value={value}
        {...props}
        className={`${className} pr-11 ${dissolving ? "dissolve" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) {
            e.preventDefault();
            clear();
          }
          props.onKeyDown?.(e);
        }}
      />
      <button
        type="button"
        onClick={clear}
        aria-label={clearLabel}
        tabIndex={value ? 0 : -1}
        data-show={!!value && !dissolving}
        className="clear-btn absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-black/5"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </span>
  );
});
