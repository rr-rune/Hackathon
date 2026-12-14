/**
 * app/(pages)/layout.tsx — wraps every front-end page in the shared app shell
 * (top bar with "I am:", bottom bar / sidebar nav). Pages render only their content.
 * OWNER: Front end · Created by Dang in Part 2 (branch frontend)
 */
import { AppShell } from "@/components/layout/app-shell";

export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
