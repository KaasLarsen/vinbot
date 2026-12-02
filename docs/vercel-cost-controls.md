# Vercel cost controls (vinbot)

Team-wide steps: Spend Management hard pause, Usage audit, Preview Deployment Protection, Bot Protection Challenge — see saltet `docs/vercel-cost-controls.md` or Vercel **Team → Settings → Billing → Spend Management**.

## In this repo

- `vercel.json` — WAF deny for known AI/SEO scrapers (keeps existing crons)
- `middleware.ts` — same bots blocked on `/_next/image`

## Cron note

Feed revalidation crons (`/api/cron/*`) burn Function invocations. If Usage shows Functions as the top meter, lengthen schedules or pause seasonal crons (e.g. `black-friday-live`) outside peak periods.
