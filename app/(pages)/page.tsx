/**
 * app/(pages)/page.tsx — the "/" route.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 * The (pages) folder is a Next.js route group: it organises front-end pages
 * without adding "/pages" to the URL. All the UI lives in components/home.
 */
import { HomePage } from "@/components/home/home-page";

export default function Page() {
  return <HomePage />;
}
