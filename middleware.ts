import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  isAggressiveImageBotUserAgent,
  isCheapImageScraperUserAgent,
  shouldBlockImgAtEdge,
} from "@/lib/cron/img-referer";
import { siteUrl } from "@/lib/site";

function imgSiteHost(): string {
  try {
    return new URL(siteUrl).hostname;
  } catch {
    return "www.vinbot.dk";
  }
}

/**
 * Apex → www (canonical host).
 * Forsiden på apex skal svare 200: Daisycons ejertjek følger ikke 307/308 og
 * melder "Connection to the remote server failed", når vinbot.dk redirecter.
 * Ingen request-headers på `/vine/*` — ellers bliver ISR dynamisk (CDN MISS).
 *
 * /api/img og /_next/image: edge-403 for scrapers/manglende referer, så hits
 * ikke tæller som Function Invocations (Monitoring volumen-alarmer).
 */
export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (path.startsWith("/_next/image")) {
    const ua = request.headers.get("user-agent");
    if (isAggressiveImageBotUserAgent(ua) || isCheapImageScraperUserAgent(ua)) {
      return new NextResponse(null, { status: 403 });
    }
    return NextResponse.next();
  }

  if (path === "/api/img" || path.startsWith("/api/img/")) {
    if (
      shouldBlockImgAtEdge({
        referer: request.headers.get("referer"),
        origin: request.headers.get("origin"),
        userAgent: request.headers.get("user-agent"),
        siteHost: imgSiteHost(),
      })
    ) {
      return new NextResponse(null, { status: 403 });
    }
    return NextResponse.next();
  }

  const host = request.headers.get("host")?.split(":")[0] ?? "";
  if (host === "vinbot.dk" && path !== "/") {
    const url = request.nextUrl.clone();
    url.hostname = "www.vinbot.dk";
    return NextResponse.redirect(url, 301);
  }

  const isPartnerPath = path.startsWith("/partnere");

  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (supabaseUrl && supabaseKey && isPartnerPath) {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });
    await supabase.auth.getUser();
  }

  if (path === "/" && request.nextUrl.searchParams.get("q")?.trim()) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
    response.headers.set("Link", `<${siteUrl}>; rel="canonical"`);
  }

  return response;
}

export const config = {
  matcher: [
    "/_next/image",
    "/api/img",
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
