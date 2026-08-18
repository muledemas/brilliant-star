import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// This is an *optimistic* check: it only confirms a session cookie is
// present so signed-out visitors get bounced to /login without a DB round
// trip. It intentionally does not decide *what* a signed-in user may see —
// that fine-grained (row-level) authorization always happens server-side in
// the page/route handler via getChildForViewer, against the verified
// session, never against anything the client sends. See ACCESS_CONTROL.md.
export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/children/:path*"],
};
