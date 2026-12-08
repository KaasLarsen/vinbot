# Vinbot

Dansk vinguide og AI-vinsøgning: redaktionelle guides/opskrifter plus vinsøgning på tværs af danske (og nogle internationale) forhandlere. Vinbot sælger ikke vin — køb sker via affiliate-links til butikkerne.

Produktion: [vinbot.dk](https://www.vinbot.dk)

## Kom i gang

Krav: **Node.js ≥ 20.9**

```bash
npm install
cp .env.example .env.local   # udfyld efter behov
npm run dev
```

Åbn [http://localhost:3000](http://localhost:3000).

## Miljøvariabler

Se [`.env.example`](.env.example) for alle felter. Vigtigste:

| Variabel | Formål |
|----------|--------|
| `NEXT_PUBLIC_SITE_URL` | Canonical base-URL (typisk `https://www.vinbot.dk`) |
| `NEXT_PUBLIC_ADSENSE_CLIENT` / `NEXT_PUBLIC_ADSENSE_ACTIVE` | AdSense |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 |
| `CRON_SECRET` | Auth til Vercel cron (`/api/cron/revalidate-feeds`, `/api/cron/force-revalidate-feeds`, `/api/cron/black-friday-live`) |
| `VINBOT_PAUSE_HEAVY` | Valgfrit nødstop (`1`) — pauser cron-warm og `/api/img` upstream |
| `BLOB_STORE_ID` (OIDC) / `BLOB_READ_WRITE_TOKEN` | Valgfrit — daglige pris-snapshots. Store connected i Vercel er nok; token er fallback. |
| `RESEND_API_KEY` / `RESEND_FROM` | Forhandler-tilmelding + nyhedsbrev (Contacts) |
| `RESEND_NEWSLETTER_SEGMENT_ID` / `RESEND_NEWSLETTER_TOPIC_ID` | Valgfrit — ellers auto find/opret «Vinbot nyhedsbrev» |

Sæt de samme værdier i Vercel (Production + Preview) ved deploy.

## Mappe-overblik

| Sti | Indhold |
|-----|---------|
| `app/` | Next.js App Router (sider, API, sitemaps) |
| `components/` | UI (søgning, hubs, footer m.m.) |
| `content/guides/` | MDX-vinguides |
| `content/recipes/` | MDX-opskrifter |
| `lib/feeds/` | Produktfeeds (`config.ts`) |
| `lib/search/` | Vinsøgning, intents, helpers |
| `lib/deals/` | Tilbud (nedsat i shop + billigst på tværs) |
| `lib/merchant-hubs/` | Forhandler-hubsider |
| `lib/vine/` | Kanonisk vin-katalog |
| `docs/` | SEO/ops-checklists og interne guides |
| `marketing/` | SoMe-video og marketing-assets |
| `.cursor/rules/` | Cursor-regler (fx mad-og-vin-guides) |

## Scripts

| Kommando | Formål |
|----------|--------|
| `npm run dev` | Lokal udvikling |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run audit:guides` | Ordantal på guides |
| `npm run audit:guides:thin` | Guides under 400 ord |
| `npm run gsc:vin-til-gap` | GSC-queries → manglende `vin-til-*` |
| `npm run audit:feed-deals` | Audit af feed-tilbud |

## Deploy

Push til `main` deployer automatisk til Vercel production via Git-integration (ingen GitHub Actions-token).

Feed-cache: `GET /api/cron/revalidate-feeds` warmer hver 12. time **uden** mass-invalidation (undgår Fluid stampede). Friskhed kommer fra 6h Data Cache TTL — planlagt `revalidateTag` er fjernet (natlig tag-nuke skabte ~27× Function CPU Duration). Manuel warm: `GET /api/cron/force-revalidate-feeds`. Under Black Week warmer `/api/cron/black-friday-live` hver 3. time. Auth: `Authorization: Bearer <CRON_SECRET>`.

Permanent hub: `/black-friday`.

## Indhold og SEO

- Madparringsguides (`vin-til-*.mdx`): se [`.cursor/rules/mad-og-vin-guides.mdc`](.cursor/rules/mad-og-vin-guides.mdc)
- Keyword-gaps, GSC og vækst: filer under [`docs/`](docs/)
- Ny forhandler i kode: [`docs/adding-a-merchant.md`](docs/adding-a-merchant.md)
- Ekstern forhandler-ansøgning: [/forhandlere](https://www.vinbot.dk/forhandlere)

## Brugerrettet how-to

Produkt-flow på sitet: [/saadan-bruger-du-vinbot](https://www.vinbot.dk/saadan-bruger-du-vinbot)  
Kort SoMe-walkthrough: [`marketing/`](marketing/)
