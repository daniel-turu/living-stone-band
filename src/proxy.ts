import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/register", "/pending-approval"];
const TOKEN_REGEX = /^[a-f0-9]{64}$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.includes(pathname) || pathname.startsWith("/share/")) {
    return NextResponse.next();
  }

  const sessionToken = request.cookies.get("ls_session")?.value;
  if (!sessionToken || !TOKEN_REGEX.test(sessionToken)) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.png|favicon\\.ico|manifest\\.json|manifest\\.webmanifest|sw\\.js|icons/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)",
  ],
};
