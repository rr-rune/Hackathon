"use client";

/**
 * components/home/calendar-panel.tsx — compact month calendar at the top of the right rail.
 * OWNER: Front end · Dec 15 (dashboard layout)
 *
 * Shows this month, Monday first. Today has a maroon ring; days with one of your
 * sessions get a soft maroon fill (the session's scheduled time, or the day it was
 * requested if it has none yet). Picking a day filters the Sessions panel below it;
 * picking it again clears the filter.
 */
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Session } from "@/lib/api";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** "2026-12-15" in the device's own time zone (so Manila evenings stay on the right day). */
export function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The day a session belongs to on the calendar. */
export function sessionDay(s: Session) {
  return dayKey(new Date(s.scheduled_at ?? s.created_at));
}

export function CalendarPanel({
  sessions,
  selected,
  onSelect,
}: {
  sessions: Session[];
  selected: string | null;
  onSelect: (day: string | null) => void;
}) {
  const today = new Date();
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));

  const busy = new Set(sessions.filter((s) => s.status !== "cancelled").map(sessionDay));
  const label = month.toLocaleDateString("en-PH", { month: "long", year: "numeric" });

  // Blank cells before the 1st (Monday = 0), then every day of the month.
  const lead = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <section aria-labelledby="calendar-title" className="bento rounded-3xl border border-line bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="calendar-title" className="text-lg font-bold">
          {label}
        </h2>
        <div className="flex gap-1">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="grid size-10 place-items-center rounded-full text-muted hover:bg-canvas hover:text-ink">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => shift(1)} aria-label="Next month" className="grid size-10 place-items-center rounded-full text-muted hover:bg-canvas hover:text-ink">
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-1 text-xs font-semibold text-muted" aria-hidden="true">
            {d}
          </span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`blank-${i}`} />;
          const key = dayKey(d);
          const isToday = key === dayKey(today);
          const has = busy.has(key);
          const on = selected === key;
          return (
            <span key={key} className="flex justify-center">
              <button
                type="button"
                onClick={() => onSelect(on ? null : key)}
                aria-pressed={on}
                aria-label={`${d.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" })}${
                  isToday ? ", today" : ""
                }${has ? ", has a session" : ""}`}
                className={`tabular grid size-9 place-items-center rounded-full text-sm transition-colors ${
                  on
                    ? "bg-maroon font-bold text-white"
                    : has
                      ? "bg-maroon-50 font-bold text-maroon hover:bg-maroon/15"
                      : "text-ink hover:bg-canvas"
                } ${isToday && !on ? "ring-2 ring-maroon ring-inset" : ""}`}
              >
                {d.getDate()}
              </button>
            </span>
          );
        })}
      </div>

      <p className="mt-3 flex items-center gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-maroon-50 ring-1 ring-maroon/30" aria-hidden="true" /> Session
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full ring-2 ring-maroon ring-inset" aria-hidden="true" /> Today
        </span>
      </p>
    </section>
  );
}
