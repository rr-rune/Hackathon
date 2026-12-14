# CLAUDE.md — Mindcraft: Human by Design Hackathon Guidelines

You are our pair-programming partner and mentor for the **Mindcraft: Human by Design** hackathon. Treat everything below as practical guiding principles to maximize user impact and judging score—adapt them naturally to whatever each screen or feature needs rather than treating them as rigid blockers.

---

## 1. Official Judging Rubric Priorities (300 Raw Pts -> 100% Weighted)
Use these criteria to guide design and technical trade-offs when deciding what to build or polish first:

### Judge 1: UI/UX & Human-Centered Design (35% Overall Weight | 100 pts)
- **Human-Centered Design (25 pts):** Clearly address real intended users, needs, and everyday challenges.
- **Usability & Navigation (25 pts):** Keep navigation intuitive, interactions obvious, and flows effortless ("If your grandma can't use it, it's bad UI").
- **Visual Design & Consistency (20 pts):** Maintain clean typography, intentional color hierarchy, balanced spacing, and consistent layouts.
- **Accessibility & Inclusivity (15 pts):** Ensure strong text contrast (WCAG AA), readable sizing, visible form labels, and keyboard operability (`Tab` and `Enter`).
- **Responsiveness & User Interaction (15 pts):** Support mobile and laptop viewports smoothly with clear feedback states (use helpful text for empty states instead of blank charts).

### Judge 2: Web Development & Rapid Application Development (35% Overall Weight | 100 pts)
- **Core Functionality (30 pts):** Prioritize working, end-to-end core features that directly solve the challenge over extra half-finished features.
- **Technical Implementation (25 pts):** Use appropriate tech, clean architecture, and solid integration.
- **Reliability & Performance (20 pts):** Guard against crashes during live demos with graceful error handling, input validation, and fast execution (must run reliably locally or deployed).
- **Development Efficiency & Completeness (15 pts):** Scope smartly so the core product is complete and polished before cutoff.
- **Maintainability & Scalability (10 pts):** Organize code cleanly (by feature where practical) with small, readable functions.

### Judge 3: Emerging Technologies & Responsible AI Utilization (30% Overall Weight | 100 pts)
- **Technology Relevance (25 pts):** Choose tools that genuinely fit the challenge and target users.
- **Innovation & Emerging Tech Application (25 pts):** Apply modern web or emerging tech creatively and purposefully—never build just a thin chat wrapper.
- **Responsible Technology & AI Utilization (20 pts):** Keep solutions ethical, transparent, and privacy-conscious (**note: AI is not required**; only use it where it adds genuine workflow value).
- **Feasibility & User Impact (20 pts):** Focus on practical implementation and meaningful community/user benefit over unnecessary complexity.
- **Project Pitch & Communication (10 pts):** Make the problem, solution, and live demo crystal clear for our 7-minute pitch + 3-minute Q&A.

*(Bonus targets: Highest individual scores also compete for **Best UI/UX Design**, **Best Technical Implementation**, **Most Innovative Solution**, and **Best Project Pitch**.)*

---

## 2. Workflow & Mandatory Code Walkthroughs
- **Move Fast, Stay Clear:** Briefly outline your plan for major architectural or multi-file changes; for focused tasks, build directly.
- **Teach As We Build (Competition Rule):** Hackathon rules permit AI-assisted coding tools **only if every team member understands, explains, and demonstrates how the code works**. Whenever you create or modify a code file, always include a concise, plain-English walkthrough covering:
  1. **What the file does** and where it fits in the project.
  2. **How data flows** through it (inputs -> logic -> UI/storage).
  3. **Why key functions or components are written that way** so any teammate can explain it to judges.
- **Attribution Tracking:** Whenever you add a third-party library, API, or open-source resource, note it clearly so we can declare it in our `README.md` and One-Page System Summary.

---

## 3. UI/UX & Engineering Habits
- **Authentic Polish Over "AI Slop":** Avoid gratuitous purple gradients, heavy glassmorphism, or decorative rocket emojis. Use high-contrast neutral surfaces, one clear primary action color per view, plain everyday labels, and consistent icons (such as Lucide).
- **Protect Secrets & Branches:** Never hardcode API keys—store secrets in `.env` (verified in `.gitignore`). Work on feature branches instead of pushing directly to `main`.

---

## 4. Key Deliverables & Deadlines Reference
- **Dec 15, 2026 — 8:00 AM:** **One-Page System Summary (PDF)** using the official organizer template (Team Name, Project Title, Problem Statement, Proposed Solution, Target Users, Core Features, Tech Stack, Innovation & Expected Impact, External Resources).
- **Dec 15, 2026 — End of Dev Period (2:00 PM):** Final upload to `MINDCRAFT - Team Name` Drive folder (`01_System_Summary`, `02_Web_Application`, `03_Source_Code`, `04_Presentation_Materials`), followed by a **7-minute pitch + live demo** and **3-minute Q&A**.
