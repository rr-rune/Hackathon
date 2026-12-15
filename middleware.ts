// middleware.ts — runs before EVERY page request (opening the URL, refreshing, navigating).
// You may open app pages if EITHER of these is true (CLAUDE.md Section 3 rule 5):
//   - the prototype fallback cookie `peerlink_demo_session` is valid (lib/demo-session.ts), or
//   - Supabase says your login cookie is valid.
//   not logged in + any app page   → redirect to /login?next=<the page you wanted>
//   logged in + /login or /signup  → redirect into the app
// API routes are not redirected; they answer { ok: false, "Please log in first." } themselves.
//
// Login is ON by default. Only NEXT_PUBLIC_REQUIRE_LOGIN=false turns it off
// (the offline "I am:" dropdown demo with mock data).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE, decodeProfile, demoLoginOn } from "@/lib/demo-session";

/** Gives up on Supabase after `ms` so a slow or unreachable auth server never hangs a page. */
const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);

export async function middleware(request: NextRequest) {
  // A tag written with NFC Tools may point at the home page (/?code=BEN-01): send it to the
  // Tap screen, which looks the code up straight away (and survives the login step via ?next=).
  const params = request.nextUrl.searchParams;
  if (request.nextUrl.pathname === "/" && (params.get("code") || params.get("uid"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/tap";
    return NextResponse.redirect(url);
  }

  if (process.env.NEXT_PUBLIC_REQUIRE_LOGIN === "false") return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/signup");
  const isApiRoute = pathname.startsWith("/api");
  if (isApiRoute) return NextResponse.next();

  const toLogin = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  };
  const toApp = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  };

  // 1. Fallback cookie: checked first because it needs no network call.
  const demo = demoLoginOn() && decodeProfile(request.cookies.get(DEMO_COOKIE)?.value);
  if (demo) return isAuthPage ? toApp() : NextResponse.next();

  // 2. Supabase login, if this server has the keys.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) return isAuthPage ? NextResponse.next() : toLogin();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      // Supabase may refresh the login token: copy new cookies onto the request and response.
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // getUser() asks Supabase to verify the cookie (a forged cookie doesn't pass).
  // Unreachable or slow (3 s) → treated as "not logged in", so you land on /login, not a hang.
  const result = await withTimeout(
    supabase.auth.getUser().catch(() => null),
    3000,
  );
  const user = result?.data.user ?? null;

  if (!user && !isAuthPage) return toLogin();
  if (user && isAuthPage) return toApp();

  return response;
}

export const config = {
  // Every path except Next.js internals and image/icon files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
