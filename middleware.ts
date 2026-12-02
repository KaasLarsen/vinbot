import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { siteUrl } from "@/lib/site";

/**
 * Aggressive scrapers der banker /_next/image — spejler vercel.json WAF deny.
 * Googlebot / Bingbot røres ikke.
 */
const AGGRESSIVE_IMAGE_BOTS =
  /bytespider|gptbot|oai-searchbot|chatgpt-user|ccbot|claudebot|claude-web|claude-user|anthropic-ai|amazonbot|meta-externalagent|facebookbot|petalbot|semrushbot|ahrefsbot|dotbot|mj12bot|dataforseobot|perplexitybot|youbot|diffbot|omgili|timpibot|imagesiftbot|cohere-ai|ai2bot|webzio-extended/i;

/**
 * Apex → www (canonical host).
 * Forsiden på apex skal svare 200: Daisycons ejertjek følger ikke 307/308 og
 * melder "Connection to the remote server failed", når vinbot.dk redirecter.
 * Ingen request-headers på `/vine/*` — ellers bliver ISR dynamisk (CDN MISS).
 */
export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/_next/image")) {
    const ua = request.headers.get("user-agent") ?? "";
    if (AGGRESSIVE_IMAGE_BOTS.test(ua)) {
      return new NextResponse(null, { status: 403 });
    }
    return NextResponse.next();
  }

  const host = request.headers.get("host")?.split(":")[0] ?? "";
  if (host === "vinbot.dk" && request.nextUrl.pathname !== "/") {
    const url = request.nextUrl.clone();
    url.hostname = "www.vinbot.dk";
    return NextResponse.redirect(url, 301);
  }

  const isPartnerPath = request.nextUrl.pathname.startsWith("/partnere");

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

  if (request.nextUrl.pathname === "/" && request.nextUrl.searchParams.get("q")?.trim()) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
    response.headers.set("Link", `<${siteUrl}>; rel="canonical"`);
  }

  return response;
}

export const config = {
  matcher: [
    "/_next/image",
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
