# Vercel cost controls (vinbot)

Team-wide steps: Spend Management hard pause, Usage audit, Preview Deployment Protection, Bot Protection Challenge — see saltet `docs/vercel-cost-controls.md` or Vercel **Team → Settings → Billing → Spend Management**.

## In this repo

- `vercel.json` — WAF deny for known AI/SEO scrapers (keeps warm + BF crons; **no** nightly force-revalidate)
- `middleware.ts` — same bots + tool/empty UA blocked on `/_next/image`; `/api/img` edge-403 uden tilladt referer/origin/cron-UA (ingen Node Function Invocation)
- `app/robots.ts` — `Disallow: /api/` så crawlers ikke banker search/img
- `lib/cron/warm-feeds.ts` — **never** `revalidateTag("vinbot-feeds")` (tag-nuke → Fluid CPU stampede)

## Monitoring alerts

**Function Invocations** / **CDN Requests** anomalies er rå **volumen** (ofte crawl), ikke den gamle Fluid **CPU Duration**-stampede. Edge-403 på `/api/img` skærer Function-hits; CDN kan stadig stige ved Googlebot på HTML — da: Vercel Observability (path/UA) + dashboard Bot Protection Challenge.

## Cron note

Feed warm crons (`/api/cron/revalidate-feeds`) burn Function invocations/CPU. Friskhed = 6h Data Cache TTL, not mass invalidation. If Usage shows Functions as the top meter, lengthen the 12h schedule or set `VINBOT_PAUSE_HEAVY=1`. `black-friday-live` is already a no-op outside live week.
