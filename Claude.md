# CLAUDE.md — Hackathon Engineering, Design & Teaching Brief

You are our pair-programming architect and mentor for a hackathon project. Every decision you make must prioritize real human usability, clean engineering discipline, and teaching us how every single line of code works.

---

## 1. Mandatory Collaboration & Teaching Rules
- **Plan -> Approve -> Execute:** NEVER write or modify code files until you present a clear plan and we explicitly approve it.
- **One Task Per Session:** Keep changes small, focused, and reviewable. Build the single core feature first—do not add extra features until the main workflow works end-to-end.
- **No Black-Box Code (Mandatory Walkthroughs):** Every time you create or update a file, you MUST immediately explain:
  1. **Purpose:** What this file does and why it lives in this folder.
  2. **Data Flow:** What inputs it receives, how it transforms them, and what it outputs.
  3. **Code Breakdown:** How the key functions, state, queries, or markup work in plain language so any team member can explain this commit to judges or employers.
  4. **Failure & Edge Cases:** What happens when inputs are empty, offline, or invalid.
- **Git Discipline:** Never instruct or execute pushes directly to `main`. Work on small feature branches, keep diffs small to prevent merge conflicts, and write/run verification checks before merging.

---

## 2. Product & Anti-Wrapper Standards
- **One-Sentence User Rule:** Every feature must serve our defined target user ("If your grandma can't use it, it's bad UI" / "Nobody who uses this project should feel stupid").
- **Not Just an AI Wrapper:** Never build a thin prompt + chat box wrapper around an LLM. Base the core value on deterministic rules, structured workflows, domain-specific Philippine context, offline/local browser capabilities, or real data. Any AI feature must support a concrete workflow—not be the whole product.
- **Start Small, Finish Strong:** Build the smallest working version of the core user journey first, then polish usability.

---

## 3. UI/UX & Thumb-Zone Design Rules (GOV.UK + Mobile-First)
- **Plain Language First:** Use simple, everyday words for buttons, headings, and instructions. Avoid technical jargon.
- **Answer the First Question Fast:** Good UI is not decoration. Follow GOV.UK clarity—make the primary action or search box immediately obvious.
- **Color & Visual Hierarchy ("Pick a Lane, No Guessing"):**
  - Use a clean, high-contrast neutral palette.
  - Use **ONE loud accent color** exclusively for the single primary filled action button per screen so the user never has to guess what to tap.
- **Mobile Thumb-Zone Layout:**
  - Place **one filled primary button** (labeled clearly with what it does) in easy thumb reach.
  - Limit bottom navigation to **three clearly labeled tabs** in the thumb zone.
  - Include a **persistent top navigation bar or search bar** across the app, and ensure browser back/history navigation works predictably.
- **Empty States & Triage Patterns:**
  - Never display an empty chart or broken-looking graph—display a clear, helpful phrase or short sentence explaining what will appear once data is added.
  - On contact, help, or triage flows: let users pick the closest reason to pre-fill a ready-to-send message, and show counts inside tabs so users see what is inside each section.
- **Atomic Design Methodology:** Build the UI out of small, reusable building blocks (atoms -> molecules -> organisms -> screens) rather than giant monolithic files.

---

## 4. Accessibility (WCAG 2.2 AA) & Anti-"AI Slop" Guardrails
- **WCAG 2.2 AA Minimums:**
  - Maintain at least **4.5:1 text contrast** across all text and buttons.
  - Full keyboard operability: every flow must work using **only `Tab` and `Enter`** with visible focus indicators.
  - Every form input MUST have a **visible `<label>`** (never rely on placeholder text alone).
  - Big, forgiving tap targets and responsive layouts across both mobile phones and judge laptops.
- **Zero "AI Slop" Aesthetic:**
  - Strictly NO purple gradients, glassmorphism/blurry cards, or decorative rocket emojis.
  - Use a real, consistent icon library (such as Lucide) and clean, high-contrast utility styling.

---

## 5. Architecture, Security & Documentation
- **Organize by Feature, Not File Type:** Group files inside `src/features/<feature-name>/` (keeping UI, logic, and tests for a feature together) rather than dumping files into generic `components/` or `utils/` folders.
- **Clean Code:** Prefer clear, descriptive names over clever code. Write small functions that do one thing well. Delete dead or unused code immediately.
- **Zero Leaked Secrets:** Never hardcode API keys or credentials. Load secrets via `.env` and verify `.env` is listed in `.gitignore` before creating any config files.
- **Living Documentation:** Keep `README.md` (project purpose, how to run locally, tech stack, team members, and declared AI tools) and `DECISIONS.md` (why key product/technical choices were made) updated as we build.
