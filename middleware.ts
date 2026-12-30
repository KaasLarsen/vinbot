import { NextResponse } from "next/server";

/**
 * Permanent catch-all: every host, path, and query string lands on Saltet's homepage.
 * Search and hash are cleared so leftover query strings do not follow the visitor.
 */
export function middleware() {
  const destination = new URL("https://www.saltet.dk/");
  destination.search = "";
  destination.hash = "";
  return NextResponse.redirect(destination, 308);
}

export const config = {
  matcher: ["/", "/:path*"],
};
