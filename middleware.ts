// middleware.ts — runs before EVERY page request (opening the URL, refreshing, navigating).
// It checks the Supabase login cookie (CLAUDE.md Section 3 rule 5):
//   not logged in + any app page   → redirect to /login?next=<the page you wanted>
//   logged in + /login or /signup  → redirect into the app
// API routes are not redirected; they answer { ok: false, "Please log in first." } themselves.
//
// Login is ON by default. Only NEXT_PUBLIC_REQUIRE_LOGIN=false turns it off
// (the offline "I am:" dropdown demo with mock data).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Keys missing → we can't check anyone, so never let them in silently.
  // The login page then explains which setting is missing.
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
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isAuthPage) return toLogin();

  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // Every path except Next.js internals and image/icon files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
