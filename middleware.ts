import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/login"];

const ROLE_ROUTES: Record<string, string[]> = {
  admin: ["/admin"],
  doctor: ["/doctor"],
  patient: ["/patient"],
};

function getTokenFromCookie(request: NextRequest): string | null {
  return request.cookies.get("mp_refresh_token")?.value ?? null;
}

function decodeJwtPayload(token: string): { role?: string; exp?: number } | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
    return payload;
  } catch {
    return null;
  }
}

function isTokenExpired(payload: { exp?: number } | null): boolean {
  if (!payload?.exp) return true;
  // exp is in seconds, Date.now() in ms
  return payload.exp * 1000 < Date.now();
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const refreshToken = getTokenFromCookie(request);

  // No token → redirect to login
  if (!refreshToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Decode token to get role and expiry (refresh token is a JWT)
  const payload = decodeJwtPayload(refreshToken);
  const role = payload?.role;

  if (!role || isTokenExpired(payload)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    const response = NextResponse.redirect(loginUrl);
    // Clear the stale cookie so it doesn't loop
    response.cookies.delete("mp_refresh_token");
    return response;
  }

  // RBAC: check role-based access
  for (const [requiredRole, routes] of Object.entries(ROLE_ROUTES)) {
    if (routes.some((route) => pathname.startsWith(route))) {
      if (role !== requiredRole) {
        // Redirect to their own dashboard
        const redirect = ROLE_ROUTES[role as string]?.[0] ?? "/login";
        return NextResponse.redirect(new URL(redirect, request.url));
      }
    }
  }

  // Root redirect to role dashboard
  if (pathname === "/") {
    const redirect = ROLE_ROUTES[role as string]?.[0] ?? "/login";
    return NextResponse.redirect(new URL(redirect, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
