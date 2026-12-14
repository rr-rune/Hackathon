/**
 * components/home/section-heading.tsx — consistent title + one-line explainer for each homepage section.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 */
import type { ReactNode } from "react";

export function SectionHeading({ id, title, sub, action }: { id: string; title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 id={id} className="font-display text-xl font-semibold tracking-tight">
          {title}
        </h2>
        {sub && <p className="text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
