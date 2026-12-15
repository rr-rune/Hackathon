"use client";

/**
 * components/orgs/org-logo.tsx — an organization's real logo.
 * OWNER: Front end
 *
 * Shows the image at `logo_url` (put the files in public/orgs/, e.g. public/orgs/loop.png).
 * If there's no logo yet, or the file is missing, it falls back to the drawn crest
 * so the card never shows a broken image.
 */
import { useState } from "react";
import type { Org } from "@/lib/api";
import { OrgCrest } from "@/components/shared/graphics";
import { ORG_LOGOS, orgKey } from "@/lib/org-credits";

export function OrgLogo({ org, index = 0, size = 48 }: { org: Org; index?: number; size?: number }) {
  const [failed, setFailed] = useState(false);
  // Our own file for LOOP / CSC-SOC / Code Geeks, else the database logo_url.
  const src = ORG_LOGOS[orgKey(org) ?? ""] || org.logo_url;

  if (!src || failed) {
    return <OrgCrest name={org.short_name || org.name} index={index} size={size} />;
  }

  return (
    // Plain <img>: logos are small local files, no image optimisation needed
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="shrink-0 rounded-xl bg-white object-contain ring-1 ring-line"
      style={{ width: size, height: size }}
    />
  );
}
