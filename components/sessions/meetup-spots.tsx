"use client";

/**
 * components/sessions/meetup-spots.tsx — suggested campus meetup spots + "Propose Time & Spot".
 * OWNER: Front end · Created by Dang in Step 1, moved here in Part 3 (branch frontend)
 *
 * Scheduling is a "Could" feature (CLAUDE.md Section 2). The Section 6 API has no
 * endpoint to save a time/place yet, so this is an honest preview: it says so.
 */
import { CalendarClock, Clock, MapPin } from "lucide-react";
import { useState } from "react";
import { previewData } from "@/lib/api";
import { Button } from "@/components/shared/button";
import { Modal } from "@/components/shared/modal";

export function MeetupSpots() {
  const slots = previewData.suggestedSlots;
  const [open, setOpen] = useState(false);
  const [slotId, setSlotId] = useState(slots[0]?.id ?? "");
  const [proposed, setProposed] = useState<string | null>(null);

  return (
    <section aria-labelledby="spots-title" className="rounded-3xl border border-line bg-card p-4 sm:p-5">
      <h2 id="spots-title" className="font-display text-[1.2rem]">
        Where to meet
      </h2>
      <p className="text-sm text-muted">Quiet, public spots on campus between classes.</p>
      <ul className="mt-3 grid grid-cols-1 gap-2">
        {slots.map((slot) => (
          <li key={slot.id} className="flex items-center gap-3 rounded-2xl bg-canvas px-3 py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-maroon shadow-[0_1px_0_#e5e2dc]" aria-hidden="true">
              <MapPin className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{slot.place}</span>
              <span className="flex items-center gap-1 text-sm text-muted">
                <Clock className="size-3.5" aria-hidden="true" /> {slot.when}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        className="mt-3 w-full"
        onClick={() => {
          setProposed(null);
          setOpen(true);
        }}
      >
        <CalendarClock className="size-5" aria-hidden="true" /> Propose Time &amp; Spot
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title="Propose a time and spot" description="Preview only: saving a time and place needs a new API route.">
        <fieldset>
          <legend className="text-sm font-semibold">Pick a slot</legend>
          <div className="mt-2 grid gap-2">
            {slots.map((slot) => (
              <label
                key={slot.id}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${slotId === slot.id ? "border-maroon bg-maroon-50" : "border-line"}`}
              >
                <input type="radio" name="slot" value={slot.id} checked={slotId === slot.id} onChange={() => setSlotId(slot.id)} className="size-4 accent-maroon" />
                <span>
                  <span className="font-semibold">{slot.place}</span> · {slot.when}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {proposed ? (
          <p role="status" className="mt-4 rounded-xl bg-teach-bg p-3 text-sm text-teach-fg">
            {proposed}
          </p>
        ) : (
          <Button
            className="mt-4 w-full"
            onClick={() => {
              // TODO(frontend+backend): save scheduled_at/location on the session (no Section 6 endpoint yet).
              const s = slots.find((x) => x.id === slotId);
              setProposed(`Preview: you'd propose ${s?.place}, ${s?.when}. Saving times needs a back-end route.`);
            }}
          >
            Send proposal
          </Button>
        )}
      </Modal>
    </section>
  );
}
