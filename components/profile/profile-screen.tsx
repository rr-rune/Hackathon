"use client";

/**
 * components/profile/profile-screen.tsx — My Profile (/profile).
 * OWNER: Front end · Created by Dang in Part 3 (branch frontend)
 *
 * CLAUDE.md Section 7: my info, credits balance, my teach/want skills, add skill.
 *   1. Your HAU pass (same card as the homepage) with the credit stamp
 *   2. About you: bio, interests, and what a tap shares
 *   3. Your skills + the "Add a skill" form → addSkill() in lib/api.ts
 *      (DUPLICATE_SKILL and BAD_REQUEST come back as plain sentences)
 * After adding, refresh() reloads every page so new matches appear right away.
 */
import { ClearableInput } from "@/components/motion/clearable-input";
import { FeedbackNote } from "@/components/motion/feedback-note";
import { TextSwap } from "@/components/motion/text-swap";
import { Plus, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addSkill, type SkillType } from "@/lib/api";
import { useApp } from "@/hooks/use-app";
import { CampusPassCard } from "@/components/home/campus-pass-card";
import { PhysicalId } from "@/components/profile/physical-id";
import { Button } from "@/components/shared/button";
import { SkillTag } from "@/components/shared/skill-tag";
import { formatSkill, uniqueSkills } from "@/components/shared/format";

export function ProfileScreen() {
  const router = useRouter();
  const { me: maybeMe, people, refresh } = useApp();
  const me = maybeMe!; // the shell only renders pages once "me" exists

  const [name, setName] = useState("");
  const [type, setType] = useState<SkillType>("teach");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Suggest skill names classmates already use, so matching lines up ("Figma", not "figma design").
  const known = uniqueSkills(people.flatMap((p) => [...p.teach, ...p.want]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = formatSkill(name); // saved in Title Case so tags always look the same
    if (!clean) return setMsg({ ok: false, text: "Type a skill name first, like “Excel” or “Video editing”." });
    setBusy(true);
    const res = await addSkill({ studentId: me.id, name: clean, type });
    setBusy(false);
    if (res.ok) {
      setMsg({ ok: true, text: `Added “${clean}” to ${type === "teach" ? "Can teach" : "Want to learn"}. Check Matches for new overlaps.` });
      setName("");
      refresh();
    } else {
      setMsg({ ok: false, text: res.code === "DUPLICATE_SKILL" ? `“${clean}” is already on your list.` : res.message });
    }
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start">
      <div className="grid min-w-0 grid-cols-1 gap-6">
        <CampusPassCard actions={false} me={me} onTap={() => router.push("/tap")} onCode={() => router.push("/tap?enter=code")} />

        <section aria-labelledby="about-title" className="rounded-3xl border border-line bg-card p-5">
          <h2 id="about-title" className="font-display text-[1.25rem]">
            About you
          </h2>
          <p className="mt-2 text-[15px]">{me.bio || "No bio yet."}</p>
          <p className="mt-3 font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">Interests</p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {me.interests.length === 0 ? (
              <li className="text-sm text-muted">None listed</li>
            ) : (
              me.interests.map((i) => (
                <li key={i} className="rounded-full bg-maroon-50 px-2.5 py-1 text-xs font-semibold text-maroon">
                  {formatSkill(i)}
                </li>
              ))
            )}
          </ul>
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-canvas p-3 text-sm">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teach-fg" aria-hidden="true" />
            A tap shares only your name, program, skills and interests. No grades, no student number, no contact details.
          </p>
        </section>

        <PhysicalId studentId={me.id} code={me.nfc_code} />
      </div>

      <section id="add-skill" aria-labelledby="skills-title" className="card-tactile scroll-mt-24 rounded-3xl border border-line bg-card p-5">
        <h2 id="skills-title" className="font-display text-[1.25rem]">
          Your skills
        </h2>
        <p className="text-sm text-muted">Teaching earns credits. Learning spends them.</p>

        {(["teach", "want"] as const).map((t) => {
          const items = t === "teach" ? me.teach : me.want;
          return (
            <div key={t} className="mt-4">
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.12em] text-muted">{t === "teach" ? "Can teach" : "Want to learn"}</p>
              {items.length === 0 ? (
                <p className="mt-1 text-sm text-muted">{t === "teach" ? "Nothing yet. Add one below so classmates can find you." : "Nothing yet. What would you like to learn?"}</p>
              ) : (
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {items.map((s) => (
                    <li key={s}>
                      <SkillTag name={s} type={t} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}

        {/* Add a skill */}
        <form onSubmit={submit} className="yellow-pad mt-6 rounded-xl py-4 pl-9 pr-4 ring-1 ring-gold/40" noValidate>
          <h3 className="font-display text-[1.1rem] leading-6">Add a skill</h3>
          <label htmlFor="skill-name" className="mt-3 block text-sm font-semibold leading-6">
            Skill name
          </label>
          <ClearableInput
            id="skill-name"
            onClear={() => setName("")}
            clearLabel="Clear skill name"
            aria-invalid={msg?.ok === false || undefined}
            list="known-skills"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Excel, Canva, Calculus"
            autoComplete="off"
            maxLength={40}
            className="mt-1 min-h-12 w-full rounded-xl border border-field bg-card px-3 text-base"
          />
          <datalist id="known-skills">
            {known.map((k) => (
              <option key={k} value={k} />
            ))}
          </datalist>

          <fieldset className="mt-3">
            <legend className="text-sm font-semibold leading-6">I…</legend>
            <div className="mt-1 grid grid-cols-2 gap-2">
              {(["teach", "want"] as const).map((t) => (
                <label
                  key={t}
                  className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 text-sm font-semibold ${
                    type === t ? "border-maroon ring-1 ring-maroon" : "border-field"
                  }`}
                >
                  <input type="radio" name="skill-type" value={t} checked={type === t} onChange={() => setType(t)} className="size-4 accent-maroon" />
                  {t === "teach" ? "can teach it" : "want to learn it"}
                </label>
              ))}
            </div>
          </fieldset>

          <Button type="submit" className="mt-4 w-full" disabled={busy}>
            <Plus className="size-5" aria-hidden="true" /> <TextSwap text={busy ? "Adding…" : "Add skill"} />
          </Button>
          <p role="status" aria-live="polite" className="empty:hidden">
            {msg && (
              <FeedbackNote ok={msg.ok} text={msg.text} className="mt-3" />
            )}
          </p>
        </form>
      </section>
    </div>
  );
}
