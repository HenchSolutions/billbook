import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_ACCESS_COOKIE_NAME, AUTH_REFRESH_COOKIE_NAME } from "@/constants/auth-cookies";

const PUBLIC_PATHS = new Set([
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/contact",
  "/help",
  "/terms",
  "/privacy",
]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  /** Admin login and static admin routes are client-guarded; must load without auth cookies. */
  if (pathname.startsWith("/admin")) return true;
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/api")) return true;
  if (pathname.startsWith("/opengraph-image")) return true;
  return false;
}

/** Top-level folders under `src/app/(app)`; keep in sync when adding an app section. */
const APP_SECTIONS = new Set([
  "audit-logs",
  "credit-notes",
  "dashboard",
  "invoices",
  "items",
  "parties",
  "payments",
  "profile",
  "receipts",
  "reports",
  "settings",
  "stock",
  "tax",
  "team",
  "vendors",
]);

function isAppPath(pathname: string): boolean {
  return APP_SECTIONS.has(pathname.split("/")[1] ?? "");
}

/**
 * Early guard for app routes: if neither access nor refresh cookie is present,
 * redirect to login (matches tokens set in `src/api/token.ts`). Client-side
 * `AppShell` still enforces session for full UX.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Unknown paths fall through so visitors get the 404 page, not a sign-in prompt.
  if (isPublicPath(pathname) || !isAppPath(pathname)) {
    return NextResponse.next();
  }

  const hasAccess = Boolean(request.cookies.get(AUTH_ACCESS_COOKIE_NAME)?.value);
  const hasRefresh = Boolean(request.cookies.get(AUTH_REFRESH_COOKIE_NAME)?.value);
  if (hasAccess || hasRefresh) {
    return NextResponse.next();
  }

  const from = `${pathname}${request.nextUrl.search}`;
  const url = request.nextUrl.clone();
  url.pathname = "/";
  url.search = "";
  url.searchParams.set("auth", "login");
  url.searchParams.set("from", from);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|manifest\\.json|manifest\\.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
