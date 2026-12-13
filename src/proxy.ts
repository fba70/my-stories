import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Fast cookie-only redirect. Not a security check:
// pages and routes still verify the session on the server.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

// Add every signed-in-only route here.
export const config = {
  matcher: ["/home/:path*", "/chat/:path*", "/admin/:path*"],
};
