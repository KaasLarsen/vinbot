/**
 * Tillad /api/img upstream-fetch kun fra eget site (eller egen cron-UA).
 * Direkte bot-scraping af `/api/img?src=` uden referer brænder ellers Fluid GB-hours.
 */

/**
 * Aggressive AI/SEO scrapers — spejler vercel.json WAF deny.
 * Googlebot / Bingbot røres ikke.
 */
export const AGGRESSIVE_IMAGE_BOTS =
  /bytespider|gptbot|oai-searchbot|chatgpt-user|ccbot|claudebot|claude-web|claude-user|anthropic-ai|amazonbot|meta-externalagent|facebookbot|petalbot|semrushbot|ahrefsbot|dotbot|mj12bot|dataforseobot|perplexitybot|youbot|diffbot|omgili|timpibot|imagesiftbot|cohere-ai|ai2bot|webzio-extended|seekport|blexbot|sogou/i;

/**
 * Tom eller tool-UA der aldrig bør brænde /api/img eller /_next/image.
 * Kun til image-paths — ikke global WAF (cron/curl-health).
 */
const CHEAP_IMAGE_SCRAPER_UA =
  /^(?:curl|wget|python-requests|python-urllib|go-http-client|java\/|libwww-perl|scrapy|httpclient|node-fetch|axios\/)/i;

export function isAllowedImgReferer(refererOrOrigin: string | null | undefined, siteHost: string): boolean {
  const raw = (refererOrOrigin || "").trim();
  if (!raw) return false;
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    const allowed = siteHost.toLowerCase().replace(/\.$/, "");
    if (host === allowed) return true;
    if (allowed.startsWith("www.") && host === allowed.slice(4)) return true;
    if (!allowed.startsWith("www.") && host === `www.${allowed}`) return true;
    return false;
  } catch {
    return false;
  }
}

export function isVinbotCronUserAgent(ua: string | null | undefined): boolean {
  const s = (ua || "").trim();
  return s.startsWith("VinbotCronWarm/");
}

/** Tom UA eller curl/wget/python-requests m.m. — edge-403 på image-paths. */
export function isCheapImageScraperUserAgent(ua: string | null | undefined): boolean {
  const s = (ua || "").trim();
  if (!s) return true;
  return CHEAP_IMAGE_SCRAPER_UA.test(s);
}

export function isAggressiveImageBotUserAgent(ua: string | null | undefined): boolean {
  return AGGRESSIVE_IMAGE_BOTS.test(ua || "");
}

export function allowImgUpstreamFetch(opts: {
  referer: string | null | undefined;
  origin: string | null | undefined;
  userAgent: string | null | undefined;
  siteHost: string;
}): boolean {
  if (isVinbotCronUserAgent(opts.userAgent)) return true;
  if (isAllowedImgReferer(opts.referer, opts.siteHost)) return true;
  if (isAllowedImgReferer(opts.origin, opts.siteHost)) return true;
  return false;
}

/**
 * Edge-guard: 403 uden at ramme Node/Function Invocation.
 * Tillad cron-UA eller egen referer/origin; afvis scrapers og manglende referer.
 */
export function shouldBlockImgAtEdge(opts: {
  referer: string | null | undefined;
  origin: string | null | undefined;
  userAgent: string | null | undefined;
  siteHost: string;
}): boolean {
  if (isAggressiveImageBotUserAgent(opts.userAgent)) return true;
  if (isCheapImageScraperUserAgent(opts.userAgent)) return true;
  return !allowImgUpstreamFetch(opts);
}
