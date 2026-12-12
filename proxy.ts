import { NextResponse, type NextRequest } from "next/server";
import { SITE_PAUSED } from "@/lib/site-paused";

// While the site is paused, every public page redirects (307, temporary) to /paused.
// Left reachable: /paused itself, /about and /parking (the paused footer's two links), the API routes and webhooks (subscribe/unsubscribe and
// Resend callbacks), Andy's dashboard and desk, and static files.
export function proxy(request: NextRequest) {
  if (!SITE_PAUSED) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/paused";
  url.search = "";
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: [
    "/((?!paused|about|parking|api|webhooks|dashboard|desk|_next|assets|favicon\\.ico|icon\\.png|robots\\.txt|.*\\.[a-z0-9]+$).*)",
  ],
};
